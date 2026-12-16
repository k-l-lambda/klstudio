import {strict as assert} from "assert";
import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {createBody, createWorld, STEP} from "../app/babyRoom/roomBodies";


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

const main = async () => {
	await RAPIER.init();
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
