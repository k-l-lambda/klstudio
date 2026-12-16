import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {LIFT, DRIVE, CASTER} from "./drumWheels";


export const STEP = 1 / 120;
const C = RAPIER.ColliderDesc;
// Tuned for padded upholstery, hard plastic and the room, not measured values.
// Min restitution makes the sofa absorb an impact even from the lively drum.
const foam = {bounce: 0.045, friction: 0.85, linear: 1.6, angular: 3.6};
const plastic = {bounce: 0.52, friction: 0.46, linear: 0.16, angular: 0.65};
const roomFinish = {bounce: 0.6, friction: 0.56};

const surface = (shape: RAPIER.ColliderDesc, finish: typeof roomFinish) => shape
	.setRestitution(finish.bounce).setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Min)
	.setFriction(finish.friction);

// The render models have floor-level origins. Keep those frames and assign
// masses (kg) per collider so Rapier computes the offset centres of mass.
const shapes = (sofa: boolean) => {
	if (sofa) {
		return [
			C.roundCuboid(0.209, 0.055, 0.201, 0.045).setTranslation(0, 0.1, 0).setMass(1.55),
			C.roundCuboid(0.163, 0.09, 0.025, 0.06).setTranslation(0, 0.333, -0.16)
				.setRotation(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.12)).setMass(0.75),
			...[-1, 1].map(s => C.roundCuboid(0.021, 0.039, 0.12, 0.048)
				.setTranslation(s * 0.192, 0.251, 0.056).setMass(0.35)),
		];
	}
	// Move mass from the drum head into the motor/battery pack, keeping 650 g total.
	return [
		C.ball(0.089).setTranslation(0, LIFT + 0.091, 0).setMass(0.185),
		C.roundCylinder(0.005, 0.041, 0.009).setTranslation(0, LIFT + 0.014, 0).setMass(0.24),
		C.roundCylinder(0.009, 0.079, 0.014).setTranslation(0, LIFT + 0.126, 0.026)
			.setRotation(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.688)).setMass(0.08),
		C.roundCuboid(0.061, 0.009, 0.009, 0.014).setTranslation(0.028, LIFT + 0.056, 0.094).setMass(0.025),
		...[-1, 1].map(s => C.roundCylinder(0.006, 0.026, 0.006)
			.setTranslation(s * 0.063, LIFT + 0.012, 0.058).setMass(0.02)),
	];
};

export const createWorld = (size: {width: number, height: number, depth: number}) => {
	const world = new RAPIER.World({x: 0, y: -9.81, z: 0});
	world.timestep = STEP;
	const w = size.width / 2, h = size.height / 2, d = size.depth / 2;
	// Treat the window as glass and keep an invisible stop at the open
	// front of the cutaway so a throw can't lose a toy outside the floor.
	for (const s of [-1, 1]) {
		world.createCollider(surface(C.cuboid(w, 0.05, d).setTranslation(0, h + s * (h + 0.05), 0), roomFinish));
		world.createCollider(surface(C.cuboid(0.05, h, d).setTranslation(s * (w + 0.05), h, 0), roomFinish));
		world.createCollider(surface(C.cuboid(w, h, 0.05).setTranslation(0, h, s * (d + 0.05)), roomFinish));
	}
	return world;
};

export const createBody = (world: RAPIER.World, sofa: boolean, start: THREE.Vector3, orientation: THREE.Quaternion) => {
	const finish = sofa ? foam : plastic;
	const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
		.setTranslation(start.x, start.y, start.z).setRotation(orientation)
		.setLinearDamping(finish.linear).setAngularDamping(finish.angular)
		.setCcdEnabled(true).setSleeping(true));
	if (!sofa) {
		// Wheel contacts 0,1,2 (left, right, caster). Low rolling resistance;
		// the motor models longitudinal traction and side grip separately.
		for (const side of [-1, 1, 0]) {
			const {radius, z} = side ? DRIVE : CASTER;
			const wheel = C.ball(radius).setTranslation(side * DRIVE.halfTrack, radius, z).setMass(side ? 0.03 : 0.02);
			world.createCollider(surface(wheel, plastic).setFriction(0.028)
				.setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min), body);
		}
	}
	for (const desc of shapes(sofa))
		world.createCollider(surface(desc, finish), body);
	return body;
};
