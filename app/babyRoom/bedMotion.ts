import * as THREE from "three";
import {BED} from "./bedDimensions";


export const HINGE = {y: BED.deck, z: BED.z + 0.018};
export const TRAIL = 0.014;
export const CASTERS = [-1, 1].flatMap(side => [-1, 1].map(end => ({
	x: side * BED.x, z: end * BED.z, yaw: side * 0.75 + end * 0.28,
})));

export interface BedState {
	open: boolean;
	yaw: number[];
}

// The pin exits along +Z. Turn the forked keeper first and reverse that
// sequence on closing. A single travel coordinate allows mid-swing reversal.
export class BedMotion {
	private travel = 0;
	open = false;
	readonly wheels = CASTERS.map(({yaw}) => ({yaw, spin: 0}));

	get angle (): number {
		return Math.PI * THREE.MathUtils.smoothstep(this.travel, 0.18, 1);
	}

	get latch (): number {
		return Math.PI / 2 * (1 - THREE.MathUtils.smoothstep(this.travel, 0, 0.18));
	}

	get moving (): boolean {
		return this.travel !== Number(this.open);
	}

	advance (dt: number): void {
		this.travel = THREE.MathUtils.clamp(this.travel + (this.open ? dt : -dt) / 1.32, 0, 1);
	}

	pose (open: boolean): void {
		this.open = open;
		this.travel = Number(open);
	}

	// The axle trails its swivel pin. In steady motion the trail points
	// away from the local travel direction, not along the trolley heading.
	// Use distance, not time alone, to turn; a stationary fork keeps its yaw.
	roll (index: number, vx: number, vz: number, yawRate: number, dt: number): void {
		const speed = Math.hypot(vx, vz);
		if (speed < 0.003)
			return;
		const wheel = this.wheels[index];
		const diff = Math.atan2(-vx, -vz) - wheel.yaw;
		const error = Math.atan2(Math.sin(diff), Math.cos(diff));
		// With no lateral slip, d(error)/dt = -speed * sin(error) / trail.
		// Integrate the half-angle exactly, except at a dead-centre reversal
		// where a tiny bias lets the fork choose a side instead of sticking.
		const half = THREE.MathUtils.clamp(error, -Math.PI + 0.025, Math.PI - 0.025) / 2;
		const turn = error - 2 * Math.atan(Math.tan(half) * Math.exp(-speed * dt / TRAIL)) - yawRate * dt;
		wheel.yaw = (wheel.yaw + THREE.MathUtils.clamp(turn, -16 * dt, 16 * dt)) % (2 * Math.PI);
		const along = vx * Math.sin(wheel.yaw) + vz * Math.cos(wheel.yaw);
		wheel.spin = (wheel.spin + along * dt / BED.wheel) % (2 * Math.PI);
	}

	snapshot (): BedState {
		return {open: this.open, yaw: this.wheels.map(w => w.yaw)};
	}

	restore (state?: BedState): void {
		this.pose(state?.open ?? false);
		this.wheels.forEach((w, i) => {
			w.yaw = state?.yaw[i] ?? CASTERS[i].yaw;
			w.spin = 0;
		});
	}
}
