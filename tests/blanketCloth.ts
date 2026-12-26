import {strict as assert} from "assert";
import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {BearPose, hand, joints} from "../app/babyRoom/bearMotion";
import {BearRig} from "../app/babyRoom/bearRig";
import {BlanketCloth, cols, rows, width, height} from "../app/babyRoom/blanketCloth";
import {createWorld, STEP} from "../app/babyRoom/roomBodies";


const V = THREE.Vector3, Q = THREE.Quaternion;
const root = new THREE.Group();
root.position.set(-0.2, 0.04, 0.5);
root.rotation.y = -0.38;
const pose = new BearPose();
const limbs = joints.map(joint => {
	const limb = new THREE.Group();
	limb.position.copy(joint);
	return limb;
});
const cloth = new BlanketCloth();
const middle = (cols - 1) / 2, hem = (rows - 1) * cols + middle;
const advance = (frames: number) => {
	for (let i = 0; i < frames; i++)
		cloth.update(STEP, root, limbs);
	for (const sign of [-1, 1]) {
		const arm = limbs[sign < 0 ? 1 : 2];
		const anchor = hand(sign).applyQuaternion(arm.quaternion).add(arm.position).applyQuaternion(root.quaternion).add(root.position);
		assert(anchor.distanceTo(cloth.nodes[sign < 0 ? 0 : cols - 1]) < 1e-6, "detached corner");
	}
	for (const [i, p] of cloth.nodes.entries()) {
		assert(Number.isFinite(p.lengthSq()) && p.y >= 0);
		if (i % cols)
			assert(p.distanceTo(cloth.nodes[i - 1]) < 1.5 * width / (cols - 1), "stretched weft");
		if (i >= cols)
			assert(p.distanceTo(cloth.nodes[i - cols]) < 1.5 * height / (rows - 1), "stretched warp");
	}
};

for (const covered of [false, true]) {
	pose.set(0, false, covered);
	limbs.forEach((part, i) => part.quaternion.copy(pose.rotations[i]));
	cloth.reset();
	advance(160);
	assert(!cloth.active && !cloth.update(STEP, root, limbs), "idle camera must not restart simulation");
	const start = cloth.nodes[hem].clone();
	if (covered) {
		assert(cloth.nodes[middle].y > root.position.y + 0.27, "top seam covers eyes");
		assert(start.y < root.position.y + 0.18, "free hem below jaw");
	}
	cloth.hold(new THREE.Vector2(0.5, 0), start);
	cloth.grip!.target.y += 0.06;
	advance(60);
	assert(cloth.nodes[hem].distanceTo(cloth.grip!.target) < 0.01, "a loose fold follows the pointer");
	const held = cloth.nodes[hem].clone();
	cloth.release();
	advance(160);
	assert(!cloth.active && cloth.nodes[hem].y < held.y - 0.025, "gravity after release");
}

RAPIER.init().then(() => {
	const world = createWorld({width: 4, height: 2.7, depth: 3.5});
	pose.set(0, false);
	const rig = new BearRig(world, new V(), new Q(), pose);
	const target = new V(0, 0.11, 0.14);
	const grip = {target, span: [0.16, 0.16]};
	rig.pullBlanket(STEP, grip);
	assert(!rig.awake, "slack must not pull the toy");
	for (let i = 0; i < 240; i++) {
		target.y = 0.11 + 0.55 * Math.min(1, i / 120);
		rig.pullBlanket(STEP, grip);
		rig.step(STEP, pose, false);
		world.step();
	}
	assert(rig.root.translation().y > 0.18, "a taut blanket lifts the torso through both arms");
	world.free();
});
