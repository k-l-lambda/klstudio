import * as THREE from "three";
import type {RigidBody, World} from "@dimforge/rapier3d-compat";
import {isDeskTop, STEP} from "./roomBodies";
import {DRIVE, CASTER} from "./drumWheels";
import type {DriveState} from "./roomState";

// Duration (s), forward speed (m/s), turn rate (rad/s). These are motor
// targets, never imposed velocities. Positive yaw turns local +z toward +x.
const dance = [
	[1.65, 0.38, 0], [0.95, -0.26, 0], [0.9, 0.04, 1.9],
	[1.5, 0.35, -0.8], [0.85, -0.24, 0], [1.1, 0, -2.1],
	[1.7, 0.36, 0.75], [0.9, -0.23, 0], [1.25, 0, 2.2],
];

const approach = (v: number, goal: number, rate: number) =>
	v + THREE.MathUtils.clamp(goal - v, -rate * STEP, rate * STEP);

export class DrumDrive {
	private contactsPending = false;
	private phase = 0;
	private elapsed = 0;
	private avoid = 0;
	private escape = -1;
	private turn = 1;
	private speed = 0;
	private yaw = 0;
	private forward = new THREE.Vector3();
	private right = new THREE.Vector3();
	private velocity = new THREE.Vector3();
	private tangent = new THREE.Vector3();
	private across = new THREE.Vector3();
	private impulse = new THREE.Vector3();
	readonly spin = [0, 0, 0];
	steering = 0;

	private readonly world: World;
	private readonly body: RigidBody;

	constructor (world: World, body: RigidBody) {
		this.world = world;
		this.body = body;
	}

	snapshot (): DriveState {
		const {phase, elapsed, avoid, escape, turn, speed, yaw, spin, steering} = this;
		return {phase, elapsed, avoid, escape, turn, speed, yaw,
			spin: spin.map(x => x % (2 * Math.PI)), steering: steering % (2 * Math.PI)};
	}

	restore (saved: DriveState): void {
		if (!dance[saved.phase])
			return;
		this.phase = saved.phase;
		this.elapsed = saved.elapsed;
		this.avoid = saved.avoid;
		this.escape = saved.escape;
		this.turn = saved.turn;
		this.speed = saved.speed;
		this.yaw = saved.yaw;
		this.steering = saved.steering;
		this.spin.splice(0, 3, ...saved.spin);
	}

	reset (): void {
		// After a reset or placement, old manifolds can be metres away.
		this.contactsPending = true;
		this.phase = this.elapsed = this.avoid = this.speed = this.yaw = 0;
		this.steering = 0;
		this.spin.fill(0);
	}

	private readonly contacts = [0, 1, 2].map(() => ({
		normal: new THREE.Vector3(), point: new THREE.Vector3(), support: null as RigidBody | null,
	}));
	private readonly surfaceVelocity = new THREE.Vector3();

	// Use a loaded tyre contact, not the height of the wheel above the room
	// floor. Either side of a folded leaf can be the supporting surface.
	private grounded (index: number): boolean {
		const wheel = this.body.collider(index), contact = this.contacts[index];
		let load = 0;
		this.world.contactPairsWith(wheel, other => {
			const support = other.parent();
			if (support && support.userData !== "play-mat") {
				if (!isDeskTop(other))
					return;
				const q = support.rotation();
				if (1 - 2 * (q.x ** 2 + q.z ** 2) < 0.85)
					return;
			}
			this.world.contactPair(wheel, other, (m, flipped) => {
				const sign = flipped ? 1 : -1, n = m.normal();
				if (n.y * sign < 0.85 || !m.numContacts() || !m.numSolverContacts() || m.contactImpulse(0) <= load)
					return;
				load = m.contactImpulse(0);
				contact.normal.copy(n).multiplyScalar(sign);
				contact.point.copy(m.solverContactPoint(0));
				contact.support = support;
			});
		});
		return load > 0;
	}

	private checkBumper (): void {
		for (let i = 0; i < this.body.numColliders() && !this.avoid; i++) {
			const hull = this.body.collider(i);
			this.world.contactPairsWith(hull, other => {
				this.world.contactPair(hull, other, (m, flipped) => {
					const n = m.normal();
					if (Math.abs(n.y) > 0.7 || !m.numSolverContacts() || m.solverContactDist(0) > 0.001)
						return;
					const sign = flipped ? -1 : 1;
					// A rear impact during the reverse step needs a forward escape.
					this.escape = this.forward.dot(n) * sign < -0.2 ? 1 : -1;
					this.turn = this.right.dot(n) * sign > 0 ? -1 : 1;
					// The impact already stopped us; don't keep driving into the obstacle
					// while the previous forward command ramps down.
					this.speed = 0;
					this.avoid = 2;
				});
			});
		}
	}

	private choreograph (): void {
		if (!this.avoid)
			this.checkBumper();
		const [duration, speed, yaw] = dance[this.phase];
		let target = speed, turnRate = yaw;
		if (this.avoid) {
			target = this.avoid > 1.08 ? this.escape * 0.29 : 0;
			turnRate = this.avoid > 1.08 ? 0 : this.turn * 2.25;
			this.avoid = Math.max(0, this.avoid - STEP);
			this.phase = this.elapsed = 0;
		}
		else if ((this.elapsed += STEP) >= duration) {
			this.elapsed = 0;
			this.phase = (this.phase + 1) % dance.length;
		}
		this.speed = approach(this.speed, target, 1.35);
		this.yaw = approach(this.yaw, turnRate, 7);
	}

	step (powered: boolean, held: boolean): void {
		if (this.contactsPending) {
			this.contactsPending = false;
			return;
		}
		if (this.body.isSleeping())
			return;
		const rotation = this.body.rotation();
		const supported = [this.grounded(0), this.grounded(1), this.grounded(2)];
		const upright = 1 - 2 * (rotation.x ** 2 + rotation.z ** 2) > 0.7;
		const driving = powered && !held && upright && (supported[0] || supported[1]);
		this.forward.set(0, 0, 1).applyQuaternion(rotation).setY(0).normalize();
		this.right.set(this.forward.z, 0, -this.forward.x);
		if (driving)
			this.choreograph();
		else {
			this.speed = this.yaw = 0;
			if (!powered || held)
				this.avoid = this.phase = this.elapsed = 0;
		}

		// Differential drive: evaluate actual contact velocity (v + ω × r)
		// separately at each tyre. Traction, braking and lateral grip share a
		// bounded force budget; impulses at the floor produce the yaw torque.
		const centre = this.body.worldCom(), v = this.body.linvel(), omega = this.body.angvel();
		for (let i = 0; i < 3; i++) {
			if (!supported[i])
				continue;
			const {normal, point, support} = this.contacts[i];
			this.velocity.copy(omega).cross(this.impulse.subVectors(point, centre)).add(v);
			if (support) {
				this.surfaceVelocity.copy(support.angvel()).cross(this.impulse.subVectors(point, support.worldCom())).add(support.linvel());
				this.velocity.sub(this.surfaceVelocity);
			}
			if (this.velocity.dot(normal) > 0.05)
				continue;
			this.tangent.copy(this.forward).projectOnPlane(normal).normalize();
			this.across.crossVectors(normal, this.tangent);
			const along = this.tangent.dot(this.velocity), lateral = this.across.dot(this.velocity);
			if (i === 2) {
				if (Math.hypot(along, lateral) > 0.015) {
					const delta = Math.atan2(lateral, along) - this.steering;
					this.steering += THREE.MathUtils.clamp(Math.atan2(Math.sin(delta), Math.cos(delta)), -10 * STEP, 10 * STEP);
				}
				this.spin[i] += (along * Math.cos(this.steering) + lateral * Math.sin(this.steering)) * STEP / CASTER.radius;
				continue;
			}
			this.spin[i] += along * STEP / DRIVE.radius;
			if (!driving)
				continue;
			const desired = this.speed + (i === 0 ? 1 : -1) * DRIVE.halfTrack * this.yaw;
			this.impulse.copy(this.tangent).multiplyScalar(13 * (desired - along)).addScaledVector(this.across, -19 * lateral)
				.clampLength(0, 2.5).multiplyScalar(this.body.mass() * STEP / 2);
			this.body.applyImpulseAtPoint(this.impulse, point, true);
			support?.applyImpulseAtPoint(this.impulse.negate(), point, true);
		}
	}
}
