import {strict as assert} from "assert";
import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {MAT, PANELS, matAnchor} from "../app/babyRoom/matDimensions";
import {createBody, createPanelBody, createWorld, linkPanels, MAT_MAX_ENERGY, STEP, stepWithMat} from "../app/babyRoom/roomBodies";
import {DrumDrive} from "../app/babyRoom/drumDrive";


const V = THREE.Vector3, Q = THREE.Quaternion;
const setup = () => {
	const world = createWorld({width: 4, height: 2.7, depth: 3.5});
	const panels = PANELS.map((_, i) => createPanelBody(world, new V((i - 1.5) * MAT.pitch, MAT.thickness / 2, 0), new Q()));
	linkPanels(world, panels);
	return {world, panels};
};

const worldPoint = (body: RAPIER.RigidBody, p: RAPIER.Vector) => new V().copy(p).applyQuaternion(body.rotation()).add(body.translation());
const checkAnchors = (panels: RAPIER.RigidBody[]) => {
	for (let i = 0; i < panels.length - 1; i++) {
		const a = worldPoint(panels[i], matAnchor(i, true)), b = worldPoint(panels[i + 1], matAnchor(i, false));
		assert(a.distanceTo(b) < 0.002, `hinge ${i} separated`);
	}
};

// Calculate energy in the local principal axes, independently of the
// world-space tensor used by the limiter.
const kinetic = (panels: RAPIER.RigidBody[]) => panels.reduce((sum, body) => {
	const axes = new Q().copy(body.rotation()).multiply(new Q().copy(body.principalInertiaLocalFrame()));
	const w = new V().copy(body.angvel()).applyQuaternion(axes.invert());
	const spin = w.clone().multiply(w).dot(body.principalInertia());
	return sum + 0.5 * (body.mass() * new V().copy(body.linvel()).lengthSq() + spin);
}, 0);

const pull = (leaf: RAPIER.RigidBody, local: THREE.Vector3, goal: THREE.Vector3) => {
	const p = worldPoint(leaf, local);
	const velocity = new V().copy(leaf.angvel()).cross(p.clone().sub(leaf.worldCom())).add(leaf.linvel());
	const impulse = goal.sub(p).multiplyScalar(350).addScaledVector(velocity, -23).clampLength(0, 47);
	leaf.applyImpulseAtPoint(impulse.multiplyScalar(leaf.mass() * STEP), p, true);
};

const fold = (middle: boolean) => {
	const {world, panels} = setup();
	const leaf = panels[middle ? 1 : 3], local = new V(middle ? 0.185 : 0.17, 0.02, 0);
	// Drive a point on the cushion with a spring, not a prescribed rotation.
	for (let i = 0; i < 6 / STEP; i++) {
		if (i < 210) {
			const f = Math.min(1, i / 180), t = f * Math.PI;
			const goal = middle ? new V(0, 0.04 + 0.36 * f, 0)
				: new V(MAT.pitch + 0.36 * Math.cos(t), 0.04 + 0.36 * Math.sin(t) + 0.05 * f, 0);
			pull(leaf, local, goal);
		}
		stepWithMat(world, panels);
		checkAnchors(panels);
	}
	assert(panels.every(p => p.isSleeping()), "folded chain must settle");
	if (middle) {
		assert(panels[1].translation().y > 0.14 && panels[2].translation().y > 0.14, "centre ridge");
		assert(panels[0].translation().y < 0.021 && panels[3].translation().y < 0.021, "outer pads on floor");
	}
	else {
		assert(Math.abs(leaf.rotation().z) > 0.99, "end panel must turn over");
		assert(Math.abs(leaf.translation().y - panels[2].translation().y - MAT.thickness) < 0.002, "one foam layer per panel");
	}
	world.free();
};

const overfold = () => {
	const {world, panels} = setup();
	const leaf = panels[3];
	// A resting stack just 0.29° beyond π used to explode in a single
	// solver step even with zero initial velocity. Exercise the joint alone.
	const rotation = new Q().setFromAxisAngle(new V(0, 0, 1), Math.PI + 0.005);
	const pivot = worldPoint(panels[2], matAnchor(2, true));
	leaf.setRotation(rotation, true);
	leaf.setTranslation(pivot.sub(new V().copy(matAnchor(2, false)).applyQuaternion(rotation)), true);
	for (let i = 0; i < 3 / STEP; i++) {
		world.step();
		checkAnchors(panels);
		assert(kinetic(panels) < 0.05, "a slight overfold must not launch the mat");
	}
	assert(panels.every(p => p.isSleeping()));
	world.free();
};

const fastDrag = (corner: boolean) => {
	const {world, panels} = setup();
	const local = new V(0.17, 0.02, corner ? -0.7 : 0);
	const duration = corner ? 360 : 8;
	let releaseEnergy = 0;
	for (let i = 0; i < duration + 8 / STEP; i++) {
		if (i < duration) {
			const a = i / (corner ? 60 : duration) * Math.PI;
			const target = corner ? new V(0.15 + 0.5 * Math.cos(a), 0.5 + 0.44 * Math.sin(2.2 * a), 0.5 * Math.cos(1.7 * a))
				: new V(MAT.pitch + 0.36 * Math.cos(a), 0.04 + 0.36 * Math.sin(a) + 0.025 * (1 - Math.cos(a)), 0);
			pull(panels[3], local, target);
		}
		stepWithMat(world, panels);
		checkAnchors(panels);
		const energy = kinetic(panels);
		assert(energy <= MAT_MAX_ENERGY + 0.001, "mat exceeded its kinetic energy budget");
		// A falling panel trades height for speed. Check mechanical energy
		// after release so that legitimate acceleration is not a failure.
		const total = energy + panels.reduce((sum, b) => sum + 9.81 * b.mass() * b.translation().y, 0);
		if (i === duration - 1)
			releaseEnergy = total;
		if (i >= duration)
			assert(total <= releaseEnergy + 0.05, "energy grew after release");
	}
	assert(panels.every(p => p.isSleeping()), "violent drag must settle");
	world.free();
};

const energyLimit = () => {
	const {world, panels} = setup();
	for (const p of panels)
		p.setLinvel(new V(12, 0, 0), true);
	panels[3].setAngvel(new V(0, 0, 30), true);
	const initial = kinetic(panels);
	let steps = 0;
	stepWithMat(world, panels, (remaining, count) => {
		steps++;
		assert(kinetic(panels) <= MAT_MAX_ENERGY + 0.001);
		if (remaining === count) {
			const scale = Math.sqrt(MAT_MAX_ENERGY / initial);
			assert(Math.abs(panels[3].angvel().z - 30 * scale) < 1e-5);
			assert(panels.every(p => Math.abs(p.linvel().x - 12 * scale) < 1e-5));
		}
	});
	assert(steps > 1 && steps <= 3 && Math.abs(world.timestep - STEP) < 1e-8);
	world.free();
};

const crossSeam = () => {
	const {world, panels} = setup();
	const body = createBody(world, false, new V(-0.3, MAT.thickness, 0), new Q().setFromAxisAngle(new V(0, 1, 0), Math.PI / 2));
	const drive = new DrumDrive(world, body);
	body.wakeUp();
	let reacted = false;
	for (let i = 0; i < 205; i++) {
		const before = panels[1].linvel().x;
		drive.step(true, false);
		if (panels[1].linvel().x < before - 0.0001)
			reacted = true;
		stepWithMat(world, panels);
		checkAnchors(panels);
		assert(body.translation().y > 0.033, "tyres fell through a fold");
	}
	assert(reacted, "motor must push back against the pad");
	assert(body.translation().x > 0.14 && drive.spin[0] > 10, "roll across the centre seam");
	assert.equal(drive.snapshot().avoid, 0, "flat seam must not trigger avoidance");
	world.free();
};

RAPIER.init().then(() => {
	overfold();
	energyLimit();
	fastDrag(false);
	fastDrag(true);
	fold(false);
	fold(true);
	crossSeam();
}).catch(error => {
	console.error(error);
	process.exitCode = 1;
});
