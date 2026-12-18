import {strict as assert} from "assert";
import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {DESK, deskHeight, legs, legPoint, validDesk} from "../app/babyRoom/deskDimensions";
import {createBody, createDeskBody, createWorld, isDeskTop, STEP} from "../app/babyRoom/roomBodies";
import {DrumDrive} from "../app/babyRoom/drumDrive";


const size = {width: 4, height: 2.7, depth: 3.5};
const V = THREE.Vector3, Q = THREE.Quaternion;

const checkHeight = () => {
	const world = createWorld(size);
	const desk = createDeskBody(world, new V(), new Q(), DESK.low);
	const {body} = desk;
	assert(Math.abs(body.collider(0).translation().y - DESK.low) < 1e-6, "sleeping desk starts at the intended height");
	for (const extended of [true, false]) {
		for (let notch = 0; notch <= DESK.last; notch++) {
			const height = deskHeight({extended, notch});
			desk.adjust(height);
			world.step();
			const inverse = new Q().copy(body.rotation()).invert();
			const local = (c: RAPIER.Collider) => new V().copy(c.translation()).sub(body.translation()).applyQuaternion(inverse);
			assert(Math.abs(local(body.collider(0)).y - height) < 1e-6);
			for (const [i, leg] of legs.entries()) {
				const foot = body.collider(2 + i * 2), shaft = body.collider(3 + i * 2);
				assert(!isDeskTop(foot) && !isDeskTop(shaft));
				const vertical = 1 / Math.hypot(leg.dx, 1, leg.dz);
				const expected = legPoint(leg, height, foot.radius() + foot.halfHeight() * vertical);
				assert(expected.distanceTo(local(foot)) < 1e-6, "splayed feet stay grounded");
				assert(Math.abs(local(shaft).y + shaft.halfHeight() * vertical - height + DESK.thickness) < 1e-6);
			}
		}
	}
	assert(!validDesk({extended: true, notch: -1}) && !validDesk({extended: false, notch: 10.5}));
	world.free();
};

const drive = (height: number) => {
	const world = createWorld(size);
	const desk = createDeskBody(world, new V(), new Q(), height);
	const rotation = new Q().setFromAxisAngle(new V(0, 1, 0), -Math.PI / 2);
	const drum = createBody(world, false, new V(0.255, height + 0.004, -0.025), rotation);
	const motor = new DrumDrive(world, drum);
	drum.wakeUp();
	let reaction = false, reverse = false, turned = false;
	for (let i = 0; i < 3.5 / STEP; i++) {
		const before = desk.body.linvel().x;
		motor.step(true, false);
		if (desk.body.linvel().x > before + 0.0001)
			reaction = true;
		world.step();
		assert(Math.abs(drum.translation().y - height) < 0.006, "drum lost tabletop support");
		if (i === 200)
			assert(drum.translation().x < -0.1, "powered tyres should cross both lobes");
		reverse ||= drum.linvel().x > 0.15;
		turned ||= Math.abs(drum.angvel().y) > 1;
	}
	assert(reaction && reverse && turned, "drive reacts against the desk, reverses and turns");
	assert.equal(motor.snapshot().avoid, 0, "no false bumper event in the middle of the desk");
	world.free();
};

RAPIER.init().then(() => {
	checkHeight();
	for (const height of [0.26, 0.41, 0.46])
		drive(height);
}).catch(error => {
	console.error(error);
	process.exitCode = 1;
});
