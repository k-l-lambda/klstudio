import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import {BearPose, hand, joints, pads} from "./bearMotion";
import type {ClothGrip} from "./blanketCloth";
import type {EarGrip} from "./bearEar";


const C = RAPIER.ColliderDesc;
const V = THREE.Vector3, Q = THREE.Quaternion;
const hands = [hand(-1), hand(1)];
const zero = new V();
const arm = (i: number) => i === 1 || i === 2;

// Each child body uses the seam as its origin. The dense plush overlaps at
// the seams, so filter bear-on-bear contacts but keep all external contacts.
export class BearRig {
	readonly root: RAPIER.RigidBody;
	readonly limbs: RAPIER.RigidBody[];
	private readonly error = new Q();
	private readonly inverse = new Q();
	private readonly torque = new V();
	private readonly speed = new V();
	private readonly lever = new V();
	private readonly axis = new V();
	private readonly restPosition = new V();
	private readonly restRotation = new Q();
	private readonly restLimbs = joints.map(() => new Q());
	private quiet = 0;

	constructor (world: RAPIER.World, start: THREE.Vector3, orientation: THREE.Quaternion, pose: BearPose) {
		const body = (p: THREE.Vector3, q: THREE.Quaternion) => world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
			.setTranslation(p.x, p.y, p.z).setRotation(q).setLinearDamping(1.4).setAngularDamping(3.6)
			.setAdditionalSolverIterations(4).setCcdEnabled(true).setSleeping(true));
		const pad = (b: RAPIER.RigidBody, c: RAPIER.ColliderDesc, mass: number) => world.createCollider(c.setMass(mass)
			.setFriction(0.82).setRestitution(0.06).setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Min)
			.setCollisionGroups(0x0002fffd), b);
		this.root = body(start, orientation);
		// The battery pack gives the sitting toy a low, flat base.
		pad(this.root, C.roundCuboid(0.045, 0.009, 0.044, 0.019).setTranslation(0, 0.028, -0.008), 0.32);
		pad(this.root, C.ball(0.076).setTranslation(0, 0.084, 0), 0.12);
		pad(this.root, C.ball(0.058).setTranslation(0, 0.14, 0), 0.06);
		this.limbs = joints.map((joint, i) => {
			const p = new V().copy(joint).applyQuaternion(orientation).add(start);
			const child = body(p, orientation.clone().multiply(pose.rotations[i]));
			const {x, y, z, radius} = pads[i];
			pad(child, C.ball(radius).setTranslation(x, y, z), i ? 0.021 : 0.112);
			if (!i)
				pad(child, C.ball(0.032).setTranslation(0, 0.045, 0.065), 0.008);
			else {
				const tube = C.capsule(0.045, arm(i) ? 0.027 : 0.036).setRotation(new Q().setFromAxisAngle(new V(1, 0, 0), Math.PI / 2));
				pad(child, tube.setTranslation(x * 0.5, 0, 0.061), 0.037);
			}
			const data = RAPIER.JointData.spherical(joint, zero);
			world.createImpulseJoint(data, this.root, child, false);
			return child;
		});
	}

	// A 58 g paw alone cannot lift the 852 g toy under the room's acceleration
	// cap. Dampen the torso separately so the point damper cannot kick the
	// light limb back and forth. All lifting force still goes through its joint.
	pull (dt: number, body: RAPIER.RigidBody, point: THREE.Vector3, target: THREE.Vector3, velocity: THREE.Vector3): void {
		const force = this.speed.subVectors(target, point).multiplyScalar(240).addScaledVector(velocity, -1.3);
		body.applyImpulseAtPoint(force.clampLength(0, 22).multiplyScalar(dt), point, true);
		this.root.applyImpulse(force.copy(this.root.linvel()).multiplyScalar(-14 * dt), true);
	}

	// Each stitch is a tension-only tether. Draped fabric takes up slack
	// before pulling a hand, and can never push the arm away from the user.
	pullBlanket (dt: number, grip: ClothGrip): void {
		let loaded = false;
		for (let i = 0; i < hands.length; ++i) {
			const arm = this.limbs[i + 1];
			const p = this.lever.copy(hands[i]).applyQuaternion(arm.rotation()).add(arm.translation());
			const dir = this.axis.subVectors(grip.target, p);
			const stretch = dir.length() - grip.span[i] - 0.003;
			if (stretch <= 0)
				continue;
			dir.normalize();
			const velocity = this.speed.copy(arm.angvel()).cross(this.torque.subVectors(p, arm.worldCom())).add(arm.linvel());
			const force = THREE.MathUtils.clamp(156 * stretch - 1.65 * velocity.dot(dir), 0, 12);
			arm.applyImpulseAtPoint(dir.multiplyScalar(force * dt), p, true);
			loaded = true;
		}
		if (loaded)
			this.root.applyImpulse(this.speed.copy(this.root.linvel()).multiplyScalar(-13 * dt), true);
	}

	// Pull through the sewn edge only once the fabric is taut. Use the
	// actual seam point on the head so a lift also turns the neck.
	pullEar (dt: number, {target, seam, span}: EarGrip): void {
		const head = this.limbs[0];
		const p = this.lever.copy(seam).applyQuaternion(head.rotation()).add(head.translation());
		const dir = this.axis.subVectors(target, p);
		const stretch = dir.length() - span - 0.002;
		if (stretch <= 0)
			return;
		dir.normalize();
		const velocity = this.speed.copy(head.angvel()).cross(this.torque.subVectors(p, head.worldCom())).add(head.linvel());
		const force = THREE.MathUtils.clamp(240 * stretch - 2.6 * velocity.dot(dir), 0, 22);
		head.applyImpulseAtPoint(dir.multiplyScalar(force * dt), p, true);
		this.root.applyImpulse(this.speed.copy(this.root.linvel()).multiplyScalar(-14 * dt), true);
	}

	get awake (): boolean {
		return !this.root.isSleeping() || this.limbs.some(b => !b.isSleeping());
	}

	// Bounded position and velocity feedback at each ball joint. Compensate
	// the weight of the stuffing, but soften the servo on a hand being pulled.
	step (dt: number, pose: BearPose, playing: boolean, held?: RAPIER.RigidBody): void {
		if (!playing && !this.awake)
			return;
		const orientation = this.root.rotation(), baseSpeed = this.root.angvel();
		// Compare actual motion over a quiet interval. At rest on its side,
		// gravity compensation leaves non-zero velocities between solver steps.
		const origin = this.root.translation();
		// Permit 3 mm of creep and about 2° of rotation over half a second.
		let still = !playing && !held && this.restPosition.distanceToSquared(origin) < 0.003 ** 2
			&& Math.abs(this.restRotation.dot(this.error.copy(orientation))) > 0.99985;
		for (const [i, b] of this.limbs.entries()) {
			const driven = playing && arm(i), free = b === held;
			const q = b.rotation();
			this.inverse.copy(q);
			if (Math.abs(this.restLimbs[i].dot(this.inverse)) < 0.99955)
				still = false;
			this.error.copy(orientation).multiply(pose.rotations[i]).multiply(this.inverse.invert());
			const {x, y, z, w} = this.error;
			const rate = free ? 9 : driven ? 36 : !i ? 24 : 19;
			const stiffness = 2 * rate * rate * (w < 0 ? -1 : 1);
			this.speed.copy(b.angvel()).sub(baseSpeed);
			this.torque.set(x, y, z).multiplyScalar(stiffness).addScaledVector(this.speed, -1.65 * rate).clampLength(0, driven ? 470 : 230);
			// The long axis needs much less torque than a transverse swing.
			this.axis.set(0, i ? 0 : 1, i ? 1 : 0).applyQuaternion(q);
			this.torque.addScaledVector(this.axis, -(i ? 0.93 : 0.65) * this.axis.dot(this.torque));
			this.torque.multiplyScalar(i ? 0.00051 : 0.00072);
			this.lever.copy(b.worldCom()).sub(b.translation());
			this.torque.addScaledVector(this.speed.set(-this.lever.z, 0, this.lever.x), 9.81 * b.mass());
			this.torque.multiplyScalar(dt);
			b.applyTorqueImpulse(this.torque, playing);
			this.root.applyTorqueImpulse(this.torque.negate(), false);
		}
		if (!still && !playing && !held) {
			this.restPosition.copy(origin);
			this.restRotation.copy(orientation);
			this.limbs.forEach((b, i) => this.restLimbs[i].copy(b.rotation()));
		}
		this.quiet = still ? this.quiet + dt : 0;
		if (this.quiet > 0.5) {
			this.root.sleep();
			this.limbs.forEach(b => b.sleep());
			this.quiet = 0;
		}
	}

	reset (pose: BearPose): void {
		this.quiet = 0;
		const q = new Q().copy(this.root.rotation());
		this.limbs.forEach((b, i) => {
			b.setTranslation(this.lever.copy(joints[i]).applyQuaternion(q).add(this.root.translation()), false);
			b.setRotation(this.error.copy(q).multiply(pose.rotations[i]), false);
			b.setLinvel(zero, false);
			b.setAngvel(zero, false);
			b.sleep();
		});
	}

	dispose (world: RAPIER.World): void {
		for (const b of this.limbs)
			world.removeRigidBody(b);
	}
}
