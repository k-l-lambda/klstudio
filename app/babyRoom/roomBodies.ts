import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {BACK, BACK_RAIL, SWING_AXIS} from "./chairDimensions";
import {LIFT, DRIVE, CASTER} from "./drumWheels";
import {MAT, matAnchor} from "./matDimensions";
import {DESK, deskOutline, legPoint, legs} from "./deskDimensions";
import {KEYBOARD as K, KeyboardSetting} from "./keyboardDimensions";
import {BED} from "./bedDimensions";
import {BedMotion, CASTERS, HINGE, TRAIL} from "./bedMotion";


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

// Fixed rails and uprights, plus a motor-driven seat. Leave the space under
// the seat open so the drum can roll between the two runners.
export const createChairBodies = (world: RAPIER.World, origin: THREE.Vector3, rotation: THREE.Quaternion, axis: THREE.Vector3) => {
	const stand = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(origin.x, origin.y, origin.z).setRotation(rotation));
	const pivot = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(axis.x, axis.y, axis.z).setRotation(rotation));
	const rail = (body: RAPIER.RigidBody, a: THREE.Vector3, b: THREE.Vector3, radius: number) => {
		const centre = a.clone().lerp(b, 0.5);
		const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
		const shape = C.capsule(a.distanceTo(b) / 2, radius).setTranslation(centre.x, centre.y, centre.z).setRotation(q);
		world.createCollider(surface(shape, roomFinish), body);
	};
	for (const s of [-1, 1]) {
		const x = s * 0.265;
		rail(stand, new THREE.Vector3(x, 0.035, 0.309), new THREE.Vector3(x, SWING_AXIS.y, SWING_AXIS.z), 0.032);
		rail(stand, new THREE.Vector3(x, 0.061, 0.29), new THREE.Vector3(x, 0.064, -0.15), 0.024);
		rail(stand, new THREE.Vector3(x, 0.064, -0.15), new THREE.Vector3(x, 0.02, -0.48), 0.021);
		rail(pivot, new THREE.Vector3(s * 0.208, 0, 0), new THREE.Vector3(s * 0.214, -0.398, -0.05), 0.018);
	}
	for (const [y, z] of [[0.067, 0.29], [BACK_RAIL.y, BACK_RAIL.z]])
		rail(stand, new THREE.Vector3(-0.265, y, z), new THREE.Vector3(0.265, y, z), 0.017);
	world.createCollider(surface(C.roundCuboid(0.143, 0.018, 0.189, 0.036).setTranslation(0, -0.504, 0.16), foam), pivot);
	// The back rotates about the hip hinge in the moving seat frame, not
	// about the centre of its collision box or the upper swing bearings.
	const back = world.createCollider(surface(C.roundCuboid(0.15, 0.155, 0.012, 0.034), foam), pivot);
	const hinge = new THREE.Vector3(0, BACK.y - SWING_AXIS.y, BACK.z - SWING_AXIS.z);
	const recline = (angle: number) => {
		const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), angle);
		back.setRotationWrtParent(q);
		back.setTranslationWrtParent(new THREE.Vector3(0, 0.193, 0).applyQuaternion(q).add(hinge));
	};
	recline(THREE.MathUtils.degToRad(90 - BACK.neutral));
	return {stand, pivot, back, recline};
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

// The keyboard root stays on the support plane as the removable feet change.
// Rebuild this small compound in place, preserving its body and grab handle.
export const createKeyboardBody = (world: RAPIER.World, start: THREE.Vector3, orientation: THREE.Quaternion, setting: KeyboardSetting) => {
	const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(start.x, start.y, start.z)
		.setRotation(orientation).setLinearDamping(0.55).setAngularDamping(1.2).setCcdEnabled(true).setSleeping(true));
	const hard = {bounce: 0.23, friction: 0.64};
	const adjust = ({legs, stand}: KeyboardSetting) => {
		while (body.numColliders())
			world.removeCollider(body.collider(0), false);
		const lift = legs ? K.leg : 0;
		const casing = C.roundCuboid(K.width / 2 - 0.012, 0.006, K.depth / 2 - 0.013, 0.01);
		world.createCollider(surface(casing.setTranslation(0, lift + K.sockets + 0.016, 0).setMass(0.48), hard), body);
		for (const x of [-K.footX, K.footX]) {
			for (const z of [-K.footZ, K.footZ]) {
				const half = (lift + K.sockets) / 2;
				world.createCollider(surface(C.cylinder(half, 0.011).setTranslation(x, half, z).setMass(legs ? 0.015 : 0.003), hard), body);
			}
		}
		if (stand) {
			const h = K.rackHeight / 2;
			const rack = C.cuboid(0.105, h, 0.003).setRotation(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), K.tilt))
				.setTranslation(0, lift + K.deck + h * Math.cos(K.tilt), K.rackZ + h * Math.sin(K.tilt));
			world.createCollider(surface(rack.setMass(0.034), hard), body);
		}
		body.recomputeMassPropertiesFromColliders();
	};
	adjust(setting);
	return {body, adjust};
};

// Only the two upper hulls carry the drum; a contact with a foot or tube
// does not make the motor eligible to drive.
const deskTops = new WeakSet<RAPIER.Collider>();
export const isDeskTop = (c: RAPIER.Collider) => deskTops.has(c);

// Keep the under-table gap open. Two convex lobes preserve the centre
// recess, and the leg capsules move along the same axes as the meshes.
export const createDeskBody = (world: RAPIER.World, start: THREE.Vector3, orientation: THREE.Quaternion, height: number) => {
	const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
		.setTranslation(start.x, start.y, start.z).setRotation(orientation)
		.setLinearDamping(0.56).setAngularDamping(1.25).setCcdEnabled(true).setSleeping(true));
	const hard = {bounce: 0.22, friction: 0.54};
	const half = deskOutline(9).filter(p => p.x >= 0);
	const top = [-1, 1].map(side => {
		const points = half.flatMap(p => [side * p.x, 0, p.y, side * p.x, -DESK.thickness, p.y]);
		const shape = C.convexHull(new Float32Array(points))!;
		const collider = world.createCollider(surface(shape.setTranslation(0, height, 0).setMass(1.75), hard), body);
		deskTops.add(collider);
		return collider;
	});
	const supports = legs.map(leg => {
		const axis = new THREE.Vector3(-leg.dx, 1, -leg.dz).normalize();
		const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
		const dimensions = (h: number) => {
			const low = DESK.sleeve - 0.023, high = h - DESK.thickness;
			return {bottom: legPoint(leg, h, 0.029 + 0.051 * axis.y), middle: legPoint(leg, h, (high + low) / 2),
				halfHeight: (high - low) / (2 * axis.y)};
		};
		const {bottom, middle, halfHeight} = dimensions(height);
		const sleeve = C.capsule(0.051, 0.029).setRotation(rotation).setTranslation(bottom.x, bottom.y, bottom.z).setMass(0.21);
		const tube = C.capsule(halfHeight, 0.023).setRotation(rotation).setTranslation(middle.x, middle.y, middle.z).setMass(0.26);
		const foot = world.createCollider(surface(sleeve, foam), body), shaft = world.createCollider(surface(tube, hard), body);
		return (h: number) => {
			const d = dimensions(h);
			foot.setTranslationWrtParent(d.bottom);
			shaft.setHalfHeight(d.halfHeight);
			shaft.setTranslationWrtParent(d.middle);
		};
	});
	const adjust = (h: number) => {
		for (const plate of top)
			plate.setTranslationWrtParent({x: 0, y: h, z: 0});
		for (const move of supports)
			move(h);
		body.recomputeMassPropertiesFromColliders();
		height = h;
	};
	return {
		body, adjust,
		get height () {
			return height;
		},
	};
};

// Leave the spaces between pickets, under the shelf and over the mattress
// open. The two rigid end panels have a higher crown than the long rails.
export const createBedBody = (world: RAPIER.World, start: THREE.Vector3, orientation: THREE.Quaternion) => {
	const {x, z, shelf, deck, mattress, wheel, rail, panel, crown, rise} = BED;
	const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
		.setTranslation(start.x, start.y, start.z).setRotation(orientation)
		.setLinearDamping(1.15).setAngularDamping(2.4).setCcdEnabled(true).setSleeping(true));
	const wood = {bounce: 0.17, friction: 0.55};
	const frame = (shape: RAPIER.ColliderDesc, mass: number) => world.createCollider(surface(shape.setMass(mass), wood), body);
	frame(C.cuboid(x, 0.012, z).setTranslation(0, shelf + 0.014, 0), 3);
	frame(C.cuboid(x, 0.013, z).setTranslation(0, deck - 0.013, 0), 2.4);
	const moving: {collider: RAPIER.Collider, local: THREE.Vector3}[] = [];
	const wheels: RAPIER.Collider[] = [];
	const hinge = new THREE.Vector3(0, HINGE.y, HINGE.z);
	const gate = (shape: RAPIER.ColliderDesc, mass: number, offset: number, y: number) => {
		const collider = frame(shape.setTranslation(offset, y, z), mass);
		moving.push({collider, local: new THREE.Vector3(offset, y, z).sub(hinge)});
	};
	frame(C.cuboid(x, 0.015, 0.013).setTranslation(0, deck - 0.015, z), 0.22);
	gate(C.cuboid(x - 0.018, 0.015, 0.013), 0.23, 0, deck + 0.015);
	gate(C.cuboid(x - 0.044, 0.015, 0.014), 0.38, 0, rail - 0.015);
	for (const side of [-1, 1])
		frame(C.cuboid(0.013, (deck - shelf) / 2, 0.011).setTranslation(side * 0.251, (deck + shelf) / 2, z), 0.05);
	const pad = C.roundCuboid(x - 0.032, mattress / 2 - 0.01, z - 0.028, 0.01);
	world.createCollider(surface(pad.setTranslation(0, deck + mattress / 2, 0).setMass(1.4), foam), body);
	frame(C.cuboid(x, 0.015, 0.014).setTranslation(0, rail - 0.015, -z), 0.38);
	for (let i = 0; i < BED.slats; i++) {
		const offset = (i - (BED.slats - 1) / 2) * BED.pitch;
		frame(C.cuboid(0.014, (rail - shelf) / 2 - 0.03, 0.008).setTranslation(offset, (rail + shelf) / 2, -z), 0.085);
		frame(C.cuboid(0.014, (deck - shelf) / 2 - 0.03, 0.008).setTranslation(offset, (deck + shelf) / 2, z), 0.041);
		gate(C.cuboid(0.014, (rail - deck) / 2 - 0.03, 0.008), 0.044, offset, (rail + deck) / 2);
	}
	for (const side of [-1, 1]) {
		const post = x * side, high = crown - rise;
		frame(C.cuboid(0.01, (crown - shelf) / 2, panel / 2).setTranslation(post, (crown + shelf) / 2, 0), 1.05);
		frame(C.cuboid(0.018, 0.034, z).setTranslation(post, high - 0.01, 0), 0.29);
		for (const end of [-1, 1]) {
			frame(C.cuboid(0.017, (high - 0.06) / 2, 0.016).setTranslation(post, (high + 0.06) / 2, z * end), 0.38);
			frame(C.cuboid(0.009, (high - shelf) / 2, 0.016).setTranslation(post, (high + shelf) / 2, 0.226 * end), 0.11);
		}
	}
	const point = new THREE.Vector3(), axis = new THREE.Vector3(1, 0, 0), rotation = new THREE.Quaternion();
	const wheelPoint = (i: number, yaw: number) => point.set(CASTERS[i].x + TRAIL * Math.sin(yaw), wheel, CASTERS[i].z + TRAIL * Math.cos(yaw));
	for (const [i, mount] of CASTERS.entries()) {
		const p = wheelPoint(i, mount.yaw);
		const contact = frame(C.ball(wheel).setTranslation(p.x, p.y, p.z), 0.08);
		contact.setFriction(0.1);
		contact.setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min);
		wheels.push(contact);
	}
	const setRail = (angle: number) => {
		rotation.setFromAxisAngle(axis, angle);
		for (const {collider, local} of moving) {
			collider.setRotationWrtParent(rotation);
			collider.setTranslationWrtParent(point.copy(local).applyQuaternion(rotation).add(hinge));
		}
	};
	const contactYaw = CASTERS.map(c => c.yaw);
	const moveContact = (i: number, yaw: number) => {
		contactYaw[i] = yaw;
		wheels[i].setTranslationWrtParent(wheelPoint(i, yaw));
	};
	const restore = (motion: BedMotion) => {
		setRail(motion.angle);
		motion.wheels.forEach((w, i) => moveContact(i, w.yaw));
		world.propagateModifiedBodyPositionsToColliders();
	};
	// Contact velocity at each swivel includes the bed's angular motion.
	// A lifted wheel does not turn to follow a drag through the air.
	const velocity = new THREE.Vector3(), omega = new THREE.Vector3(), centre = new THREE.Vector3();
	const supportSpeed = new THREE.Vector3(), arm = new THREE.Vector3();
	const roll = (motion: BedMotion) => {
		if (body.isSleeping())
			return;
		rotation.copy(body.rotation()).invert();
		velocity.copy(body.linvel()).applyQuaternion(rotation);
		omega.copy(body.angvel()).applyQuaternion(rotation);
		centre.copy(body.localCom());
		for (const [i, collider] of wheels.entries()) {
			let load = 0;
			supportSpeed.set(0, 0, 0);
			world.contactPairsWith(collider, other => {
				world.contactPair(collider, other, (m, flipped) => {
					if (m.normal().y * (flipped ? 1 : -1) < 0.7 || !m.numContacts() || !m.numSolverContacts() || m.contactImpulse(0) <= load)
						return;
					load = m.contactImpulse(0);
					// The mat under a caster may move with it or slide out.
					const support = other.parent();
					if (support) {
						arm.copy(m.solverContactPoint(0)).sub(support.worldCom());
						supportSpeed.copy(support.angvel()).cross(arm).add(support.linvel()).applyQuaternion(rotation);
					}
					else
						supportSpeed.set(0, 0, 0);
				});
			});
			if (!load)
				continue;
			const mount = CASTERS[i];
			arm.set(mount.x, wheel, mount.z).sub(centre);
			point.crossVectors(omega, arm).add(velocity).sub(supportSpeed);
			motion.roll(i, point.x, point.z, omega.y, STEP);
			// Keep the visible swivel continuous, but avoid invalidating Rapier's
			// compound for sub-millimetre changes to the contact centre.
			const yaw = motion.wheels[i].yaw;
			if (Math.abs(yaw - contactYaw[i]) * TRAIL >= 0.001)
				moveContact(i, yaw);
		}
	};
	return {body, setRail, roll, restore};
};

export const createPanelBody = (world: RAPIER.World, start: THREE.Vector3, orientation: THREE.Quaternion) => {
	const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
		.setTranslation(start.x, start.y, start.z).setRotation(orientation).setUserData("play-mat")
		.setLinearDamping(0.65).setAngularDamping(1.8).setAdditionalSolverIterations(6)
		// CCD can stop a single panel partway through a step and pull the
		// anchors apart. Bound the chain's travel instead (see limitMatMotion).
		.setSleeping(true));
	const r = 0.003;
	const panel = C.roundCuboid(MAT.pitch / 2 - r - 0.0005, MAT.thickness / 2 - r, MAT.depth / 2 - r, r);
	world.createCollider(surface(panel.setMass(1.05), foam), body);
	return body;
};

// Adjacent foam faces are the mechanical stops at both ends of the fold.
// An angular limit near π can interpret a slight overshoot as a correction
// of almost a full turn. Keep the alternating axes, not that discontinuity.
export const linkPanels = (world: RAPIER.World, panels: RAPIER.RigidBody[]) => {
	for (let i = 0; i < panels.length - 1; i++) {
		const data = RAPIER.JointData.revolute(matAnchor(i, true), matAnchor(i, false), {x: 0, y: 0, z: 1});
		const joint = world.createImpulseJoint(data, panels[i], panels[i + 1], false) as RAPIER.RevoluteImpulseJoint;
		joint.setContactsEnabled(true);
		joint.configureMotorVelocity(0, 2.5);
	}
};

// About 2.8 m/s for a 4.2 kg mat moving as a unit. Bound the whole
// chain's energy and estimate its fastest corner for contact substeps.
export const MAT_MAX_ENERGY = 16;
const limitMatMotion = (panels: RAPIER.RigidBody[]): number => {
	let energy = 0, fastest = 0;
	for (const panel of panels) {
		if (panel.isSleeping())
			continue;
		const v = panel.linvel(), w = panel.angvel(), m = panel.mass(), inertia = panel.effectiveAngularInertia();
		const speed2 = v.x * v.x + v.y * v.y + v.z * v.z;
		const spin = inertia.m11 * w.x * w.x + inertia.m22 * w.y * w.y + inertia.m33 * w.z * w.z
			+ 2 * (inertia.m12 * w.x * w.y + inertia.m13 * w.x * w.z + inertia.m23 * w.y * w.z);
		energy += 0.5 * (m * speed2 + spin);
		// For a uniform box, |ω × corner|² <= 6 ωᵀIω / m (bound each
		// squared difference by twice the sum of the squared terms).
		fastest = Math.max(fastest, Math.sqrt(speed2) + Math.sqrt(6 * spin / m));
	}
	if (energy <= MAT_MAX_ENERGY && fastest * STEP <= MAT.thickness)
		return fastest;
	// Scale every linear and angular velocity together. Clipping one leaf
	// alone creates a velocity mismatch at its hinges on the next step.
	const scale = Math.min(Math.sqrt(MAT_MAX_ENERGY / energy), MAT.thickness / (STEP * fastest));
	const velocity = new THREE.Vector3();
	for (const panel of panels) {
		if (!panel.isSleeping()) {
			panel.setLinvel(velocity.copy(panel.linvel()).multiplyScalar(scale), false);
			panel.setAngvel(velocity.copy(panel.angvel()).multiplyScalar(scale), false);
		}
	}
	return fastest * scale;
};

// Split only a fast mat step. Re-evaluate contacts before an edge can
// penetrate deeply and exchange a large correction impulse with the floor.
// Drag and drive impulses are already integrated for one outer STEP.
// eslint-disable-next-line no-unused-vars -- parameter names in the callback type
export const stepWithMat = (world: RAPIER.World, panels: RAPIER.RigidBody[], beforeStep?: (remaining: number, count: number) => void) => {
	const speed = limitMatMotion(panels);
	const steps = Math.min(3, Math.max(1, Math.ceil(speed / 2)));
	if (steps > 1)
		world.timestep = STEP / steps;
	for (let remaining = steps; remaining > 0; remaining--) {
		beforeStep?.(remaining, steps);
		world.step();
		limitMatMotion(panels);
	}
	if (steps > 1)
		world.timestep = STEP;
};

// One 80 g shoe, centred on its own sole. The rubber grips the floor while
// the fleece absorbs hits. Neither body has a constraint to the other.
export const createSlipperBody = (world: RAPIER.World, start: THREE.Vector3, orientation: THREE.Quaternion) => {
	const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
		.setTranslation(start.x, start.y, start.z).setRotation(orientation)
		.setAngularDamping(2.1).setLinearDamping(0.85).setCcdEnabled(true).setSleeping(true));
	const sole = {bounce: 0.08, friction: 0.9};
	world.createCollider(surface(C.roundCuboid(0.032, 0.002, 0.071, 0.006).setTranslation(0, 0.008, 0).setMass(0.048), sole), body);
	world.createCollider(surface(C.roundCuboid(0.02, 0.005, 0.025, 0.016).setTranslation(0, 0.035, 0.032).setMass(0.022), foam), body);
	world.createCollider(surface(C.roundCuboid(0.024, 0.002, 0.025, 0.008).setTranslation(0, 0.021, -0.04).setMass(0.01), foam), body);
	return body;
};
