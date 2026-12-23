import {strict as assert} from "assert";
import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {BED} from "../app/babyRoom/bedDimensions";
import {BedMotion, HINGE} from "../app/babyRoom/bedMotion";
import {createBedBody, createBody, createWorld, STEP} from "../app/babyRoom/roomBodies";


const V = THREE.Vector3, Q = THREE.Quaternion;
const size = {width: 4, height: 2.7, depth: 3.5};

RAPIER.init().then(() => {
	const world = createWorld(size);
	const rig = createBedBody(world, new V(), new Q()), bed = rig.body;
	const motion = new BedMotion();
	world.updateSceneQueries();
	const hitsBed = (x: number, y: number, z: number) => world.intersectionWithShape(
		new V(x, y, z), new Q(), new RAPIER.Ball(0.005), undefined, undefined, undefined, undefined, c => c.parent() === bed,
	) !== null;
	assert(hitsBed(BED.x, 0.7, 0) && hitsBed(-BED.x, 0.7, 0), "both printed end panels are solid");
	assert(!hitsBed(0, 0.1, 0) && !hitsBed(0, 0.35, 0), "keep the under-bed and shelf spaces open");
	assert(!hitsBed(0, 0.7, BED.z) && hitsBed(BED.pitch / 2, 0.7, BED.z), "separate slats and gaps");
	assert(!hitsBed(0, 0.7, 0), "open above the mattress");
	motion.open = true;
	motion.advance(0.12);
	assert(motion.angle === 0 && motion.latch < Math.PI / 2, "unlock the keepers before swinging out");
	motion.advance(0.5);
	assert(motion.angle > 0 && motion.latch === 0);
	const half = motion.angle;
	motion.open = false;
	motion.advance(STEP);
	assert(motion.angle < half && motion.latch === 0, "reverse without snapping back");
	for (const angle of [Math.PI / 2, Math.PI, 0]) {
		rig.setRail(angle);
		world.step();
		const dy = 0.7 - HINGE.y, dz = BED.z - HINGE.z;
		assert(hitsBed(BED.pitch / 2, HINGE.y + dy * Math.cos(angle) - dz * Math.sin(angle),
			HINGE.z + dy * Math.sin(angle) + dz * Math.cos(angle)), "slats follow the offset hinge");
		assert.equal(hitsBed(BED.pitch / 2, 0.7, BED.z), angle === 0);
		assert(hitsBed(BED.pitch / 2, 0.7, -BED.z) && hitsBed(BED.pitch / 2, 0.32, BED.z), "fixed panels remain in place");
	}
	const drum = createBody(world, false, new V(0.06, 0.84, 0), new Q());
	drum.wakeUp();
	const relative = () => new V().copy(drum.translation()).sub(bed.translation()).applyQuaternion(new Q().copy(bed.rotation()).invert());
	for (let i = 0; i < 4 / STEP; i++)
		world.step();
	assert(Math.abs(relative().y - BED.deck - BED.mattress) < 0.005, "the mattress should catch the drum");
	drum.setLinvel(new V(0, 0, 1.25), true);
	for (let i = 0; i < 6 / STEP; i++) {
		world.step();
		assert(Math.abs(relative().z) < BED.z, "the drum must not pass through the long rail");
	}
	assert(Math.abs(bed.translation().y) < 0.004, "the four casters support the frame");
	assert(bed.isSleeping() && drum.isSleeping());
	world.removeRigidBody(drum);
	bed.setLinvel(new V(1.1, 0, 0), true);
	for (let i = 0; i < 40; ++i) {
		world.step();
		rig.roll(motion);
	}
	for (const w of motion.wheels) {
		assert(Math.sin(w.yaw) < -0.96, "each axle trails the moving pivot");
		assert(Math.abs(w.spin) > 0.1, "loaded wheel rolls");
	}
	bed.setLinvel(new V(-1.15, 0, 0), true);
	for (let i = 0; i < 48; ++i) {
		world.step();
		rig.roll(motion);
	}
	assert(motion.wheels.every(w => Math.sin(w.yaw) > 0.96), "forks swivel around when reversing");
	bed.setAngvel(new V(0, 2, 0), true);
	bed.setLinvel(new V(), true);
	for (let i = 0; i < 28; ++i) {
		world.step();
		rig.roll(motion);
	}
	assert(Math.cos(motion.wheels[0].yaw) * Math.cos(motion.wheels[2].yaw) < -0.35, "opposite ends steer differently around a turn");
	const saved = motion.snapshot();
	bed.setTranslation(new V(0, 1, 0), true);
	world.step();
	rig.roll(motion);
	assert.deepEqual(motion.snapshot(), saved, "airborne wheels keep their headings");
	motion.restore();
	assert(!motion.moving && motion.angle === 0);
	motion.restore(saved);
	assert.deepEqual(motion.snapshot(), saved);
	world.free();

	// A sliding support should steer the casters even when the frame itself
	// barely moves. A platform travelling toward +X leaves the axles on +X.
	const movingFloor = createWorld(size);
	const platform = movingFloor.createRigidBody(RAPIER.RigidBodyDesc.kinematicVelocityBased().setTranslation(0, 0.02, 0));
	movingFloor.createCollider(RAPIER.ColliderDesc.cuboid(1.4, 0.02, 0.7), platform);
	const riding = createBedBody(movingFloor, new V(0, 0.04, 0), new Q());
	const wheels = new BedMotion();
	platform.setLinvel(new V(0.9, 0, 0), true);
	riding.body.wakeUp();
	for (let i = 0; i < 48; ++i) {
		movingFloor.step();
		riding.roll(wheels);
	}
	assert(wheels.wheels.every(w => Math.sin(w.yaw) > 0.9), "use velocity relative to the support");
	movingFloor.free();
}).catch(error => {
	console.error(error);
	process.exitCode = 1;
});
