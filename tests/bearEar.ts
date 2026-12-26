import {strict as assert} from "assert";
import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {BearEar} from "../app/babyRoom/bearEar";
import {BearPose, joints} from "../app/babyRoom/bearMotion";
import {BearRig} from "../app/babyRoom/bearRig";
import {createWorld, STEP} from "../app/babyRoom/roomBodies";


const V = THREE.Vector3;
const head = new THREE.Group();
const strip = (sign: number, thickness: number) => {
	const points: number[] = [], normals: number[] = [];
	const radial = new V(0.84 * sign, 0.54, 0).normalize();
	for (let i = 0; i < 13; i++) {
		const p = new V(0.064 * sign, 0.102, -0.004 + thickness).addScaledVector(radial, i * 0.00325);
		points.push(p.x, p.y, p.z);
		normals.push(0, 0, 1);
	}
	const geo = new THREE.BufferGeometry();
	geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
	geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
	const mesh = new THREE.Mesh(geo);
	head.add(mesh);
	return mesh;
};
const make = (sign: number) => new BearEar(sign, strip(sign, 0), strip(sign, 0.004));
const at = (mesh: THREE.Mesh, i: number) => new V().fromBufferAttribute(mesh.geometry.attributes.position, i);
const ears = [make(-1), make(1)];
head.position.copy(joints[0]);
head.updateMatrixWorld();
for (const ear of ears) {
	const root = at(ear.outer, 0), tip = at(ear.outer, 12);
	ear.hold(head.localToWorld(tip.clone()), new V(0, 0, -1));
	ear.grip!.target.add(new V(0, -0.012, 0.018));
	for (let i = 0; i < 60; ++i)
		assert(ear.advance(STEP, head));
	const folded = at(ear.outer, 12);
	assert(folded.z > tip.z + 0.012);
	assert(root.distanceTo(at(ear.outer, 0)) < 1e-7, "the sewn edge is fixed");
	let length = 0;
	for (let i = 1; i <= 12; ++i)
		length += at(ear.outer, i - 1).distanceTo(at(ear.outer, i));
	assert(Math.abs(length - 0.039) < 0.0025, "bending cannot stretch the weave");
	assert(Math.abs(folded.distanceTo(at(ear.lining, 12)) - 0.004) < 0.0001, "the inset stays attached");
	ear.release();
	let remaining = folded.distanceTo(tip);
	for (let i = 0; i < 120; i++) {
		ear.advance(STEP, head);
		const current = at(ear.outer, 12);
		assert(current.z >= tip.z - 1e-6, "never swing past the open position");
		assert(current.distanceTo(tip) <= remaining + 1e-6, "return without oscillation");
		remaining = current.distanceTo(tip);
		if (i === 5)
			assert(remaining > 0.006, "do not snap open");
	}
	assert(remaining < 1e-6, "the ear supports its open shape after release");
	assert(!ear.advance(STEP, head));
	ear.reset();
	assert(tip.distanceTo(at(ear.outer, 12)) < 1e-7);
}

RAPIER.init().then(() => {
	const world = createWorld({width: 4, height: 2.7, depth: 3.5});
	const pose = new BearPose(), rig = new BearRig(world, new V(), new THREE.Quaternion(), pose);
	const ear = ears[0], start = head.localToWorld(at(ear.outer, 12));
	ear.hold(start, new V(0, 0, -1));
	const grip = ear.grip!;
	grip.target.y -= 0.01;
	rig.pullEar(STEP, grip);
	assert(!rig.awake, "fold first, do not pull the head on a slack grab");
	for (let i = 0; i < 240; ++i) {
		grip.target.y = start.y + Math.min(1, i / 120) * 0.36;
		rig.pullEar(STEP, grip);
		rig.step(STEP, pose, false, rig.limbs[0]);
		world.step();
	}
	assert(rig.root.translation().y > 0.18, "the taut seam lifts the torso through the neck");
	world.free();
});
