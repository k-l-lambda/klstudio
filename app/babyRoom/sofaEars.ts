import * as THREE from "three";
import type {RigidBody} from "@dimforge/rapier3d-compat";


// Metres in the unmirrored ear's frame. The first row follows the crown
// seam. The other five rows drive both faces of the padded leather flap.
const cols = 11, rows = 6, du = 0.015, dv = 0.012;
const cos = 1 / Math.hypot(1, 0.48), sin = 0.48 * cos;
const seam = (u: number) => 0.002 - 0.03 * u - 2 * u * u;
const midplane = (u: number, v: number) => -0.181 - 0.08 * u - 3 * v * v + u * u;
const pattern = Array.from({length: cols * rows}, (_, i) => {
	const u = (i % cols - 5) * du, v = Math.floor(i / cols) * dv + seam(u);
	return new THREE.Vector3(0.126 + cos * u + sin * v, 0.46 - sin * u + cos * v, midplane(u, v));
});
const links: {a: number, b: number, length: number}[] = [];
for (let i = cols; i < pattern.length; ++i) {
	const neighbors = [i - cols];
	if (i % cols > 0)
		neighbors.push(i - 1, i - cols - 1);
	if (i % cols < cols - 1)
		neighbors.push(i - cols + 1);
	for (const j of neighbors)
		links.push({a: j, b: i, length: pattern[j].distanceTo(pattern[i])});
}

// Pre-bind the dense front, lining and rolled rim to the same grid. Offset
// from the midsurface along the evolving normal so the padding keeps its loft.
const binding = (position: THREE.BufferAttribute) => {
	const out: {vertex: number, end: number, depth: number}[] = [];
	const nodes: number[] = [], coefficients: number[] = [];
	const basis = (u: number) => [(1 - u) ** 3 / 6, (4 - 6 * u * u + 3 * u ** 3) / 6,
		(1 + 3 * u + 3 * u * u - 3 * u ** 3) / 6, u ** 3 / 6];
	for (let vertex = 0; vertex < position.count; ++vertex) {
		const dx = position.getX(vertex) - 0.126, dy = position.getY(vertex) - 0.46;
		const u = cos * dx - sin * dy, v = sin * dx + cos * dy;
		const s = THREE.MathUtils.clamp(u / du + 5, 0, cols - 1), t = THREE.MathUtils.clamp((v - seam(u)) / dv, 0, rows - 1);
		if (t === 0)
			continue;
		const i = Math.min(Math.floor(s), cols - 2), j = Math.min(Math.floor(t), rows - 2);
		const depth = position.getZ(vertex) - midplane(u, v);
		// A cubic B-spline avoids visible creases between grid cells. Reflect
		// displacements with the opposite sign below the seam for an exact pin.
		const uWeights = basis(s - i), vWeights = basis(t - j);
		for (let x = 0; x < 4; ++x) {
			for (let y = 0; y < 4; ++y) {
				const col = THREE.MathUtils.clamp(i + x - 1, 0, cols - 1), row = Math.min(j + y - 1, rows - 1);
				nodes.push(Math.abs(row) * cols + col);
				coefficients.push(uWeights[x] * vWeights[y] * (row < 0 ? -1 : 1));
			}
		}
		out.push({vertex, end: nodes.length, depth});
	}
	return {out, nodes: new Uint8Array(nodes), coefficients: new Float32Array(coefficients)};
};

const normalAt = (points: THREE.Vector3[], i: number, out: THREE.Vector3, tmp: THREE.Vector3) => {
	const left = i % cols ? i - 1 : i, right = (i + 1) % cols ? i + 1 : i;
	const bottom = i - cols, top = i + cols < points.length ? i + cols : i;
	return out.subVectors(points[right], points[left]).cross(tmp.subVectors(points[top], points[bottom])).normalize();
};

export class EarCloth {
	readonly mesh: THREE.Mesh;
	private readonly original: THREE.BufferAttribute;
	private readonly originalNormals: THREE.BufferAttribute;
	private readonly rotations = pattern.map(() => new THREE.Quaternion());
	private readonly weights: ReturnType<typeof binding>;
	private readonly points = pattern.map(p => p.clone());
	private readonly previous = pattern.map(p => p.clone());
	private readonly delta = pattern.map(() => new THREE.Vector3());
	private readonly normal = new THREE.Vector3();
	private readonly rotation = new THREE.Quaternion();
	private readonly force = new THREE.Vector3();
	private readonly temp = new THREE.Vector3();
	private readonly lastVelocity = new THREE.Vector3();
	private readonly inverse = new THREE.Quaternion();
	private readonly grab = new THREE.Vector3();
	private readonly view = new THREE.Vector3();
	private readonly offset = new THREE.Vector3();
	private span = 0;
	private tilt = 0;
	private load = 0;
	private tautTime = 0;
	private grip = -1;
	private dirty = false;
	active = true;

	constructor (mesh: THREE.Mesh) {
		this.mesh = mesh;
		this.original = mesh.geometry.attributes.position.clone();
		this.originalNormals = mesh.geometry.attributes.normal.clone();
		this.weights = binding(this.original);
	}

	reset (): void {
		this.release();
		this.lastVelocity.set(0, 0, 0);
		for (let i = cols; i < pattern.length; ++i) {
			this.points[i].copy(pattern[i]);
			this.previous[i].copy(pattern[i]);
		}
		this.active = this.dirty = true;
		this.render();
	}

	hold (local: THREE.Vector3): void {
		this.offset.copy(local);
		this.offset.x *= this.mesh.scale.x;
		let best = Infinity;
		for (let i = cols; i < pattern.length; ++i) {
			const d = this.points[i].distanceToSquared(this.offset);
			if (d < best) {
				best = d;
				this.grip = i;
			}
		}
		this.offset.sub(this.points[this.grip]);
		// A tip has more room to fold than a point near the sewn edge.
		const rest = pattern[this.grip], root = pattern[this.grip % cols];
		this.span = rest.distanceTo(root);
		this.tilt = Math.asin((rest.z - root.z) / this.span);
		this.load = this.tautTime = 0;
		this.active = true;
	}

	// Return the displaced contact in sofa coordinates. The rigid grab
	// spring should pull only across the gap the flap hasn't taken up.
	gripPoint (out: THREE.Vector3): void {
		out.copy(this.points[this.grip]).add(this.offset);
		out.x *= this.mesh.scale.x;
	}

	get tension (): number {
		return this.load;
	}

	release (): void {
		this.grip = -1;
		this.load = this.tautTime = 0;
	}

	// Subtract the acceleration of the sewn edge, including the contribution
	// of sofa rotation. The stiff seam carries most of the in-plane load.
	step (dt: number, body: RigidBody, target?: THREE.Vector3, view?: THREE.Vector3): void {
		if (!this.active && body.isSleeping())
			return;
		const sign = this.mesh.scale.x, rotation = body.rotation(), origin = body.translation();
		const lever = this.temp.set(0.126 * sign, 0.46, -0.181).applyQuaternion(rotation).add(origin).sub(body.worldCom());
		const velocity = this.force.copy(body.angvel()).cross(lever).add(body.linvel());
		this.temp.subVectors(this.lastVelocity, velocity).multiplyScalar(1 / dt);
		this.lastVelocity.copy(velocity);
		this.temp.y -= 9.81;
		this.inverse.copy(rotation).invert();
		this.force.copy(this.temp).applyQuaternion(this.inverse);
		this.force.x *= sign * 0.12;
		this.force.y *= 0.12;
		// Two 240 Hz cloth steps per 120 Hz rigid step keep the short, stiff
		// links stable without increasing Rapier's global iteration count.
		const h = dt / 2;
		this.force.clampLength(0, 24).multiplyScalar(h * h);
		if (target && this.grip >= 0) {
			this.view.set(0, 0, 0);
			if (view) {
				this.view.copy(view).applyQuaternion(this.inverse);
				this.view.x *= sign;
			}
			const rest = pattern[this.grip];
			this.grab.subVectors(target, origin).applyQuaternion(this.inverse);
			this.grab.x *= sign;
			this.grab.sub(this.offset).sub(rest);
			this.aim(dt);
		}
		this.integrate(h);
		this.integrate(h);
	}

	private bendOffset (angle: number): THREE.Vector3 {
		const along = this.span * (Math.cos(this.tilt + angle) - Math.cos(this.tilt));
		return this.temp.set(sin * along, cos * along, this.span * (Math.sin(this.tilt + angle) - Math.sin(this.tilt)));
	}

	// Find the closest reachable bend in the screen plane. The point can
	// travel in depth, but not stretch radially away from the sewn edge.
	private aim (dt: number): void {
		const rest = pattern[this.grip], distance = this.grab.length();
		let best = Infinity, turn = 0;
		// Search both ways around the seam, then refine to avoid visible steps.
		for (const step of [0.14, 0.02, 0.003]) {
			const centre = turn;
			for (let i = -6; i <= 6; i++) {
				const angle = THREE.MathUtils.clamp(centre + i * step, -0.84, 0.84);
				const d = this.bendOffset(angle).sub(this.grab);
				const error = d.lengthSq() - 0.98 * d.dot(this.view) ** 2;
				if (error < best) {
					best = error;
					turn = angle;
				}
			}
		}
		this.grab.copy(this.bendOffset(turn)).add(rest);
		// A quick flick must bend the ear first. Close to the seam the pinned
		// neighbours can stop it short of the ideal arc. In that case allow
		// transfer after 100 ms of sustained overtravel, never on a light tug.
		const demand = THREE.MathUtils.smoothstep(distance / this.span, 0.48, 0.69);
		this.tautTime = demand > 0 ? this.tautTime + dt : 0;
		const bent = this.points[this.grip].distanceTo(rest);
		const ready = bent + 0.001 >= 0.72 * this.grab.distanceTo(rest);
		if (this.load > 0 || ready || this.tautTime >= 0.1)
			this.load = THREE.MathUtils.clamp(demand, this.load - dt * 10, this.load + dt * 16);
	}

	private integrate (dt: number): void {
		const p = this.points, decay = Math.exp(-13 * dt);
		const held = this.grip >= 0;
		const recovery = (held ? 210 : 780) * dt * dt;
		if (held) {
			this.temp.subVectors(this.grab, p[this.grip]);
			this.temp.multiplyScalar(0.21).addScaledVector(this.previous[this.grip], 0.36)
				.addScaledVector(p[this.grip], -0.36).clampLength(0, 0.00055);
		}
		for (let i = cols; i < p.length; ++i) {
			const d = this.delta[i].subVectors(p[i], this.previous[i]).multiplyScalar(decay).add(this.force);
			// Restore the open silhouette, not a stretched pointer target.
			d.addScaledVector(pattern[i], recovery).addScaledVector(p[i], -recovery);
			if (held)
				d.addScaledVector(this.temp, Math.exp(-pattern[i].distanceToSquared(pattern[this.grip]) / 0.00046));
		}
		for (let i = cols; i < p.length; ++i) {
			if (i + cols < p.length)
				this.bend(i, cols);
			if (i % cols && (i + 1) % cols)
				this.bend(i, 1);
		}
		for (let i = cols; i < p.length; ++i) {
			this.previous[i].copy(p[i]);
			p[i].add(this.delta[i]);
		}
		// Project lengths and shear after the soft forces. Row zero has no
		// inverse mass. Alternate sweep order to avoid bias towards one edge.
		// Spend extra sweeps only when pulled or accelerated beyond 1 g.
		let passes = held || this.force.lengthSq() > (10 * dt * dt) ** 2 ? 64 : 18;
		for (let pass = 0; pass < passes; ++pass) {
			for (let j = 0; j < links.length; ++j) {
				const {a, b, length} = links[pass % 2 ? links.length - j - 1 : j];
				const edge = this.temp.subVectors(p[b], p[a]);
				const size = edge.length();
				// Only spend more iterations when a hard tug still stretches a link.
				if (pass === passes - 1 && passes < 256 && size > length * 1.015)
					passes += 48;
				const scale = (1 - length / Math.max(size, 1e-9)) * (a < cols ? 1 : 0.5);
				p[b].addScaledVector(edge, -scale);
				if (a >= cols)
					p[a].addScaledVector(edge, scale);
			}
		}
		let motion = 0;
		for (let i = cols; i < p.length; ++i)
			motion = Math.max(motion, p[i].distanceToSquared(this.previous[i]));
		this.active = this.grip >= 0 || motion > 1e-12;
		this.dirty ||= motion > 1e-16;
	}

	// Penalize changes of curvature and damp its rate, rather than stiffening
	// the cloth by trying to move its endpoints farther apart.
	private bend (i: number, stride: number): void {
		const a = i - stride, b = i + stride, p = this.points, prev = this.previous;
		const c = this.temp.subVectors(pattern[i], p[i]).multiplyScalar(2)
			.add(p[a]).sub(pattern[a]).add(p[b]).sub(pattern[b]);
		const rate = this.normal.subVectors(p[a], prev[a]).add(p[b]).sub(prev[b]).addScaledVector(p[i], -2).addScaledVector(prev[i], 2);
		c.addScaledVector(rate, 0.6).multiplyScalar(0.045);
		if (a >= cols)
			this.delta[a].sub(c);
		this.delta[b].sub(c);
		this.delta[i].addScaledVector(c, 2);
	}

	// Re-skin only once per displayed frame, even during solver catch-up.
	render (): void {
		if (!this.dirty)
			return;
		this.dirty = false;
		const geo = this.mesh.geometry, position = geo.attributes.position;
		for (let i = cols; i < pattern.length; ++i) {
			this.delta[i].subVectors(this.points[i], pattern[i]);
			normalAt(this.points, i, this.normal, this.temp);
			normalAt(pattern, i, this.force, this.temp);
			this.rotations[i].setFromUnitVectors(this.force, this.normal);
		}
		const {out, nodes, coefficients} = this.weights;
		let k = 0;
		for (const {vertex, end, depth} of out) {
			const v = this.temp.fromBufferAttribute(this.original, vertex);
			let x = 0, y = 0, z = 0, w = 1;
			for (; k < end; ++k) {
				const i = nodes[k], weight = coefficients[k];
				v.addScaledVector(this.delta[i], weight);
				const q = this.rotations[i];
				x += weight * q.x;
				y += weight * q.y;
				z += weight * q.z;
				w += weight * (q.w - 1);
			}
			this.rotation.set(x, y, z, w).normalize();
			v.z -= depth;
			v.add(this.normal.set(0, 0, depth).applyQuaternion(this.rotation));
			position.setXYZ(vertex, v.x, v.y, v.z);
			v.fromBufferAttribute(this.originalNormals, vertex).applyQuaternion(this.rotation);
			geo.attributes.normal.setXYZ(vertex, v.x, v.y, v.z);
		}
		position.needsUpdate = true;
		geo.attributes.normal.needsUpdate = true;
		geo.computeBoundingSphere();
	}
}
