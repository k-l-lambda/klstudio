import {strict as assert} from "assert";
import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {BearPose, hand, joints, liftAt, mouthAt, voiceDuration} from "../app/babyRoom/bearMotion";
import {BearRig} from "../app/babyRoom/bearRig";
import {MAT, PANELS} from "../app/babyRoom/matDimensions";
import {createPanelBody, createWorld, linkPanels, STEP, stepWithMat} from "../app/babyRoom/roomBodies";


const V = THREE.Vector3, Q = THREE.Quaternion;
const point = (b: RAPIER.RigidBody, local: RAPIER.Vector) => new V().copy(local).applyQuaternion(b.rotation()).add(b.translation());
const checkJoints = (rig: BearRig) => {
	for (const [i, joint] of joints.entries()) {
		const gap = point(rig.root, joint).distanceTo(rig.limbs[i].translation());
		assert(gap < 0.003, `${joint.name} separated by ${gap} m`);
	}
};

const perform = () => {
	const world = createWorld({width: 4, height: 2.7, depth: 3.5});
	const pose = new BearPose(), rig = new BearRig(world, new V(), new Q(), pose);
	assert(!rig.awake);
	assert.equal(rig.limbs.length, 5);
	assert.equal(joints[4].name, "left-leg");
	assert(joints[4].x > 0);
	assert(mouthAt(0) > 0.5, "the first syllable starts immediately");
	assert.equal(mouthAt(voiceDuration + 0.1), 0);
	let hidden = false, cycles = 0;
	for (let i = 0; i < 49 / STEP; i++) {
		const t = i * STEP, playing = t < voiceDuration;
		pose.set(t, playing);
		rig.step(STEP, pose, playing);
		world.step();
		checkJoints(rig);
		if (!hidden && pose.lift === 1) {
			hidden = true;
			cycles++;
		}
		if (!pose.lift)
			hidden = false;
		// Sample well inside each stationary segment, after the servo catches up.
		if (i % 60 === 0 && liftAt(t - 0.4) === pose.lift && (pose.lift === 0 || pose.lift === 1)) {
			for (const s of [-1, 1]) {
				const y = point(rig.limbs[s < 0 ? 1 : 2], hand(s)).y;
				assert(pose.lift ? y > 0.26 : y < 0.13, `hand at ${y} m at ${t} s`);
			}
		}
	}
	assert.equal(cycles, 4);
	assert(!rig.awake, "the whole assembly sleeps after playback");
	assert.equal(pose.mouth, 0);
	world.free();
};

const drag = (index: number, local: THREE.Vector3, onMat = false) => {
	const world = createWorld({width: 4, height: 2.7, depth: 3.5});
	const panels = onMat ? PANELS.map((_, i) => createPanelBody(world, new V((i - 1.5) * MAT.pitch, MAT.thickness / 2, 0), new Q())) : [];
	if (onMat)
		linkPanels(world, panels);
	const origin = onMat ? new V(0.025, MAT.thickness, 0) : new V();
	const yaw = new Q().setFromAxisAngle(new V(0, 1, 0), onMat ? -0.14 : 0);
	const pose = new BearPose(), rig = new BearRig(world, origin, yaw, pose);
	const limb = rig.limbs[index], start = point(limb, local);
	// A quick tug above the foam can leave an arm trapped under the torso.
	const duration = onMat ? 36 : 120, release = onMat ? 136 : 240;
	const delta = onMat ? new V(-0.052, 0.65, -0.105) : new V(0.12, 0.48, 0);
	for (let i = 0; i < (onMat ? 15 : 9) / STEP; i++) {
		const held = i < release;
		if (held) {
			const p = point(limb, local);
			const velocity = new V().copy(limb.angvel()).cross(p.clone().sub(limb.worldCom())).add(limb.linvel());
			const target = start.clone().addScaledVector(delta, Math.min(1, i / duration));
			rig.pull(STEP, limb, p, target, velocity);
		}
		rig.step(STEP, pose, false, held ? limb : undefined);
		stepWithMat(world, panels);
		checkJoints(rig);
		if (i === release - 1)
			assert(rig.root.translation().y > 0.2, "a limb drag must lift the torso");
	}
	assert(!rig.awake, `release ${joints[index].name} must settle`);
	rig.reset(pose);
	checkJoints(rig);
	rig.dispose(world);
	assert(panels.every(panel => panel.isSleeping()), "the bear must not keep the mat awake");
	assert.equal(world.bodies.len(), 1 + panels.length);
	world.free();
};

RAPIER.init().then(() => {
	perform();
	drag(0, new V(0, 0.1, 0.06));
	drag(2, hand(1));
	drag(4, new V(0, 0, 0.163));
	drag(4, new V(0, 0, 0.161), true);
});
