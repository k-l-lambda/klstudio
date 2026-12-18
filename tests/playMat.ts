import {strict as assert} from "assert";
import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {MAT, PANELS, matAnchor} from "../app/babyRoom/matDimensions";
import {createBody, createPanelBody, createWorld, linkPanels, STEP} from "../app/babyRoom/roomBodies";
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

const fold = (middle: boolean) => {
	const {world, panels} = setup();
	const leaf = panels[middle ? 1 : 3], local = new V(middle ? 0.185 : 0.17, 0.02, 0);
	// Drive a point on the cushion with a spring, not a prescribed rotation.
	for (let i = 0; i < 6 / STEP; i++) {
		if (i < 210) {
			const f = Math.min(1, i / 180), t = f * Math.PI;
			const goal = middle ? new V(0, 0.04 + 0.36 * f, 0)
				: new V(MAT.pitch + 0.36 * Math.cos(t), 0.04 + 0.36 * Math.sin(t) + 0.05 * f, 0);
			const p = worldPoint(leaf, local);
			const velocity = new V().copy(leaf.angvel()).cross(p.clone().sub(leaf.worldCom())).add(leaf.linvel());
			const impulse = goal.sub(p).multiplyScalar(350).addScaledVector(velocity, -23).clampLength(0, 47);
			leaf.applyImpulseAtPoint(impulse.multiplyScalar(leaf.mass() * STEP), p, true);
		}
		world.step();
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
		world.step();
		checkAnchors(panels);
		assert(body.translation().y > 0.033, "tyres fell through a fold");
	}
	assert(reacted, "motor must push back against the pad");
	assert(body.translation().x > 0.14 && drive.spin[0] > 10, "roll across the centre seam");
	assert.equal(drive.snapshot().avoid, 0, "flat seam must not trigger avoidance");
	world.free();
};

RAPIER.init().then(() => {
	fold(false);
	fold(true);
	crossSeam();
}).catch(error => {
	console.error(error);
	process.exitCode = 1;
});
