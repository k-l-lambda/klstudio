import {strict as assert} from "assert";
import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {BED} from "../app/babyRoom/bedDimensions";
import {createBedBody, createBody, createWorld, STEP} from "../app/babyRoom/roomBodies";


const V = THREE.Vector3, Q = THREE.Quaternion;
const size = {width: 4, height: 2.7, depth: 3.5};

RAPIER.init().then(() => {
	const world = createWorld(size);
	const bed = createBedBody(world, new V(), new Q());
	world.updateSceneQueries();
	const hitsBed = (x: number, y: number, z: number) => world.intersectionWithShape(
		new V(x, y, z), new Q(), new RAPIER.Ball(0.005), undefined, undefined, undefined, undefined, c => c.parent() === bed,
	) !== null;
	assert(hitsBed(BED.x, 0.7, 0) && hitsBed(-BED.x, 0.7, 0), "both printed end panels are solid");
	assert(!hitsBed(0, 0.1, 0) && !hitsBed(0, 0.35, 0), "keep the under-bed and shelf spaces open");
	assert(!hitsBed(0, 0.7, BED.z) && hitsBed(BED.pitch / 2, 0.7, BED.z), "separate slats and gaps");
	assert(!hitsBed(0, 0.7, 0), "open above the mattress");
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
	world.free();
}).catch(error => {
	console.error(error);
	process.exitCode = 1;
});
