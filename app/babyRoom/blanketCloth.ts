import * as THREE from "three";
import {hand} from "./bearMotion";


export const cols = 25, rows = 21, width = 0.203, height = 0.145;
const dx = width / (cols - 1), dy = height / (rows - 1), diag = Math.hypot(dx, dy);
const V = THREE.Vector3, step = 1 / 120;
const grid = () => Array.from({length: cols * rows}, () => new V());
const hands = [hand(-1), hand(1)];
const pin = (i: number) => i === 0 || i === cols - 1;

// Rest lengths are measured on the uncut pattern, not the folded mesh. The
// diagonals resist shear; much softer two-hop links let the hem curl over.
const edges: {a: number, b: number, length: number, stiffness: number}[] = [];
for (let i = 0; i < cols * rows; i++) {
	const x = i % cols;
	const link = (offset: number, length: number, stiffness: number) => edges.push({a: i - offset, b: i, length, stiffness});
	if (x)
		link(1, dx, 0.96);
	if (i >= cols) {
		link(cols, dy, 0.96);
		if (x)
			link(cols + 1, diag, 0.38);
		if (x < cols - 1)
			link(cols - 1, diag, 0.38);
	}
	// Long tension-only links propagate load to the seam without making a
	// stack of folded fabric resist compression like a slab of rubber.
	if (x >= 4)
		link(4, 4 * dx, 0.75);
	if (i >= 4 * cols)
		link(4 * cols, 4 * dy, 0.75);
	if (x >= 2)
		link(2, 2 * dx, 0.06);
	if (i >= 2 * cols)
		link(2 * cols, 2 * dy, 0.06);
}

export interface ClothGrip {
	target: THREE.Vector3;
	span: number[];
}

// World-space Verlet particles retain their momentum when the ragdoll turns
// or falls. Only the two stitches are kinematic; no pose spring on the hem.
export class BlanketCloth {
	readonly nodes = grid();
	private readonly previous = grid();
	private readonly anchors = [new V(), new V()];
	private readonly pins = [new V(), new V()];
	private readonly contacts = [
		{part: -1, local: new V(0, 0.092, 0), radius: 0.082},
		{part: 0, local: new V(0, 0.061, 0), radius: 0.081},
		{part: 0, local: new V(0, 0.046, 0.074), radius: 0.04},
		...[3, 4].flatMap(part => [
			// Keep the light sheet above the long pile even where the rigid
			// contact model deliberately compresses it under load.
			{part, local: new V(0, 0.002, 0.12), radius: 0.051},
			{part, local: new V(0, 0.002, 0.06), radius: 0.046},
		]),
	].map(c => ({...c, centre: new V()}));
	private readonly d = new V();
	private readonly hem = new V();
	private readonly bridge = new V();
	private readonly lap = new V();
	private readonly cuff = new V();
	private readonly goal = new V();
	private readonly offset = new V();
	private readonly start = new V();
	private readonly weights = new Float32Array(cols * rows);
	private gripIndex = 0;
	private initialized = false;
	private remainder = 0;
	private quiet = 0;
	grip: ClothGrip | null = null;
	active = true;

	reset (): void {
		this.release();
		this.initialized = false;
		this.remainder = 0;
	}

	hold (uv: THREE.Vector2, point: THREE.Vector3): void {
		// Pick in material coordinates: folds may occupy the same 3D point.
		const x = Math.round(uv.x * (cols - 1)), y = Math.round((1 - uv.y) * (rows - 1));
		this.gripIndex = y * cols + x;
		this.start.copy(point);
		this.offset.subVectors(point, this.nodes[this.gripIndex]);
		this.grip = {target: point.clone(), span: [Math.hypot(uv.x * width, (1 - uv.y) * height),
			Math.hypot((1 - uv.x) * width, (1 - uv.y) * height)]};
		for (let i = 0; i < this.nodes.length; i++) {
			const r2 = ((i % cols - x) * dx) ** 2 + ((Math.floor(i / cols) - y) * dy) ** 2;
			this.weights[i] = Math.exp(-r2 / 0.00021);
		}
		this.quiet = 0;
		this.active = true;
	}

	release (): void {
		this.grip = null;
		this.quiet = 0;
		this.active = true;
	}

	update (dt: number, root: THREE.Object3D, limbs: THREE.Group[]): boolean {
		let moved = !this.initialized;
		let level = 0;
		for (const [i, corner] of hands.entries()) {
			const limb = limbs[i + 1];
			const a = this.anchors[i].copy(corner).applyQuaternion(limb.quaternion).add(limb.position);
			level += a.y * 0.5;
			a.applyQuaternion(root.quaternion).add(root.position);
			moved ||= a.distanceToSquared(this.pins[i]) > 1e-10;
		}
		for (const {local, part, centre} of this.contacts) {
			this.d.copy(local);
			if (part >= 0)
				this.d.applyQuaternion(limbs[part].quaternion).add(limbs[part].position);
			this.d.applyQuaternion(root.quaternion).add(root.position);
			moved ||= this.d.distanceToSquared(centre) > 1e-10;
			centre.copy(this.d);
		}
		if (!moved && !this.active)
			return false;
		if (moved || this.grip)
			this.quiet = 0;
		const rise = THREE.MathUtils.smoothstep(level, 0.125, 0.265);
		// A stiffer satin binding bows around the muzzle. When lowered, the
		// cuffs gather a fold over the feet, leaving the bottom edge free.
		this.hem.set(0, 0.014 + 0.012 * rise, 0.058 * rise - 0.014).applyQuaternion(root.quaternion);
		this.lap.set(0, 0.012, -0.012).applyQuaternion(root.quaternion);
		this.cuff.set(0, -0.004, 0.011).applyQuaternion(root.quaternion);
		this.bridge.copy(this.contacts[3].centre).lerp(this.contacts[5].centre, 0.5);
		if (!this.initialized) {
			this.seed(root.quaternion, level > 0.2);
			this.initialized = true;
		}
		this.remainder += Math.min(dt, 1 / 15);
		// Interpolate the seams through catch-up steps instead of snapping the
		// entire frame's movement into one 8 ms impulse.
		for (let n = Math.floor(this.remainder / step); n > 0; n--) {
			this.pins[0].lerp(this.anchors[0], 1 / n);
			this.pins[1].lerp(this.anchors[1], 1 / n);
			this.integrate(1 - rise);
			this.remainder -= step;
			if (!moved && !this.grip)
				this.quiet++;
		}
		// Stop subpixel contact chatter; camera-only renders skip mesh uploads.
		this.active = this.quiet < 144;
		return true;
	}

	private seed (rotation: THREE.Quaternion, raised: boolean): void {
		this.pins.forEach((p, i) => p.copy(this.anchors[i]));
		for (let i = 0; i < this.nodes.length; i++) {
			const u = (i % cols) / (cols - 1), v = Math.floor(i / cols) / (rows - 1);
			const arch = Math.sin(Math.PI * u), wave = Math.sin(15 * v + 1.2 * Math.sin(8 * u));
			this.d.set((u - 0.5) * 0.02 * v, raised ? 0.009 * arch - height * v : 0.011 * (arch + wave) - 0.019 * v,
				raised ? 0.047 * arch + 0.03 * v : 0.048 * v - 0.01 * arch);
			const p = this.nodes[i].copy(this.pins[0]).lerp(this.pins[1], u);
			if (!pin(i))
				p.add(this.d.applyQuaternion(rotation));
			this.previous[i].copy(p);
		}
	}

	private integrate (down: number): void {
		const d = this.d, p = this.nodes;
		for (let i = 0; i < p.length; ++i) {
			const prev = this.previous[i];
			d.subVectors(p[i], prev).multiplyScalar(0.94).clampLength(0, 0.025);
			d.y -= 9.81 * step * step;
			prev.copy(p[i]);
			p[i].add(d);
		}
		const pull = this.grip ? THREE.MathUtils.smoothstep(this.grip.target.distanceTo(this.start), 0, 0.042) : 0;
		const bridgeLap = !this.grip && down && this.contacts[3].centre.distanceToSquared(this.contacts[5].centre) < 0.023;
		if (down && pull < 1) {
			for (let x = 0; x < cols; ++x) {
				const u = x / (cols - 1);
				d.copy(this.pins[0]).lerp(this.pins[1], u).add(this.lap);
				p[cols * 14 + x].lerp(d, 0.17 * down * (1 - pull));
				// Short ends tuck under the paws rather than sliding over the switch.
				d.sub(this.lap).add(this.cuff);
				p[cols * 18 + x].lerp(d, 0.12 * down * (1 - pull) * (2 * u - 1) ** 2);
			}
		}
		p[0].copy(this.pins[0]);
		p[cols - 1].copy(this.pins[1]);
		if (this.grip) {
			// Project a distant pointer back into the reach of both stitched
			// corners. The excess is carried by the two Rapier arms, not a spike.
			this.goal.subVectors(this.grip.target, this.offset);
			for (let k = 0; k < 4; k++) {
				const i = k % 2, anchor = this.pins[i];
				d.subVectors(this.goal, anchor).clampLength(0, this.grip.span[i]);
				this.goal.copy(anchor).add(d);
			}
		}
		const passes = this.grip ? 8 : 4;
		for (let pass = 0; pass < passes; pass++) {
			if (this.grip) {
				d.subVectors(this.goal, p[this.gripIndex]).multiplyScalar(0.62).clampLength(0, 0.0035);
				for (let i = 0; i < p.length; ++i) {
					if (!pin(i) && this.weights[i] > 0.005)
						p[i].addScaledVector(d, this.weights[i]);
				}
			}
			for (let j = 0; j < edges.length; ++j) {
				const {a, b, length, stiffness} = edges[pass % 2 ? edges.length - j - 1 : j];
				const size = d.subVectors(p[b], p[a]).length();
				if (size < 1e-8 || (b - a === 4 || b - a === 4 * cols) && size <= length)
					continue;
				d.multiplyScalar((1 - length / size) * stiffness * (pin(a) || pin(b) ? 1 : 0.5));
				if (!pin(a))
					p[a].add(d);
				if (!pin(b))
					p[b].sub(d);
			}
			if (pass % 2) {
				for (let i = 0; i < p.length; ++i) {
					if (pin(i))
						continue;
					for (const {centre, radius} of this.contacts) {
						const r2 = d.subVectors(p[i], centre).lengthSq();
						if (r2 < radius * radius && r2 > 1e-12)
							p[i].addScaledVector(d, radius / Math.sqrt(r2) - 1);
					}
					// The broad folded hem bridges the narrow space between the feet.
					if (bridgeLap) {
						const r2 = d.subVectors(p[i], this.bridge).lengthSq();
						if (r2 < 0.046 ** 2 && r2 > 1e-12)
							p[i].addScaledVector(d, 0.046 / Math.sqrt(r2) - 1);
					}
					p[i].y = Math.max(0.001, p[i].y);
				}
			}
			for (let x = 1; x < cols - 1; ++x) {
				const u = x / (cols - 1);
				d.copy(this.pins[0]).lerp(this.pins[1], u).addScaledVector(this.hem, Math.sin(u * Math.PI));
				p[x].lerp(d, 0.22 - 0.19 * pull);
			}
			// Propagate the binding load down each warp thread so that a long
			// hanging sheet cannot concentrate all its stretch in the first row.
			if (pass % 2 === 0) {
				for (let i = cols; i < p.length; ++i) {
					const size = d.subVectors(p[i], p[i - cols]).length();
					if (size > 1.08 * dy)
						p[i].addScaledVector(d, 1.08 * dy / size - 1);
				}
			}
		}
	}
}
