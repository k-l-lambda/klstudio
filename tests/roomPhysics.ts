import {strict as assert} from "assert";
import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {createBody, createChairBodies, createSlipperBody, createWorld, STEP} from "../app/babyRoom/roomBodies";
import {DrumDrive} from "../app/babyRoom/drumDrive";


const size = {width: 4, height: 2.7, depth: 3.5};
const rotation = new THREE.Quaternion();

// At the same incident speed the upholstery should absorb the drum's bounce.
const drop = (sofa: boolean, onSeat = false) => {
	const world = createWorld(size);
	if (onSeat)
		createBody(world, true, new THREE.Vector3(), rotation);
	const body = createBody(world, sofa, new THREE.Vector3(0, onSeat ? 0.22 : 0.02, 0.035), rotation);
	body.setLinvel({x: 0, y: -3, z: 0}, true);
	let rebound = 0;
	for (let i = 0; i < 0.2 / STEP; i++) {
		world.step();
		rebound = Math.max(rebound, body.linvel().y);
	}
	for (let i = 0; i < 8 / STEP; i++)
		world.step();
	assert(body.isSleeping(), "dropped object must settle");
	assert(body.worldCom().y > (onSeat ? 0.2 : 0), "object fell through support");
	world.free();
	return rebound;
};

const checkDrive = (scenario: "dance" | "wall" | "sofa" | "air" | "caster" | "one-wheel" | "held") => {
	const world = createWorld(size);
	const start = new THREE.Vector3(0, scenario === "air" ? 1 : 0, scenario === "wall" ? 1.2 : 0);
	if (scenario === "sofa")
		createBody(world, true, new THREE.Vector3(0, 0, 0.78), rotation);
	const body = createBody(world, false, start, rotation);
	assert(Math.abs(body.mass() - 0.65) < 0.001 && body.localCom().y < 0.065);
	const motor = new DrumDrive(world, body);
	// Remove support under one or both drive tyres, leaving the caster loaded.
	if (scenario === "caster" || scenario === "one-wheel")
		body.collider(1).setEnabled(false);
	if (scenario === "caster")
		body.collider(0).setEnabled(false);
	body.wakeUp();
	let peak = 0, reverse = 0, yaw = 0, travel = 0, retreat = 0;
	const noDrive = ["held", "air", "caster"].includes(scenario);
	const steps = scenario === "air" ? 40 : 420;
	for (let i = 0; i < steps; i++) {
		const before = body.linvel(), spin = body.angvel();
		motor.step(true, scenario === "held");
		if (noDrive) {
			assert.deepEqual(body.linvel(), before, `${scenario}: unexpected traction`);
			assert.deepEqual(body.angvel(), spin, `${scenario}: unexpected steering torque`);
		}
		const velocity = body.linvel();
		assert(Math.hypot(velocity.x - before.x, velocity.z - before.z) <= 2.501 * STEP, "motor acceleration limit");
		world.step();
		const dz = body.translation().z - start.z;
		travel = Math.max(travel, dz);
		retreat = Math.max(retreat, travel - dz);
		peak = Math.max(peak, body.linvel().z);
		reverse = Math.min(reverse, body.linvel().z);
		yaw = Math.max(yaw, Math.abs(body.angvel().y));
	}
	if (scenario === "dance") {
		assert(peak > 0.3 && reverse < -0.18 && yaw > 1, "forward, reverse and turn");
		assert(Math.abs(motor.spin[0] - motor.spin[1]) > 1 && Math.abs(motor.steering) > 0.1);
		const resumed = new DrumDrive(world, body);
		resumed.restore(motor.snapshot());
		assert.deepEqual(resumed.snapshot(), motor.snapshot(), "restore wheel angles and the dance sequence");
	}
	if (scenario === "wall" || scenario === "sofa")
		assert(travel > 0.37 && retreat > 0.2 && yaw > 1.5, `${scenario}: back away and turn after impact`);
	if (scenario === "one-wheel")
		assert(motor.spin[0] !== 0 && motor.spin[1] === 0 && yaw > 0.5, "only the supported wheel should drive");
	const beforeOff = body.linvel();
	motor.step(false, false);
	assert.deepEqual(body.linvel(), beforeOff, "power off must coast, not stop instantly");
	world.free();
};

const checkSlippers = () => {
	const world = createWorld(size);
	const left = createSlipperBody(world, new THREE.Vector3(-0.044, 0, 0), rotation);
	const right = createSlipperBody(world, new THREE.Vector3(0.044, 0, 0), rotation);
	assert.equal(right.numColliders(), 3);
	assert(Math.abs(right.mass() - 0.08) < 1e-5);
	assert(right.collider(0).friction() > 0.85);
	const start = left.translation();
	right.setLinvel({x: 0.5, y: 1.4, z: 0}, true);
	for (let i = 0; i < 5 / STEP; ++i)
		world.step();
	assert.deepEqual(left.translation(), start, "lifting one shoe must not pull the other");
	assert(right.translation().x > 0.14 && Math.abs(right.translation().y) < 0.004 && right.isSleeping());
	left.setLinvel({x: 2.4, y: 0, z: 0}, true);
	const before = right.translation().x;
	for (let i = 0; i < 1 / STEP; ++i)
		world.step();
	assert(right.translation().x > before + 0.005, "a direct collision must move the second shoe");
	world.free();
};

const checkChair = () => {
	const world = createWorld(size);
	const axis = new THREE.Vector3(0, 0.86, -0.011);
	const {stand, pivot, back, recline} = createChairBodies(world, new THREE.Vector3(), rotation, axis);
	const standPoint = stand.collider(0).translation();
	const pan = pivot.collider(2).translation();
	recline(-0.32);
	world.step();
	const upright = back.translation();
	recline(-0.85);
	world.step();
	assert(back.translation().z < upright.z - 0.06, "backrest must tilt independently");
	assert.deepEqual(pivot.collider(2).translation(), pan, "reclining must leave the pan fixed");
	const cushion = pivot.collider(2);
	const offset = new THREE.Vector3().copy(cushion.translation()).sub(axis);
	const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.17);
	pivot.setNextKinematicRotation(turn);
	world.step();
	assert.deepEqual(stand.collider(0).translation(), standPoint, "rocking must not move the stand");
	assert(offset.applyQuaternion(turn).add(axis).distanceTo(cushion.translation()) < 1e-6, "seat must orbit its upper hinge");
	pivot.setNextKinematicRotation(rotation);
	world.step();
	const drum = createBody(world, false, new THREE.Vector3(0, 0.53, 0.11), rotation);
	drum.wakeUp();
	for (let i = 0; i < 1 / STEP; i++)
		world.step();
	assert(drum.worldCom().y > 0.4, "drum fell through the seat");
	world.free();
};

const main = async () => {
	await RAPIER.init();
	checkSlippers();
	checkChair();
	for (const scenario of ["dance", "wall", "sofa", "air", "caster", "one-wheel", "held"] as const)
		checkDrive(scenario);
	const plastic = drop(false), foam = drop(true), seat = drop(false, true);
	console.log("Peak upward speed (m/s)", {plastic, foam, seat});
	assert(plastic > 0.9 && foam < 0.4 && seat < 0.4, "soft contacts should have low restitution");

	const world = createWorld(size);
	const drum = createBody(world, false, new THREE.Vector3(1.5, 0.5, 0), rotation);
	drum.setLinvel({x: 12, y: 0, z: 0}, true);
	for (let i = 0; i < 24; i++) {
		world.step();
		assert(drum.worldCom().x < size.width / 2, "drum escaped the room");
	}
	assert(drum.linvel().x < 0, "the drum should rebound from the wall");
	world.free();
};

main().catch(error => {
	console.error(error);
	process.exitCode = 1;
});
