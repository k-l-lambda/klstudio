import * as THREE from "three";


const gravity = 9.81;
const limit = THREE.MathUtils.degToRad(14);

// Angular equation about the upper bearing, with torque divided by inertia.
// The motor assists the actual direction of travel, not a timed pose. Its
// torque saturates while the damping torque continues to grow with speed.
export class SeatPendulum {
	angle = 0;
	speed = 0;
	powered = false;
	held = false;
	private kick = 0;
	private free = false;

	get active (): boolean {
		return !this.held && (this.powered || this.free);
	}

	pose (angle: number): void {
		this.angle = angle;
		this.speed = this.kick = 0;
		this.powered = this.held = this.free = false;
	}

	power (on: boolean): void {
		this.powered = on;
		this.free = true;
		// A short starting push breaks symmetry at rest. Never reset the speed
		// when switching the motor on or off in the middle of a swing.
		this.kick = on && Math.abs(this.angle) + Math.abs(this.speed) < 0.001 ? 0.12 : 0;
	}

	drag (angle: number, elapsed: number): void {
		const next = THREE.MathUtils.clamp(angle, -limit, limit);
		this.speed = THREE.MathUtils.clamp((next - this.angle) / Math.max(0.008, elapsed), -0.85, 0.85);
		this.angle = next;
	}

	release (): void {
		this.held = false;
		this.power(this.powered);
	}

	step (dt: number): void {
		if (!this.active)
			return;
		const drive = this.kick > 0 ? 0.5 : this.powered ? 0.67 * Math.tanh(this.speed / 0.065) : 0;
		this.kick = Math.max(0, this.kick - dt);
		const damping = this.powered ? 1.1 : 1.7;
		this.speed += (drive - gravity / 0.49 * Math.sin(this.angle) - damping * this.speed) * dt;
		this.angle += this.speed * dt;
		if (Math.abs(this.angle) > limit) {
			this.angle = Math.sign(this.angle) * limit;
			this.speed = 0;
		}
		if (!this.powered && Math.abs(this.angle) + Math.abs(this.speed) < 0.001) {
			this.angle = this.speed = 0;
			this.free = false;
		}
	}
}

const down = new THREE.Vector3(0, -1, 0);

// Spherical pendulum in the stationary stand frame (metres). Integrate the
// bob in free space, then project onto its strap's sphere. Movement of the
// anchor therefore imparts momentum without prescribing either swing angle.
export class HangingToy {
	readonly direction = down.clone();
	readonly anchor = new THREE.Vector3();
	private readonly bob = new THREE.Vector3();
	private readonly previous = new THREE.Vector3();
	private readonly delta = new THREE.Vector3();
	readonly length: number;
	private readonly drag: number;
	held = false;

	constructor (length: number, drag: number) {
		this.length = length;
		this.drag = drag;
		this.reset();
	}

	reset (): void {
		this.direction.copy(down);
		this.bob.copy(this.anchor).addScaledVector(down, this.length);
		this.previous.copy(this.bob);
		this.held = false;
	}

	private constrain (): void {
		this.direction.subVectors(this.bob, this.anchor);
		// The fabric loops cannot fold up through the arch.
		this.direction.y = Math.min(-0.025, this.direction.y);
		this.direction.normalize();
		this.bob.copy(this.anchor).addScaledVector(this.direction, this.length);
	}

	snapshot () {
		return {direction: this.direction.toArray(), displacement: this.bob.clone().sub(this.previous).toArray()};
	}

	restore (direction: number[], displacement: number[]): void {
		this.direction.fromArray(direction).normalize();
		this.bob.copy(this.anchor).addScaledVector(this.direction, this.length);
		this.previous.copy(this.bob).sub(this.delta.fromArray(displacement));
	}

	pull (towards: THREE.Vector3): void {
		this.bob.copy(towards);
		this.constrain();
		this.previous.copy(this.bob);
	}

	step (dt: number): boolean {
		if (this.held)
			return false;
		this.delta.subVectors(this.bob, this.previous).multiplyScalar(Math.exp(-this.drag * dt));
		this.previous.copy(this.bob);
		this.bob.add(this.delta);
		this.bob.y -= gravity * dt * dt;
		this.constrain();
		if (this.bob.distanceToSquared(this.previous) < 1e-11 && this.direction.distanceToSquared(down) < 1e-6) {
			this.reset();
			return false;
		}
		return true;
	}
}
