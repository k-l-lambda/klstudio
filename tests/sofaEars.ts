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
	for (const pull of [new V(0, 0, 0.25), new V(0, 0, -0.25), new V(0, 0.6, 0)]) {
		const local = tip.clone();
		local.x *= -1;
		left.hold(local);
		const target = local.add(pull).applyQuaternion(rotation).add(start);
		for (let i = 0; i < 90; ++i) {
			left.step(STEP, body, target);
			left.render();
			assert.deepEqual(centre(left, 0), root, "sewn edge must not shift");
			assert(Math.abs(length(left) / rest - 1) < 0.035, "bend, do not stretch like rubber");
			assert(Math.abs(vertex(left, 24).distanceTo(vertex(left, 25)) - 0.01) < 0.001, "lining must follow the outer skin");
		}
		assert.deepEqual(centre(right, 12), tip, "grabbing one ear must not deform the other");
		if (pull.z)
			assert((centre(left, 12).z - tip.z) * Math.sign(pull.z) > 0.009, "tip should bend with the grab");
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
