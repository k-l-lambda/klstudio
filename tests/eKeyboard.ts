import {strict as assert} from "assert";
import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {createDeskBody, createKeyboardBody, createWorld, STEP} from "../app/babyRoom/roomBodies";
import {DEFAULT_KEYBOARD, KEYBOARD as K} from "../app/babyRoom/keyboardDimensions";
import {DEFAULT_DESK, deskHeight} from "../app/babyRoom/deskDimensions";


RAPIER.init().then(() => {
	const world = createWorld({width: 4, height: 2.7, depth: 3.5});
	const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -0.18);
	const height = deskHeight(DEFAULT_DESK), origin = new THREE.Vector3(1.17, 0, 0.32);
	const desk = createDeskBody(world, origin, q, height);
	const start = new THREE.Vector3(K.deskX, height, K.deskZ).applyQuaternion(q).add(origin);
	const keys = createKeyboardBody(world, start, q, DEFAULT_KEYBOARD);
	const {body} = keys;
	const relative = () => new THREE.Vector3().copy(body.translation()).sub(desk.body.translation())
		.applyQuaternion(new THREE.Quaternion().copy(desk.body.rotation()).invert());
	assert(Math.abs(relative().y - height) < 1e-6);
	for (const legs of [false, true, false]) {
		for (const stand of [true, false]) {
			keys.adjust({legs, stand});
			body.wakeUp();
			assert.equal(body.numColliders(), stand ? 6 : 5);
			assert(Math.abs(body.collider(1).halfHeight() * 2 - K.sockets - (legs ? K.leg : 0)) < 1e-6);
			assert(Math.abs(body.mass() - (0.48 + (legs ? 0.06 : 0.012) + (stand ? 0.034 : 0))) < 1e-5);
			for (let i = 0; i < 5 / STEP; i++)
				world.step();
			assert(body.isSleeping(), "keyboard must settle after fitting or removing parts");
			assert(Math.abs(relative().y - height) < 0.003, "feet must stay on the writing surface");
			assert(Math.abs(relative().x - K.deskX) < 0.005 && Math.abs(relative().z - K.deskZ) < 0.005);
		}
	}
	world.free();
}).catch(error => {
	console.error(error);
	process.exitCode = 1;
});
