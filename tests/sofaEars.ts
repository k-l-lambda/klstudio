import {strict as assert} from "assert";
import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {createBody, createWorld, STEP} from "../app/babyRoom/roomBodies";
import {EarCloth} from "../app/babyRoom/sofaEars";


const V = THREE.Vector3;
// Sample both skins down the middle of the flap without creating a DOM or
// upholstery textures. The first station is below the seam, the last at the tip.
const positions: number[] = [], normals: number[] = [];
for (let i = 0; i <= 12; ++i) {
	const t = (i - 1) * 0.005;
	for (const side of [-1, 1]) {
		positions.push(0.126 + t * 0.43, 0.46 + t * 0.9, -0.181 - 3 * t * t + side * 0.005);
		normals.push(0, 0, side);
	}
}
const flap = (side: number) => {
	const geo = new THREE.BufferGeometry();
	geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
	geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
	const mesh = new THREE.Mesh(geo);
	mesh.scale.x = side;
	return new EarCloth(mesh);
};
const vertex = (ear: EarCloth, i: number) => new V().fromBufferAttribute(ear.mesh.geometry.attributes.position, i);
const centre = (ear: EarCloth, i: number) => vertex(ear, 2 * i).lerp(vertex(ear, 2 * i + 1), 0.5);
const length = (ear: EarCloth) => {
	let total = 0;
	for (let i = 1; i <= 12; ++i)
		total += centre(ear, i).distanceTo(centre(ear, i - 1));
	return total;
};

RAPIER.init().then(() => {
	const world = createWorld({width: 4, height: 2.7, depth: 3.5});
	const start = new V(-1.15, 0, -0.95), rotation = new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), 0.55);
	const body = createBody(world, true, start, rotation);
	const left = flap(-1), right = flap(1);
	const settle = (ear: EarCloth) => {
		for (let i = 0; i < 3 / STEP && ear.active; ++i)
			ear.step(STEP, body);
		ear.render();
		assert(!ear.active, "cloth must stop scheduling idle frames");
	};
	for (const ear of [left, right])
		settle(ear);
	const tip = centre(left, 12), root = centre(left, 0), rest = length(left);
	// Light pulls must bend the flap without waking the rigid sofa. A long
	// pull takes up the remaining slack, including close to the pinned seam.
	for (const station of [12, 3]) {
		const contact = centre(right, station), grip = new V();
		right.hold(contact);
		const move = (dz: number) => contact.clone().add(new V(0, 0, dz)).applyQuaternion(rotation).add(start);
		const light = station === 12 ? 0.02 : 0.003;
		for (let i = 0; i < 40; i++) {
			right.step(STEP, body, move(light));
			assert.equal(right.tension, 0, "a light tug must not pull the rigid body");
		}
		right.gripPoint(grip);
		if (station === 12)
			assert(grip.z - contact.z > 0.016, "tip should follow most of a 20 mm transverse pull");
		for (let i = 0; i < 36; i++) {
			const before = right.tension;
			right.step(STEP, body, move(0.2));
			assert(right.tension - before <= 0.14, "load must build gradually");
		}
		assert.equal(right.tension, 1);
		right.release();
		assert.equal(right.tension, 0);
		settle(right);
	}
	right.reset();
	settle(right);
	for (const pull of [new V(0, 0, 0.25), new V(0, 0, -0.25), new V(0, 0.6, 0)]) {
		const local = tip.clone();
		local.x *= -1;
		left.hold(local);
		const grip = new V();
		left.gripPoint(grip);
		assert(grip.distanceTo(local) < 1e-8, "no jump on a mirrored ear grab");
		const target = local.clone().add(pull).applyQuaternion(rotation).add(start);
		for (let i = 0; i < 90; ++i) {
			left.step(STEP, body, target);
			left.render();
			assert.deepEqual(centre(left, 0), root, "sewn edge must not shift");
			assert(Math.abs(length(left) / rest - 1) < 0.035, "bend, do not stretch like rubber");
			assert(Math.abs(vertex(left, 24).distanceTo(vertex(left, 25)) - 0.01) < 0.001, "lining must follow the outer skin");
		}
		assert.deepEqual(centre(right, 12), tip, "grabbing one ear must not deform the other");
		left.gripPoint(grip);
		if (pull.z) {
			assert((centre(left, 12).z - tip.z) * Math.sign(pull.z) > 0.009, "tip should bend with the grab");
			assert((grip.z - local.z) * Math.sign(pull.z) > 0.009, "spring attachment follows the bent cloth");
		}
		else
			assert(grip.distanceTo(local) < 0.02, "the ear cannot absorb a long lift by stretching");
		left.release();
		let overshoot = false;
		for (let i = 0; i < 30; ++i) {
			left.step(STEP, body);
			left.render();
			overshoot ||= (centre(left, 12).z - tip.z) * Math.sign(pull.z) < -0.001;
		}
		if (pull.z)
			assert(overshoot, "release must spring through the open shape before settling");
		settle(left);
		assert(centre(left, 12).distanceTo(tip) < 0.0002);
	}
	body.setLinvel(new V(0, 0, 2), true);
	for (let i = 0; i < 5; ++i)
		right.step(STEP, body);
	right.render();
	assert(centre(right, 12).distanceTo(tip) > 0.001, "the flap must respond to sofa acceleration");
	body.sleep();
	right.reset();
	settle(right);
	assert.deepEqual(centre(right, 12), tip);
	world.free();
}).catch(error => {
	console.error(error);
	process.exitCode = 1;
});
