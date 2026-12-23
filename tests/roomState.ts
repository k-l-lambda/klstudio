import {strict as assert} from "assert";
import {readRoom, writeRoom, SAVE_INTERVAL, RoomState} from "../app/babyRoom/roomState";
import {HangingToy} from "../app/babyRoom/rockerMotion";
import {MAT, PANELS} from "../app/babyRoom/matDimensions";
import * as THREE from "three";


const body = {position: [0, 0, 0], rotation: [0, 0, 0, 1], linear: [0, 1, 0], angular: [0, 0, -1], sleeping: false};
const toy = new HangingToy(0.102, 1.45);
toy.pull(new THREE.Vector3(0.04, -0.07, 0.03));
toy.step(1 / 120);
const sample: RoomState = {
	bodies: {"tiger-sofa": body, "kub-drum": body},
	drum: {powered: true, lightPhase: 2.1, drive: {
		phase: 1, elapsed: 0.4, avoid: 0, escape: -1, turn: 1, speed: 0.2, yaw: 0, spin: [1, 2, 3], steering: 0.4,
	}},
	chair: {powered: true, recline: 124, folded: false, attached: true, bar: 0, angle: 0.1,
		speed: 0.35, free: true, toys: [toy.snapshot(), toy.snapshot()]},
};

let raw: string | null = null;
const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
try {
	Object.defineProperty(globalThis, "localStorage", {configurable: true, value: {
		getItem: () => raw,
		setItem: (key: string, data: string) => {
			assert(key.startsWith("klstudio.baby-room."));
			raw = data;
		},
	}});
	assert.equal(SAVE_INTERVAL, 180000);
	assert.equal(readRoom(), null);
	assert(writeRoom(sample));
	const saved = readRoom();
	assert.deepEqual(saved, sample, "snapshots without slippers or a desk remain usable");
	const withBed = {...sample, bed: {open: true, yaw: [0, -0.8, 1.25, Math.PI]}};
	assert(writeRoom(withBed));
	assert.deepEqual(readRoom(), withBed);
	for (const yaw of [[0, 0, 0], [8, 0, 0, 0]]) {
		raw = JSON.stringify({...sample, bed: {open: false, yaw}});
		assert.equal(readRoom(), null, "invalid caster angles");
	}
	const withKeys = {...sample, keyboard: {legs: true, stand: false}, bodies: {...sample.bodies, ekeyboard: body}};
	assert(writeRoom(withKeys));
	assert.deepEqual(readRoom(), withKeys);
	raw = JSON.stringify({...withKeys, keyboard: {legs: "0", stand: true}});
	assert.equal(readRoom(), null, "reject non-boolean keyboard options");
	const withDesk = {...sample, desk: {extended: false, notch: 0}, bodies: {...sample.bodies, "peanut-desk": body}};
	assert(writeRoom(withDesk));
	assert.deepEqual(readRoom(), withDesk);
	for (const notch of [-1, 0.7, 11]) {
		raw = JSON.stringify({...withDesk, desk: {extended: true, notch}});
		assert.equal(readRoom(), null);
	}
	const shoes = {...sample.bodies,
		"left-slipper": {...body, position: [-0.75, 0, 0.18], sleeping: true},
		"right-slipper": {...body, position: [0.51, 0.27, 0.3]},
	};
	assert(writeRoom({...sample, bodies: shoes}));
	assert.deepEqual(readRoom()?.bodies, shoes);
	const leaves = {...sample.bodies};
	for (const [i, name] of PANELS.entries())
		leaves[name] = {...body, position: [MAT.pitch * i, MAT.thickness / 2, 0]};
	assert(writeRoom({...sample, bodies: leaves}));
	assert.deepEqual(readRoom()?.bodies, leaves);
	leaves[PANELS[3]].position[0] += 0.5;
	assert(writeRoom({...sample, bodies: leaves}));
	assert.equal(readRoom(), null, "reject broken hinge anchors before running the solver");
	delete leaves[PANELS[3]];
	assert(writeRoom({...sample, bodies: leaves}));
	assert.equal(readRoom(), null, "reject a partial chain");
	raw = JSON.stringify({...sample, bodies: {...shoes, "left-slipper": {...body, position: [0, 100, 0]}}});
	assert.equal(readRoom(), null);
	const restored = new HangingToy(0.102, 1.45);
	const {direction, displacement} = saved.chair.toys[0];
	restored.restore(direction, displacement);
	toy.step(1 / 120);
	restored.step(1 / 120);
	assert(toy.direction.distanceTo(restored.direction) < 1e-8, "pendulum momentum must survive a reload");

	raw = "not JSON";
	assert.equal(readRoom(), null);
	raw = JSON.stringify({...sample, chair: {...sample.chair, recline: 999}});
	assert.equal(readRoom(), null);
	raw = JSON.stringify({...sample, bodies: {...sample.bodies, "kub-drum": {...body, rotation: [0, 0, 0, 0]}}});
	assert.equal(readRoom(), null);
	Object.defineProperty(globalThis, "localStorage", {configurable: true, get () {
		throw new Error("storage disabled");
	}});
	assert.equal(readRoom(), null);
	assert.equal(writeRoom(sample), false);
}
finally {
	if (original)
		Object.defineProperty(globalThis, "localStorage", original);
	else
		Reflect.deleteProperty(globalThis, "localStorage");
}
