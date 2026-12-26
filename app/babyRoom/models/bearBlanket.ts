import * as THREE from "three";
import {hand} from "../bearMotion";


const cols = 25, rows = 21;
const V = THREE.Vector3;
const makeGrid = () => Array.from({length: cols * rows}, () => new V());
const corners = [hand(-1), hand(1)];

// Cream fleece, satin binding with mitred corners, and the embroidered mark
// on the front. All three follow the same moving surface, including the hem.
const cloth = () => {
	const canvas = document.createElement("canvas");
	canvas.width = 768;
	canvas.height = 576;
	const ctx = canvas.getContext("2d")!;
	ctx.fillStyle = "#fffaf0";
	ctx.fillRect(0, 0, 768, 576);
	ctx.fillStyle = "#f6ebd4";
	ctx.fillRect(51, 44, 666, 484);
	ctx.strokeStyle = "#d8c9b0";
	ctx.lineWidth = 2;
	ctx.strokeRect(51, 44, 666, 484);
	ctx.setLineDash([3, 3]);
	ctx.strokeRect(56, 49, 656, 474);
	for (const x of [0, 768]) {
		for (const y of [0, 576]) {
			ctx.beginPath();
			ctx.moveTo(x, y);
			ctx.lineTo(x ? 717 : 51, y ? 528 : 44);
			ctx.stroke();
		}
	}
	ctx.setLineDash([]);
	ctx.translate(619, 435);
	ctx.rotate(-0.12);
	ctx.strokeStyle = ctx.fillStyle = "#ba936a";
	ctx.lineWidth = 4;
	ctx.stroke(new Path2D("M-42 0 Q-66 -18 -50 -34 Q-38 -46 -23 -35 Q-4 -42 18 -34 Q31 -48 46 -37 Q62 -25 45 -7 Q55 30 2 32 Q-40 32 -42 0Z"));
	for (const x of [-12, 12]) {
		ctx.beginPath();
		ctx.ellipse(x, -6, 4, 2.8, 0, 0, 2 * Math.PI);
		ctx.fill();
	}
	ctx.beginPath();
	ctx.ellipse(0, 4, 8, 5, 0, 0, 2 * Math.PI);
	ctx.stroke();
	ctx.rotate(0.12);
	ctx.textAlign = "center";
	ctx.font = "900 46px sans-serif";
	ctx.fillText("GUND", 0, 78);
	const map = new THREE.CanvasTexture(canvas);
	map.encoding = THREE.sRGBEncoding;
	map.anisotropy = 8;
	const rough = document.createElement("canvas");
	rough.width = 768;
	rough.height = 576;
	const r = rough.getContext("2d")!;
	r.fillStyle = "#666";
	r.fillRect(0, 0, 768, 576);
	r.fillStyle = "white";
	r.fillRect(51, 44, 666, 484);
	return new THREE.MeshStandardMaterial({map, roughness: 0.92, roughnessMap: new THREE.CanvasTexture(rough),
		vertexColors: true, envMapIntensity: 0.39, side: THREE.DoubleSide});
};

// A light position-based sheet with two stitched grips. Rest folds gather
// above the feet when lowered; inertia and gravity act between the grips.
export class BearBlanket {
	readonly mesh: THREE.Mesh;
	private readonly nodes = makeGrid();
	private readonly previous = makeGrid();
	private readonly rest = makeGrid();
	private readonly delta = new V();
	private readonly left = new V();
	private readonly right = new V();
	private readonly gravity = new V();
	private readonly links: [number, number, number][] = [];
	private initialized = false;
	private remainder = 0;
	private quiet = 0;
	active = false;

	constructor () {
		const geo = new THREE.PlaneGeometry(0.19, 0.145, cols - 1, rows - 1);
		const color: number[] = [];
		for (let i = 0; i < this.nodes.length; i++) {
			const x = i % cols, y = Math.floor(i / cols);
			const edge = Math.min(x, cols - 1 - x, y, rows - 1 - y);
			const shade = edge < 2 ? 0.91 + 0.09 * Math.sin(i * 5.5) : 1;
			color.push(shade, shade, shade);
			if (x)
				this.links.push([i - 1, i, 0.19 / (cols - 1)]);
			if (y)
				this.links.push([i - cols, i, 0.145 / (rows - 1)]);
		}
		geo.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
		this.mesh = new THREE.Mesh(geo, cloth());
		this.mesh.name = "satin-blanket";
	}

	reset (): void {
		this.initialized = false;
		this.remainder = 0;
	}

	update (dt: number, arms: THREE.Group[], orientation: THREE.Quaternion): void {
		const a = this.left.copy(corners[0]).applyQuaternion(arms[1].quaternion).add(arms[1].position);
		const b = this.right.copy(corners[1]).applyQuaternion(arms[2].quaternion).add(arms[2].position);
		// Orbiting a stationary bear must not restart the solver or upload a new mesh.
		const gravity = this.delta.set(0, -9.81 / 14400, 0).applyQuaternion(orientation.clone().invert());
		const still = this.initialized && a.distanceToSquared(this.rest[0]) < 1e-10
			&& b.distanceToSquared(this.rest[cols - 1]) < 1e-10 && gravity.distanceToSquared(this.gravity) < 1e-12;
		if (still && !this.active)
			return;
		// Compressed pleats can flutter indefinitely at the contact boundary.
		// Let them settle for 72 substeps after the last change of grip or tilt.
		if (!still)
			this.quiet = 0;
		this.gravity.copy(gravity);
		const rise = THREE.MathUtils.smoothstep((a.y + b.y) * 0.5, 0.105, 0.278);
		const down = 1 - rise;
		for (let i = 0; i < this.nodes.length; i++) {
			const u = (i % cols) / (cols - 1), v = Math.floor(i / cols) / (rows - 1);
			const p = this.rest[i].copy(a).lerp(b, u);
			const arch = Math.sin(Math.PI * u), side = 2 * u - 1;
			const pleat = Math.sin(v * Math.PI * 4.8 + 1.1 * Math.sin(u * 8 + v)) * (0.009 + 0.005 * Math.sin(u * 13));
			const ripple = Math.sin(15 * u + 4 * v) + 0.45 * Math.sin(27 * u - 7 * v);
			p.x += v * (0.01 * side + 0.003 * Math.sin(v * 19 + u * 7));
			p.y += rise * (0.009 * arch - 0.145 * v) + down * (0.013 * arch - 0.031 * v + pleat);
			p.z += down * (0.05 * v + 0.008 * Math.sin(v * 14) - 0.009 * arch)
				+ rise * (0.047 * arch + 0.03 * v + 0.007 * ripple);
			p.y += 0.007 * ripple * v;
			if (!this.initialized) {
				this.nodes[i].copy(p);
				this.previous[i].copy(p);
			}
		}
		this.initialized = true;
		this.rest[0].copy(a);
		this.rest[cols - 1].copy(b);
		this.remainder += Math.min(dt, 1 / 15);
		while (this.remainder >= 1 / 120) {
			this.step();
			if (still)
				this.quiet++;
			this.remainder -= 1 / 120;
		}
		this.active = this.quiet < 72;
		const geometry = this.mesh.geometry, position = geometry.attributes.position;
		for (const [i, p] of this.nodes.entries())
			position.setXYZ(i, p.x, p.y, p.z);
		position.needsUpdate = true;
		geometry.computeVertexNormals();
		geometry.computeBoundingSphere();
	}

	private step (): void {
		const d = this.delta;
		for (let i = 0; i < this.nodes.length; i++) {
			const p = this.nodes[i], prev = this.previous[i];
			d.subVectors(p, prev).multiplyScalar(0.84).add(this.gravity);
			prev.copy(p);
			p.add(d).lerp(this.rest[i], 0.085);
		}
		for (let pass = 0; pass < 4; pass++) {
			for (const [i, j, len] of this.links) {
				const a = this.nodes[i], b = this.nodes[j];
				const dist = d.subVectors(b, a).length();
				if (dist < 1e-7)
					continue;
				d.multiplyScalar((1 - len / dist) * (dist > len ? 0.48 : 0.13));
				a.add(d);
				b.sub(d);
			}
			this.nodes[0].copy(this.left);
			this.nodes[cols - 1].copy(this.right);
		}
		for (let i = 0; i < this.nodes.length; i++) {
			const p = this.nodes[i];
			if (i === 0 || i === cols - 1)
				continue;
			// Rounded muzzle and paws keep the fabric outside the stuffing.
			const face = 1 - (p.x / 0.064) ** 2 - ((p.y - 0.226) / 0.066) ** 2;
			if (face > 0)
				p.z = Math.max(p.z, 0.059 + 0.046 * Math.sqrt(face));
			if (p.y < 0.105 && p.z > 0.075 && p.z < 0.173)
				p.y = Math.max(p.y, 0.083 - 1.8 * Math.abs(p.z - 0.13) ** 2);
		}
	}
}
