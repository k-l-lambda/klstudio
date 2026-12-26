import * as THREE from "three";


const V = THREE.Vector3;
const across = 9, rows = 7, du = 0.008, dv = 0.0065, step = 1 / 120;
const settlingTime = 0.85;
const unfold = 1 - Math.exp(-9 * step);
const links: {a: number, b: number, length: number}[] = [];
for (let i = across; i < across * rows; i++) {
	links.push({a: i - across, b: i, length: dv});
	if (i % across) {
		links.push({a: i - 1, b: i, length: du});
		links.push({a: i - across - 1, b: i, length: Math.hypot(du, dv)});
	}
	if (i % across < across - 1)
		links.push({a: i - across + 1, b: i, length: Math.hypot(du, dv)});
}

export interface EarGrip {
	target: THREE.Vector3;
	seam: THREE.Vector3;
	span: number;
}

// An inextensible flap in head coordinates. Its fabric holds the open shape
// with a damped change of curvature, not the sofa ear's oscillating spring.
export class BearEar {
	private readonly origin: THREE.Vector3;
	private readonly tangent: THREE.Vector3;
	private readonly radial: THREE.Vector3;
	private readonly pattern: THREE.Vector3[];
	private readonly nodes: THREE.Vector3[];
	private readonly previous: THREE.Vector3[];
	private readonly frames: THREE.Quaternion[];
	private readonly bindings: {mesh: THREE.Mesh, normals: THREE.BufferAttribute, indices: number[], weights: number[]}[] = [];
	private readonly d = new V();
	private readonly tmp = new V();
	private readonly offset = new V();
	private readonly goal = new V();
	private readonly view = new V();
	private readonly axis = new V();
	private readonly force = new V();
	private readonly last = new V();
	private readonly speed = new V();
	private readonly inverse = new THREE.Quaternion();
	private readonly rotation = new THREE.Quaternion();
	private index = 0;
	private remainder = 0;
	private settle = 0;
	private initialized = false;
	grip: EarGrip | null = null;

	constructor (private sign: number, readonly outer: THREE.Mesh, readonly lining: THREE.Mesh) {
		this.origin = new V(0.064 * sign, 0.102, -0.004);
		this.radial = new V(0.84 * sign, 0.54, 0).normalize();
		this.tangent = new V(-this.radial.y * sign, this.radial.x * sign, 0);
		this.pattern = Array.from({length: across * rows}, (_, i) => this.origin.clone()
			.addScaledVector(this.tangent, (i % across - 4) * du).addScaledVector(this.radial, Math.floor(i / across) * dv));
		this.nodes = this.pattern.map(p => p.clone());
		this.previous = this.pattern.map(p => p.clone());
		this.frames = this.pattern.map(() => new THREE.Quaternion());
		// Both skins follow the same midsurface. Keep the original positions
		// as stable coordinates for the noise so the fur folds with the cloth.
		for (const mesh of [outer, lining]) {
			const geo = mesh.geometry, {position, normal} = geo.attributes;
			geo.setAttribute("restPosition", position.clone());
			const indices: number[] = [], weights: number[] = [];
			for (let i = 0; i < position.count; ++i) {
				const p = this.d.fromBufferAttribute(position, i).add(mesh.position).sub(this.origin);
				const u = THREE.MathUtils.clamp(p.dot(this.tangent) / du + 4, 0, across - 1);
				const v = THREE.MathUtils.clamp(p.dot(this.radial) / dv, 0, rows - 1);
				const x = Math.min(Math.floor(u), across - 2), y = Math.min(Math.floor(v), rows - 2);
				const a = u - x, b = v - y;
				indices.push(x + y * across);
				weights.push((1 - a) * (1 - b), a * (1 - b), (1 - a) * b, a * b);
			}
			this.bindings.push({mesh, indices, weights, normals: normal.clone()});
		}
	}

	reset (): void {
		this.grip = null;
		this.initialized = false;
		this.speed.set(0, 0, 0);
		this.remainder = this.settle = 0;
		this.pattern.forEach((p, i) => {
			this.nodes[i].copy(p);
			this.previous[i].copy(p);
		});
		this.render();
	}

	hold (point: THREE.Vector3, view: THREE.Vector3): void {
		const head = this.outer.parent;
		const local = head.worldToLocal(point.clone());
		let best = Infinity;
		for (let i = across; i < this.nodes.length; ++i) {
			const distance = local.distanceToSquared(this.nodes[i]);
			if (distance < best) {
				best = distance;
				this.index = i;
			}
		}
		this.previous.forEach((p, i) => p.copy(this.nodes[i]));
		this.offset.subVectors(local, this.nodes[this.index]);
		this.view.copy(view);
		const seam = this.pattern[this.index % across];
		this.grip = {target: point.clone(), seam, span: this.pattern[this.index].distanceTo(seam) + this.offset.length()};
	}

	release (): void {
		this.grip = null;
		this.settle = settlingTime;
	}

	advance (dt: number, head: THREE.Group): boolean {
		const seam = this.d.copy(this.origin).applyMatrix4(head.matrixWorld);
		if (!this.initialized || dt > 0.1) {
			this.last.copy(seam);
			this.speed.set(0, 0, 0);
			this.initialized = true;
		}
		const elapsed = Math.max(dt, 1 / 240);
		const velocity = this.tmp.subVectors(seam, this.last).multiplyScalar(1 / elapsed);
		this.force.subVectors(this.speed, velocity).multiplyScalar(1 / elapsed);
		this.last.copy(seam);
		this.speed.copy(velocity);
		if (this.force.lengthSq() > 9)
			this.settle = settlingTime;
		else
			this.force.set(0, 0, 0);
		if (!this.grip && !this.settle)
			return false;
		this.inverse.setFromRotationMatrix(head.matrixWorld).invert();
		// The neutral pattern already includes sag under the flap's own weight.
		// Only acceleration of the head can displace a free ear from it.
		this.force.applyQuaternion(this.inverse).clampLength(0, 24).multiplyScalar(step * step * 0.22);
		if (this.grip) {
			const {target, seam} = this.grip;
			this.goal.copy(target).sub(this.tmp.setFromMatrixPosition(head.matrixWorld)).applyQuaternion(this.inverse).sub(this.offset).sub(seam);
			// A pull towards the seam folds out of the screen, rather than
			// compressing the weave flat against the bear's head.
			const axis = this.axis.copy(this.view).applyQuaternion(this.inverse);
			const span = this.pattern[this.index].distanceTo(seam);
			const depth = this.goal.dot(axis);
			const slack = span * span - this.goal.lengthSq();
			if (slack > 0)
				this.goal.addScaledVector(axis, -Math.sqrt(depth * depth + slack) - depth);
			this.goal.clampLength(0, span).add(seam);
		}
		this.remainder += Math.min(dt, 1 / 15);
		while (this.remainder >= step) {
			this.integrate();
			this.remainder -= step;
			this.settle = Math.max(0, this.settle - step);
		}
		if (!this.grip && !this.settle)
			this.nodes.forEach((p, i) => p.copy(this.pattern[i]));
		this.render();
		return !!this.grip || this.settle > 0;
	}

	private integrate (): void {
		const p = this.nodes, d = this.d;
		if (this.grip) {
			for (let i = across; i < p.length; ++i) {
				d.subVectors(p[i], this.previous[i]).multiplyScalar(0.52).add(this.force);
				this.previous[i].copy(p[i]);
				p[i].add(d);
			}
		}
		else {
			// Discard release velocity. Rotate each span toward its resting
			// direction without shortening the strip or overshooting the seam.
			// Work tip-first so the parent is still at its previous position.
			for (let i = p.length - 1; i >= across; --i) {
				d.subVectors(p[i], p[i - across]).normalize().lerp(this.radial, unfold);
				p[i].copy(d).setLength(dv);
			}
			for (let i = across; i < p.length; ++i)
				p[i].add(p[i - across]).add(this.force);
		}
		const passes = this.grip ? 32 : 12;
		for (let k = 0; k < passes; ++k) {
			if (this.grip)
				p[this.index].add(d.subVectors(this.goal, p[this.index]).multiplyScalar(0.28).clampLength(0, 0.0006));
			for (let j = 0; j < links.length; ++j) {
				const {a, b, length} = links[k % 2 ? links.length - j - 1 : j];
				const size = d.subVectors(p[b], p[a]).length();
				d.multiplyScalar((1 - length / Math.max(1e-9, size)) * (a < across ? 1 : 0.5));
				if (a >= across)
					p[a].add(d);
				p[b].sub(d);
			}
			for (let i = across; i < p.length; ++i) {
				const depth = d.subVectors(p[i], this.origin).dot(this.radial);
				if (depth < 0)
					p[i].addScaledVector(this.radial, -depth);
			}
		}
	}

	private render (): void {
		const p = this.nodes, normal = this.axis.set(0, 0, 1);
		for (let i = across; i < p.length; ++i) {
			const along = this.d.subVectors(p[i + across < p.length ? i + across : i], p[i - across]);
			const side = this.tmp.subVectors(p[(i + 1) % across ? i + 1 : i], p[i % across ? i - 1 : i]);
			this.frames[i].setFromUnitVectors(normal, along.cross(side).normalize().multiplyScalar(this.sign));
		}
		for (const {mesh, indices, weights, normals} of this.bindings) {
			const {position, restPosition, normal} = mesh.geometry.attributes;
			for (let i = 0; i < position.count; ++i) {
				let x = 0, y = 0, z = 0, w = 0;
				const v = this.d.fromBufferAttribute(restPosition, i);
				const thickness = v.z + mesh.position.z - this.origin.z;
				for (let j = 0; j < 4; ++j) {
					const k = indices[i] + (j % 2) + (j >= 2 ? across : 0);
					const f = weights[4 * i + j], q = this.frames[k];
					v.addScaledVector(this.tmp.subVectors(p[k], this.pattern[k]), f);
					x += q.x * f;
					y += q.y * f;
					z += q.z * f;
					w += q.w * f;
				}
				this.rotation.set(x, y, z, w).normalize();
				v.z -= thickness;
				v.add(this.tmp.set(0, 0, thickness).applyQuaternion(this.rotation));
				position.setXYZ(i, v.x, v.y, v.z);
				v.fromBufferAttribute(normals, i).applyQuaternion(this.rotation);
				normal.setXYZ(i, v.x, v.y, v.z);
			}
			position.needsUpdate = normal.needsUpdate = true;
			mesh.geometry.computeBoundingSphere();
		}
	}
}
