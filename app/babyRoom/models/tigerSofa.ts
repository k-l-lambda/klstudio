// tiger-sofa: a child's armchair with a tiger face (references: footages.local/sofa/, spec: tiger-sofa-spec.md there).
// The body is one welded plush surface: a signed distance field (lower block with a carved seat well, smooth-unioned
// with the back) polygonised by surface nets. Colour regions, piping, stitches, the gold cord and the embroidered face
// are drawn by the material from per-vertex fields (signed distances to each seam), so boundaries stay crisp at any
// mesh resolution. Ears and the foot band are separate extruded parts. Units: metres; origin at the floor centre,
// +y up, +z front.

import * as THREE from "three";


// ── dimensions ──────────────────────────────────────

// proportions fitted to the reference photos (footages.local/sofa/fit: cameras + shape by keypoints, then silhouettes)
const W = 0.53;              // width
const D = 0.505;             // depth
const H = 0.504;             // back top
const ARM_TOP = 0.305;
const SEAT = 0.195;
const ARM_T = 0.125;         // arm thickness (x)
const BACK_T = 0.21;         // back thickness (z) at the seat
const BASE = 0.013;          // foot band height
const RECLINE = 0.19;        // tan of the back front's recline
const PLAN_R = 0.19;         // plan corner radius — large puffy arm outer curve
const ARM_ROLL = 0.13;      // arm top roll radius — full fat roll
const HEAD_R = 0.15;         // back's top corner radius, front view (a round head)
const HEAD_HW = 0.238;       // the head's half width above the arms (narrower than the body)

const INNER = W / 2 - ARM_T;             // half width of the seat well
const BACK_FRONT = -D / 2 + BACK_T;      // back's front plane at seat height (sheared coordinates)
const Z_CUT = -0.14;                     // points in front of this belong to the back's front face
const T_CAV = 0.010;                     // grey / cream seam: this far out on the cavity field

// the face decal's frame on the back front (x, y)
const DECAL = {x0: -0.23, x1: 0.23, y0: 0.25, y1: 0.53};

// the room's environment map is for reflections; it lights the sofa this much
const ENV = 0.35;

const COLORS = {
	grey: "#aca7ad",
	cream: "#f3d8bb",
	white: "#e9e7e2",
	gold: "#c6a05a",
	thread: "#a9a3a8",
	pink: "#e2a6ad",
	brown: "#5e3527",
	nose: "#cdbfa8",
	foot: "#ecebe8",
};


// ── SDF helpers ─────────────────────────────────────

const smin = (a: number, b: number, k: number): number => {
	const h = Math.max(k - Math.abs(a - b), 0) / k;
	return Math.min(a, b) - h * h * k * 0.25;
};
const smax = (a: number, b: number, k: number): number => -smin(-a, -b, k);

// 2D rounded rectangle centred at the origin
const roundRect = (px: number, py: number, hx: number, hy: number, r: number): number => {
	const qx = Math.abs(px) - hx + r;
	const qy = Math.abs(py) - hy + r;
	return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};

// a 2D profile d2 extruded over a 1D interval field dz (negative inside), edges rounded by r
const extrude = (d2: number, dz: number, r: number): number => {
	const wx = d2 + r;
	const wy = dz + r;
	return Math.hypot(Math.max(wx, 0), Math.max(wy, 0)) + Math.min(Math.max(wx, wy), 0) - r;
};

const sheared = (y: number, z: number): number => z + Math.max(0, y - SEAT) * RECLINE;

// the back's front bulges forward a little in the middle (a soft padded face), in metres, 0 at its sides
const backBulge = (x: number): number => 0.012 * Math.max(0, 1 - (x / HEAD_HW) ** 2);

// the seat cushion's dome: +8 mm in the middle, falling off to the arms and the back
const dome = (x: number, z: number): number => {
	const u = Math.min(1, Math.abs(x) / INNER);
	const v = Math.min(1, Math.max(0, (z - BACK_FRONT) / 0.06));
	return 0.014 * (1 - u * u) * v;
};

// the seat well (negative inside), in sheared coordinates
const cavityField = (x: number, y: number, z: number): number => {
	const zs = sheared(y, z);
	const z0 = BACK_FRONT - 0.09;
	const z1 = D / 2 + 0.25;         // cavity extends forward through the seat well
	const d2 = roundRect(x, zs - (z0 + z1) / 2, INNER, (z1 - z0) / 2, 0.09);
	const yb = SEAT + dome(x, z);
	return extrude(d2, Math.max(yb - y, y - 2), 0.10);
};

const lowerField = (x: number, y: number, z: number): number => {
	const y0 = BASE - 0.06;
	const d2 = roundRect(x, z, W / 2, D / 2, PLAN_R);
	return extrude(d2, Math.abs(y - (y0 + ARM_TOP) / 2) - (ARM_TOP - y0) / 2, ARM_ROLL);
};

// the back's outline seen from the front (x, y): narrow above the arms, widening below into the body
const outline2d = (x: number, y: number): number => {
	const y0 = BASE - 0.06;
	const t = Math.min(1, Math.max(0, (ARM_TOP + 0.03 - y) / 0.4));
	const hx = HEAD_HW + (W / 2 - 0.012 - HEAD_HW) * t * t * (3 - 2 * t);
	return roundRect(x, y - (y0 + H) / 2, hx, (H - y0) / 2, HEAD_R);
};

const backField = (x: number, y: number, z: number): number => {
	const dz = Math.max(-D / 2 - z, sheared(y, z) - (BACK_FRONT - backBulge(x)));
	return extrude(outline2d(x, y), dz, 0.08);
};

const lowerCarved = (x: number, y: number, z: number): number =>
	smax(lowerField(x, y, z), -cavityField(x, y, z), 0.05);

const sofaField = (x: number, y: number, z: number): number => {
	const body = smin(lowerCarved(x, y, z), backField(x, y, z), 0.05);
	return smax(body, BASE - y, 0.012);
};

// the chin's upper edge: 0.35 in the middle, 0.32 at the arms
const chinArc = (x: number): number => 0.325 - 0.04 * Math.min(1, (x / INNER) ** 2);
// a band of the body's own leather separates the cream face panel from the white chin (not one piece)
const PANEL_BAND = 0.017;

// per-vertex fields for the material, all continuous (a gate is its own field, applied in the shader, so no seam line
// appears where a gate switches): [cav, panel, chin], [outline, outlineGate, corner], [cornerGate, arc, crease],
// [wall, 0, 0]
const fieldsAt = (x: number, y: number, z: number, out: number[]): void => {
	// the well's field reaches up to infinity; for colour it ends a little above the arms (else the head's top is cream)
	const cav = Math.max(cavityField(x, y, z), y - ARM_TOP - 0.02);
	const o2 = outline2d(x, y);
	const zs = sheared(y, z);
	// the panel's lower boundary is the chin's arc: its tails run down to the arm tops
	const panel = Math.max(o2 + 0.036, chinArc(x) - y, ARM_TOP + 0.005 - y, Z_CUT - z);
	const wall = Math.max(zs - (BACK_FRONT - backBulge(x) + 0.02), Math.abs(x) - INNER, -(z - Z_CUT));
	const arc = y - chinArc(x);
	const chin = Math.max(y - (chinArc(x) - PANEL_BAND), wall);
	const cx = Math.abs(x) - (W / 2 - PLAN_R);
	const cz = z - (D / 2 - PLAN_R);
	const crease = backField(x, y, z) - lowerCarved(x, y, z);
	out[0] = cav; out[1] = panel; out[2] = chin;
	out[3] = o2; out[4] = Math.min(y - ARM_TOP, z - Z_CUT); out[5] = (cx - cz) / Math.SQRT2;
	out[6] = Math.min(cx - 0.04, cz - 0.04, ARM_TOP - 0.04 - y); out[7] = arc; out[8] = crease;
	out[9] = wall; out[10] = 0; out[11] = 0;
};


// ── surface nets ────────────────────────────────────

interface Mesh {
	positions: Float32Array;
	normals: Float32Array;
	indices: Uint32Array;
}


const surfaceNets = (f: (x: number, y: number, z: number) => number, min: number[], max: number[], h: number): Mesh => {
	const nx = Math.ceil((max[0] - min[0]) / h) + 1;
	const ny = Math.ceil((max[1] - min[1]) / h) + 1;
	const nz = Math.ceil((max[2] - min[2]) / h) + 1;
	const at = (i: number, j: number, k: number): number => i + nx * (j + ny * k);
	const field = new Float32Array(nx * ny * nz);
	for (let k = 0; k < nz; ++k) {
		for (let j = 0; j < ny; ++j) {
			for (let i = 0; i < nx; ++i)
				field[at(i, j, k)] = f(min[0] + i * h, min[1] + j * h, min[2] + k * h);
		}
	}

	// one vertex per cell with a sign change: the mean of its edge crossings, then projected onto the surface
	const cellVertex = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
	const cellAt = (i: number, j: number, k: number): number => i + (nx - 1) * (j + (ny - 1) * k);
	const pos: number[] = [];
	const corners = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
	const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
	const v = new Float32Array(8);
	for (let k = 0; k < nz - 1; ++k) {
		for (let j = 0; j < ny - 1; ++j) {
			for (let i = 0; i < nx - 1; ++i) {
				let inside = 0;
				for (let c = 0; c < 8; ++c) {
					v[c] = field[at(i + corners[c][0], j + corners[c][1], k + corners[c][2])];
					inside += v[c] < 0 ? 1 : 0;
				}
				if (inside === 0 || inside === 8)
					continue;
				let sx = 0, sy = 0, sz = 0, n = 0;
				for (const [a, b] of edges) {
					if ((v[a] < 0) === (v[b] < 0))
						continue;
					const t = v[a] / (v[a] - v[b]);
					sx += corners[a][0] + t * (corners[b][0] - corners[a][0]);
					sy += corners[a][1] + t * (corners[b][1] - corners[a][1]);
					sz += corners[a][2] + t * (corners[b][2] - corners[a][2]);
					++n;
				}
				cellVertex[cellAt(i, j, k)] = pos.length / 3;
				pos.push(min[0] + (i + sx / n) * h, min[1] + (j + sy / n) * h, min[2] + (k + sz / n) * h);
			}
		}
	}

	const e = h * 0.25;
	const grad = (x: number, y: number, z: number): number[] => [
		(f(x + e, y, z) - f(x - e, y, z)) / (2 * e),
		(f(x, y + e, z) - f(x, y - e, z)) / (2 * e),
		(f(x, y, z + e) - f(x, y, z - e)) / (2 * e),
	];
	const count = pos.length / 3;
	const positions = new Float32Array(pos);
	const normals = new Float32Array(count * 3);
	for (let p = 0; p < count; ++p) {
		let x = positions[p * 3], y = positions[p * 3 + 1], z = positions[p * 3 + 2];
		for (let it = 0; it < 2; ++it) {
			const d = f(x, y, z);
			const g = grad(x, y, z);
			const g2 = g[0] * g[0] + g[1] * g[1] + g[2] * g[2] || 1;
			const s = Math.max(-h, Math.min(h, d / g2));
			x -= g[0] * s; y -= g[1] * s; z -= g[2] * s;
		}
		positions.set([x, y, z], p * 3);
		const g = grad(x, y, z);
		const l = Math.hypot(g[0], g[1], g[2]) || 1;
		normals.set([g[0] / l, g[1] / l, g[2] / l], p * 3);
	}

	// one quad per grid edge with a sign change, between the four cells around it
	const idx: number[] = [];
	const quad = (a: number, b: number, c: number, d: number, flip: boolean): void => {
		if (a < 0 || b < 0 || c < 0 || d < 0)
			return;
		if (flip)
			idx.push(a, c, b, a, d, c);
		else
			idx.push(a, b, c, a, c, d);
	};
	for (let k = 1; k < nz - 1; ++k) {
		for (let j = 1; j < ny - 1; ++j) {
			for (let i = 1; i < nx - 1; ++i) {
				const v0 = field[at(i, j, k)] < 0;
				if (v0 !== (field[at(i + 1, j, k)] < 0) && i < nx - 1) {
					quad(cellVertex[cellAt(i, j - 1, k - 1)], cellVertex[cellAt(i, j, k - 1)],
						cellVertex[cellAt(i, j, k)], cellVertex[cellAt(i, j - 1, k)], !v0);
				}
				if (v0 !== (field[at(i, j + 1, k)] < 0)) {
					quad(cellVertex[cellAt(i - 1, j, k - 1)], cellVertex[cellAt(i - 1, j, k)],
						cellVertex[cellAt(i, j, k)], cellVertex[cellAt(i, j, k - 1)], !v0);
				}
				if (v0 !== (field[at(i, j, k + 1)] < 0)) {
					quad(cellVertex[cellAt(i - 1, j - 1, k)], cellVertex[cellAt(i, j - 1, k)],
						cellVertex[cellAt(i, j, k)], cellVertex[cellAt(i - 1, j, k)], !v0);
				}
			}
		}
	}

	return {positions, normals, indices: new Uint32Array(idx)};
};


// ── the face: embroidery, nose patch, brand, drawn on a canvas over the back front ──

const NOSE_Y = 0.372;

const drawFace = (): HTMLCanvasElement => {
	const S = 4096 / (DECAL.x1 - DECAL.x0);      // px per metre
	const canvas = document.createElement("canvas");
	canvas.width = 4096;
	canvas.height = Math.round((DECAL.y1 - DECAL.y0) * S);
	const ctx = canvas.getContext("2d")!;
	// metres → px, y up
	ctx.setTransform(S, 0, 0, -S, -DECAL.x0 * S, DECAL.y1 * S);

	// satin-stitch embroidery: a rounded bar with fine diagonal thread shading
	const bar = (x: number, y: number, length: number, width: number, angle: number): void => {
		ctx.save();
		ctx.translate(x, y);
		ctx.rotate(angle);
		ctx.beginPath();
		const r = width / 2;
		ctx.moveTo(-length / 2 + r, -r);
		ctx.lineTo(length / 2 - r, -r);
		ctx.arc(length / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2);
		ctx.lineTo(-length / 2 + r, r);
		ctx.arc(-length / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5);
		ctx.closePath();
		ctx.fillStyle = COLORS.brown;
		ctx.fill();
		ctx.clip();
		ctx.strokeStyle = "rgba(255, 220, 200, 0.16)";
		ctx.lineWidth = 0.00035;
		for (let t = -length / 2 - width; t < length / 2 + width; t += 0.0011) {
			ctx.beginPath();
			ctx.moveTo(t, -r);
			ctx.lineTo(t + width * 0.6, r);
			ctx.stroke();
		}
		ctx.restore();
	};

	// 王 on the forehead
	const kx = 0, ky = 0.428;
	bar(kx, ky + 0.022, 0.058, 0.0085, 0.03);
	bar(kx, ky, 0.044, 0.0085, 0.03);
	bar(kx, ky - 0.023, 0.062, 0.0085, 0.03);
	bar(kx, ky, 0.05, 0.0085, Math.PI / 2 + 0.03);

	// whiskers: three dashes per side, descending outward
	for (const s of [-1, 1]) {
		[[0.093, 0.436], [0.124, 0.408], [0.153, 0.38]].forEach(([x, y]) =>
			bar(s * x, y, 0.038, 0.0095, s * -0.22));
	}

	// nose: a peanut patch with a stitched edge and two clusters of brown dots
	const peanut = (): void => {
		ctx.beginPath();
		const n = 96;
		for (let i = 0; i <= n; ++i) {
			const t = (i / n) * Math.PI * 2;
			const cx = Math.cos(t), sy = Math.sin(t);
			const waist = 1 - 0.38 * Math.exp(-((cx * cx) / 0.12));
			const x = 0.05 * cx;
			const y = NOSE_Y + 0.02 * sy * waist;
			if (i === 0)
				ctx.moveTo(x, y);
			else
				ctx.lineTo(x, y);
		}
		ctx.closePath();
	};
	peanut();
	ctx.fillStyle = COLORS.nose;
	ctx.fill();
	ctx.save();
	ctx.clip();
	ctx.fillStyle = COLORS.brown;
	for (const s of [-1, 1]) {
		for (let i = 0; i < 12; ++i) {
			const a = i * 2.4;
			const r = 0.0135 * Math.sqrt((i + 0.5) / 12);
			ctx.beginPath();
			ctx.arc(s * 0.03 + r * Math.cos(a), NOSE_Y + r * Math.sin(a) * 0.95, 0.0016, 0, Math.PI * 2);
			ctx.fill();
		}
	}
	ctx.restore();
	peanut();
	ctx.setLineDash([0.0022, 0.0014]);
	ctx.strokeStyle = "rgba(120, 100, 80, 0.7)";
	ctx.lineWidth = 0.0006;
	ctx.stroke();
	ctx.setLineDash([]);

	// brand on the chin, gold thread (in pixels: a canvas font has no sub-pixel size)
	ctx.save();
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.font = `600 ${Math.round(0.017 * S)}px 'Nunito', 'Varela Round', 'Arial Rounded MT Bold', 'Helvetica Neue', Arial, sans-serif`;
	ctx.textAlign = "center";
	ctx.textBaseline = "alphabetic";
	ctx.fillStyle = COLORS.gold;
	ctx.fillText("mloong", (0 - DECAL.x0) * S, (DECAL.y1 - 0.272) * S);
	ctx.restore();

	return canvas;
};


// ── materials ───────────────────────────────────────

const linear = (hex: string): THREE.Color => new THREE.Color(hex).convertSRGBToLinear();

const NOISE_GLSL = /* glsl */`
	float sofaHash (vec3 p) {
		p = fract(p * 0.3183099 + 0.1);
		p *= 17.0;
		return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
	}
	float sofaNoise (vec3 x) {
		vec3 i = floor(x);
		vec3 f = fract(x);
		f = f * f * (3.0 - 2.0 * f);
		return mix(mix(mix(sofaHash(i), sofaHash(i + vec3(1, 0, 0)), f.x),
				mix(sofaHash(i + vec3(0, 1, 0)), sofaHash(i + vec3(1, 1, 0)), f.x), f.y),
			mix(mix(sofaHash(i + vec3(0, 0, 1)), sofaHash(i + vec3(1, 0, 1)), f.x),
				mix(sofaHash(i + vec3(0, 1, 1)), sofaHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
	}
	// leather grain: pebbled cells (~1.5 mm) over a softer 5 mm undulation, faded out where it would alias
	float sofaGrain (vec3 p) {
		float fw = length(fwidth(p));
		float fine = 1.0 - smoothstep(0.0004, 0.0012, fw);
		float n = (1.0 - abs(sofaNoise(p * 650.0) * 2.0 - 1.0)) * 0.6 * fine;
		n += sofaNoise(p * 190.0) * 0.4;
		return n;
	}
	vec3 sofaBump (vec3 surfPos, vec3 surfNorm, float h, float faceDirection) {
		vec3 vSigmaX = dFdx(surfPos);
		vec3 vSigmaY = dFdy(surfPos);
		vec3 vN = surfNorm;
		vec3 R1 = cross(vSigmaY, vN);
		vec3 R2 = cross(vN, vSigmaX);
		float fDet = dot(vSigmaX, R1) * faceDirection;
		vec2 dHdxy = vec2(dFdx(h), dFdy(h));
		vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
		return normalize(abs(fDet) * surfNorm - vGrad);
	}
	float sofaMask (float f) {
		float w = max(fwidth(f), 1e-5);
		return 1.0 - smoothstep(-w, w, f);
	}
	float sofaLine (float f, float c, float hw) {
		float w = max(fwidth(f), 1e-5);
		return 1.0 - smoothstep(hw - w, hw + w, abs(f - c));
	}
	// a stitch: dashes ~4 mm long with 2.5 mm gaps along any direction (3D cosine lattice)
	float sofaDash (vec3 p) {
		vec3 c = cos(p * 1000.0);
		return smoothstep(-0.2, 0.4, c.x + c.y + c.z);
	}
`;


interface LeatherOptions {
	color: string;
	roughness: number;
	clearcoat: number;
	regions?: boolean;          // the body: per-vertex fields, regions and the face decal
	grain?: number;             // grain height (m)
}


const makeLeather = (options: LeatherOptions, decal?: THREE.Texture): THREE.MeshPhysicalMaterial => {
	const material = new THREE.MeshPhysicalMaterial({
		color: options.regions ? 0xffffff : options.color,
		roughness: options.roughness,
		clearcoat: options.clearcoat,
		clearcoatRoughness: 0.25,
		envMapIntensity: ENV,
	});
	const grain = options.grain ?? 0.00006;
	const regions = !!options.regions;

	material.onBeforeCompile = shader => {
		shader.uniforms.uDecal = {value: decal || null};
		shader.uniforms.uGrey = {value: linear(COLORS.grey)};
		shader.uniforms.uCream = {value: linear(COLORS.cream)};
		shader.uniforms.uWhite = {value: linear(COLORS.white)};
		shader.uniforms.uGold = {value: linear(COLORS.gold)};
		shader.uniforms.uThread = {value: linear(COLORS.thread)};

		shader.vertexShader = shader.vertexShader
			.replace("#include <common>", `#include <common>
				varying vec3 vObjPos;
				varying vec3 vObjNormal;
				${regions ? "attribute vec3 aFieldA; attribute vec3 aFieldB; attribute vec3 aFieldC; attribute vec3 aFieldD; varying vec3 vFA; varying vec3 vFB; varying vec3 vFC; varying vec3 vFD;" : ""}`)
			.replace("#include <begin_vertex>", `#include <begin_vertex>
				vObjPos = position;
				vObjNormal = normal;
				${regions ? "vFA = aFieldA; vFB = aFieldB; vFC = aFieldC; vFD = aFieldD;" : ""}`);

		shader.fragmentShader = shader.fragmentShader
			.replace("#include <common>", `#include <common>
				varying vec3 vObjPos;
				varying vec3 vObjNormal;
				${regions ? "varying vec3 vFA; varying vec3 vFB; varying vec3 vFC; varying vec3 vFD;" : ""}
				uniform sampler2D uDecal;
				uniform vec3 uGrey, uCream, uWhite, uGold, uThread;
				${NOISE_GLSL}`)
			.replace("#include <color_fragment>", `#include <color_fragment>
				float sRough = roughness;
				float sCoat = 1.0;
				float sHeight = sofaGrain(vObjPos) * ${grain.toFixed(7)};
				${regions ? REGION_GLSL : ""}`)
			.replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
				roughnessFactor = sRough + (sofaNoise(vObjPos * 40.0) - 0.5) * 0.08;`)
			.replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
				normal = sofaBump(-vViewPosition, normal, sHeight, faceDirection);`)
			.replace("#include <lights_physical_fragment>", `#include <lights_physical_fragment>
				#ifdef CLEARCOAT
					material.clearcoat *= sCoat;
				#endif`);
	};
	material.customProgramCacheKey = () => `tiger-sofa-${regions}-${grain}`;
	return material;
};


// the body's regions, seams and decal (inside the fragment shader's main, after color_fragment)
const REGION_GLSL = /* glsl */`
	float cav = vFA.x, panel = vFA.y, chin = vFA.z;
	float outline = vFB.x, corner = vFB.z, arc = vFC.y;
	float crease = vFC.z, wall = vFD.x;
	float outlineOn = 1.0 - sofaMask(vFB.y);
	float cornerOn = 1.0 - sofaMask(vFC.x);
	float arcOn = sofaMask(wall - 0.01);
	const float T_CAV = ${T_CAV.toFixed(4)};

	float cream = max(sofaMask(cav - T_CAV), sofaMask(panel));
	float white = sofaMask(chin);
	vec3 col = mix(uGrey, uCream, cream);
	col = mix(col, uWhite, white);
	float chinOn = sofaMask(wall - 0.012) * white;

	// the face panel and the back wall in the well are matte; the rest is semi-gloss leather
	float matte = max(sofaMask(panel), sofaMask(wall));
	sRough = mix(roughness, 0.74, matte);
	sCoat = 1.0 - matte;

	// piping (welts) on the seams: a raised round cord, a dark crevice beside it, and a stitch on the grey side
	float notPanel = 1.0 - sofaMask(panel - 0.002);
	float onCav = sofaMask(cav - 0.02);
	float pipeCav = sofaLine(cav, T_CAV, 0.0024) * notPanel;
	float pipeOutline = sofaLine(outline, -0.011, 0.0024) * outlineOn;
	float pipeCorner = sofaLine(corner, 0.0, 0.0022) * cornerOn;
	float pipeCrease = sofaLine(crease, 0.0, 0.0028) * onCav * (1.0 - white * 0.0);
	float pipe = max(max(pipeCav, pipeOutline), max(pipeCorner, pipeCrease));
	float rim = clamp((abs(cav - T_CAV) / 0.0024) * pipeCav + (abs(outline + 0.011) / 0.0024) * pipeOutline
		+ (abs(corner) / 0.0022) * pipeCorner + (abs(crease) / 0.0028) * pipeCrease, 0.0, 1.0);
	sHeight += pipe * sqrt(max(0.0, 1.0 - rim * rim)) * 0.0016;
	col = mix(col, uGrey * 0.96, pipe);
	float crevice = sofaLine(cav, T_CAV + 0.0029, 0.0005) * notPanel + sofaLine(cav, T_CAV - 0.0029, 0.0005) * notPanel
		+ (sofaLine(outline, -0.011 - 0.0029, 0.0005) + sofaLine(outline, -0.011 + 0.0029, 0.0005)) * outlineOn;
	col *= 1.0 - 0.35 * clamp(crevice, 0.0, 1.0);
	sHeight -= clamp(crevice, 0.0, 1.0) * 0.0005;

	float dash = sofaDash(vObjPos);
	float stitch = (sofaLine(cav, T_CAV + 0.009, 0.0005) * notPanel + sofaLine(outline, -0.011 - 0.008, 0.0005) * outlineOn
		+ sofaLine(chin, 0.0016, 0.0005) * chinOn
		+ (sofaLine(corner, 0.007, 0.0005) + sofaLine(corner, -0.007, 0.0005)) * cornerOn) * dash;
	stitch = clamp(stitch, 0.0, 1.0);
	col = mix(col, uThread, stitch * 0.85);
	sHeight += stitch * 0.0002;

	// gold cord round the face panel (where it borders grey) and along the chin's arc
	float gold = sofaLine(panel, -0.0012, 0.0013) * sofaMask(-(cav - T_CAV - 0.004)) + sofaLine(arc, 0.0, 0.0013) * arcOn;
	gold = clamp(gold, 0.0, 1.0);
	col = mix(col, uGold, gold);
	sHeight += gold * 0.0005;
	sRough = mix(sRough, 0.45, gold);

	// the embroidered face, projected from the front onto the back's front face
	vec2 duv = vec2((vObjPos.x - ${DECAL.x0.toFixed(3)}) / ${(DECAL.x1 - DECAL.x0).toFixed(3)},
		(vObjPos.y - ${DECAL.y0.toFixed(3)}) / ${(DECAL.y1 - DECAL.y0).toFixed(3)});
	if (vObjNormal.z > 0.3 && vObjPos.z > ${Z_CUT.toFixed(3)} && duv.x > 0.0 && duv.x < 1.0 && duv.y > 0.0 && duv.y < 1.0) {
		vec4 d = texture2D(uDecal, duv);
		d.rgb = pow(d.rgb, vec3(2.2));
		col = mix(col, d.rgb, d.a);
		sHeight += d.a * 0.0007;
		sRough = mix(sRough, 0.8, d.a);
		sCoat *= 1.0 - d.a;
	}

	diffuseColor.rgb = col;
`;


// ── parts ───────────────────────────────────────────

const earShape = (r: number): THREE.Shape => {
	const s = new THREE.Shape();
	const a0 = -0.28;
	s.absarc(0, 0, r, a0, Math.PI - a0, false);
	s.closePath();
	return s;
};


// a flat fabric flap: two thin sheets 5 mm apart, bent slightly, with a pink inner sheet on the front
const makeEar = (side: number, grey: THREE.Material, pink: THREE.Material): THREE.Group => {
	const g = new THREE.Group();
	g.name = side < 0 ? "ear-left" : "ear-right";
	const R = 0.072, TH = 0.0022;
	const outer = new THREE.Mesh(new THREE.ExtrudeGeometry(earShape(R), {
		depth: TH, bevelEnabled: true, bevelThickness: 0.0016, bevelSize: 0.0016, bevelSegments: 2, curveSegments: 72,
	}), grey);
	outer.position.z = -TH / 2;
	const inner = new THREE.Mesh(new THREE.ExtrudeGeometry(earShape(R), {
		depth: TH, bevelEnabled: true, bevelThickness: 0.0016, bevelSize: 0.0016, bevelSegments: 2, curveSegments: 72,
	}), grey);
	inner.position.z = TH / 2 - 0.0035;
	g.add(outer, inner);

	// pink inner piece on the front sheet, inset from the edge
	const inlay = new THREE.Mesh(new THREE.ExtrudeGeometry(earShape(R * 0.74), {
		depth: 0.001, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.001, bevelSegments: 2, curveSegments: 56,
	}), pink);
	inlay.position.set(0, -0.004, TH / 2 + 0.0012);
	g.add(inlay);

	// the flap leans outward and its top curls back a little
	// at the head's back, poking up above its top edge (the photos show them behind the head)
	g.position.set(side * 0.13, 0.4485, -0.207);
	g.rotation.set(-0.03, side * 0.04, -side * 0.08);
	return g;
};


const makeFoot = (material: THREE.Material): THREE.Mesh => {
	const hx = W / 2 - 0.008, hz = D / 2 - 0.008, r = PLAN_R - 0.008;
	const s = new THREE.Shape();
	s.moveTo(-hx + r, -hz);
	s.lineTo(hx - r, -hz);
	s.absarc(hx - r, -hz + r, r, -Math.PI / 2, 0, false);
	s.lineTo(hx, hz - r);
	s.absarc(hx - r, hz - r, r, 0, Math.PI / 2, false);
	s.lineTo(-hx + r, hz);
	s.absarc(-hx + r, hz - r, r, Math.PI / 2, Math.PI, false);
	s.lineTo(-hx, -hz + r);
	s.absarc(-hx + r, -hz + r, r, Math.PI, Math.PI * 1.5, false);
	const geo = new THREE.ExtrudeGeometry(s, {
		depth: BASE - 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2, curveSegments: 16,
	});
	geo.rotateX(-Math.PI / 2);
	geo.translate(0, 0.002, 0);
	const m = new THREE.Mesh(geo, material);
	m.name = "foot";
	return m;
};


export interface TigerSofaOptions {
	cell?: number;      // surface-nets cell size (m), default 3.5 mm
}


export const createTigerSofa = (options: TigerSofaOptions = {}): THREE.Group => {
	const h = options.cell ?? 0.0035;
	const t0 = performance.now();
	const mesh = surfaceNets(sofaField, [-W / 2 - 0.01, BASE - 0.01, -D / 2 - 0.01], [W / 2 + 0.01, H + 0.01, D / 2 + 0.01], h);
	const n = mesh.positions.length / 3;
	const fa = new Float32Array(n * 3), fb = new Float32Array(n * 3), fc = new Float32Array(n * 3), fd = new Float32Array(n * 3);
	const out = new Array(12).fill(0);
	for (let i = 0; i < n; ++i) {
		fieldsAt(mesh.positions[i * 3], mesh.positions[i * 3 + 1], mesh.positions[i * 3 + 2], out);
		fa.set(out.slice(0, 3), i * 3);
		fb.set(out.slice(3, 6), i * 3);
		fc.set(out.slice(6, 9), i * 3);
		fd.set(out.slice(9, 12), i * 3);
	}
	const geo = new THREE.BufferGeometry();
	geo.setAttribute("position", new THREE.BufferAttribute(mesh.positions, 3));
	geo.setAttribute("normal", new THREE.BufferAttribute(mesh.normals, 3));
	geo.setAttribute("aFieldA", new THREE.BufferAttribute(fa, 3));
	geo.setAttribute("aFieldB", new THREE.BufferAttribute(fb, 3));
	geo.setAttribute("aFieldC", new THREE.BufferAttribute(fc, 3));
	geo.setAttribute("aFieldD", new THREE.BufferAttribute(fd, 3));
	geo.setIndex(new THREE.BufferAttribute(mesh.indices, 1));
	geo.computeBoundingSphere();

	const decal = new THREE.CanvasTexture(drawFace());
	decal.anisotropy = 8;
	decal.generateMipmaps = true;
	decal.minFilter = THREE.LinearMipmapLinearFilter;

	const bodyMaterial = makeLeather({color: COLORS.grey, roughness: 0.4, clearcoat: 0.35, regions: true}, decal);
	const greyMaterial = makeLeather({color: COLORS.grey, roughness: 0.4, clearcoat: 0.35});
	const pinkMaterial = makeLeather({color: COLORS.pink, roughness: 0.55, clearcoat: 0.1, grain: 0.00004});
	const footMaterial = new THREE.MeshPhysicalMaterial({color: COLORS.foot, roughness: 0.3, clearcoat: 0.3, envMapIntensity: ENV});

	const group = new THREE.Group();
	group.name = "tiger-sofa";
	const body = new THREE.Mesh(geo, bodyMaterial);
	body.name = "body";
	group.add(body, makeEar(-1, greyMaterial, pinkMaterial), makeEar(1, greyMaterial, pinkMaterial), makeFoot(footMaterial));
	group.userData = {vertices: n, triangles: mesh.indices.length / 3, buildMs: Math.round(performance.now() - t0)};
	return group;
};
