// Half-size patterns mirrored at x=0. Control points in mm, +z towards the front.
// The sewn edge of the front runs up the corner, over the arm and into the head.
// It is also the boundary of the side gusset, not a line projected through the chair.
import * as THREE from "three";
import {upholstery} from "./tigerUpholstery";


type Point = [number, number, number];
type Row = Point[];
// The base rule treats parameters in TypeScript signatures as unused variables.
/* eslint-disable no-unused-vars */
type Sample = (u: number, v: number) => Point;
type UV = (u: number, v: number, p: Point) => [number, number];
type Shade = (u: number, v: number, p: Point) => number;
/* eslint-enable no-unused-vars */

// Sections across the apron, seat and arm roll. On the real chair the orange
// leather wraps continuously from the flat seat up the inside of each arm.
const apron = (y: number, inset: number): Row => [
	[0, y, 252 - inset], [66, y, 252 - inset], [100, y, 251 - inset], [116, y, 250 - inset], [128, y, 249 - inset],
	[145, y, 248 - inset], [160, y, 246 - inset], [174, y, 243 - inset], [188, y, 239 - inset], [205, y, 233 - inset], [222 - inset * 0.6, y, 222 - inset],
];

const well = (z: number, y: number, h: number, sweep: number): Row => [
	[0, y, z], [64, y, z], [100, y, z], [121, y + 5, z], [126, y + 26, z], [127, h - 63, z - 2],
	[133, h - 31, z - 5], [146, h - 9, z - 10], [168, h + 3, z - 16], [204, h + 2, z - 22], [231, h - 15, z - sweep],
];

const lower: Row[] = [
	apron(9, 6), apron(16, 2), apron(86, 0), apron(139, 0),
	[[0, 165, 252], [66, 165, 252], [100, 165, 251], [116, 165, 250], [129, 166, 249], [145, 170, 248], [160, 178, 246], [174, 188, 243], [189, 197, 238], [206, 202, 230], [222, 202, 220]],
	[[0, 198, 245], [68, 198, 245], [103, 198, 244], [119, 199, 244], [127, 204, 242], [141, 216, 240], [152, 240, 236], [166, 257, 232], [184, 268, 226], [206, 270, 216], [224, 265, 204]],
	[[0, 206, 212], [64, 206, 212], [98, 206, 212], [117, 210, 213], [123, 226, 215], [126, 259, 214], [132, 298, 206], [148, 316, 196], [174, 325, 189], [205, 323, 181], [229, 306, 165]],
	well(154, 208, 340, 36), well(51, 207, 340, 31), well(-33, 205, 336, 30),
	[[0, 199, -58], [68, 199, -59], [105, 199, -61], [124, 203, -63], [129, 222, -68], [131, 269, -82], [136, 289, -91], [148, 309, -100], [169, 322, -108], [201, 326, -116], [230, 315, -126]],
];

// The back starts on the very same seat edge. The intermediate ribs fan out
// from the chair well before turning over the arched crown onto the reverse.
// The crown seen from the front is close to a half ellipse (exponent 1.9), fitted
// to the product photos: rounder at the shoulders than a squared-off box.
const dome = (x: number, half: number, base: number, top: number): number =>
	base + (top - base) * (1 - (x / half) ** 1.9) ** (1 / 1.9);
const ARCH_X = [0, 48, 92, 128, 158, 181, 198, 211, 221, 228, 234];
const arch = (z: number, drop: number, end: number): Row => ARCH_X.map((x, i) =>
	[x, dome(x, 234, 320 - drop, 476 - drop), i < 6 ? z : i > 8 ? end : z + (end - z) * (i - 5) / 4]);
const FRONT_X = [0, 49, 90, 120, 151, 172, 191, 205, 216, 223, 232];
const FRONT_Z = [-126, -127, -129, -130, -132, -133, -135, -137, -139, -142, -146];
const brow: Row = FRONT_X.map((x, i) => [x, dome(x, 232, 320, 458), FRONT_Z[i]]);
const rear = (y: number, inset: number): Row => [
	[0, y, -249 + inset], [52, y, -249 + inset], [94, y, -248 + inset], [122, y, -246 + inset], [144, y, -243 + inset],
	[164, y, -238 + inset], [180, y, -232 + inset], [194, y, -225 + inset], [206, y, -216 + inset], [218, y, -205 + inset], [229 - inset * 0.7, y, -190 + inset],
];
const back: Row[] = [
	lower[10],
	[[0, 226, -62], [69, 226, -63], [101, 226, -65], [115, 229, -68], [119, 247, -74], [123, 280, -84], [133, 304, -92], [148, 322, -101], [170, 333, -111], [202, 337, -120], [230, 317, -135]],
	[[0, 345, -90], [60, 345, -92], [96, 341, -95], [116, 335, -96], [128, 332, -98], [140, 334, -101], [154, 348, -107], [172, 359, -114], [192, 364, -123], [215, 349, -132], [231, 319, -140]],
	brow,
	arch(-154, 0, -152), arch(-191, 2, -162), arch(-229, 23, -173),
	[[0, 419, -246], [49, 418, -246], [92, 414, -245], [126, 406, -243], [153, 393, -239], [174, 374, -234], [190, 353, -229], [203, 330, -221], [214, 304, -213], [222, 280, -203], [228, 260, -193]],
	rear(186, 0), rear(85, 0), rear(16, 2), rear(9, 6),
];

// Shared boundary controls (front, top, rear) of the side gusset. Split the
// long side into horizontal courses so the bottom welt follows its footprint.
const rim = lower.concat(back.slice(1));
const course = (i: number, y: number, inset: number): Row => [
	rim[i][10], [250 - inset, y, 197 - inset], [264 - inset, y, 152], [265 - inset, y, 93], [266 - inset, y, 12],
	[265 - inset, y, -40], [261 - inset, y, -86], [255 - inset, y, -120], [249 - inset, y, -144],
	[242 - inset, y, -162 + inset], [236 - inset, y, -178 + inset], rim[21 - i][10],
];
const side: Row[] = [
	course(0, 9, 6), course(1, 16, 2), course(2, 86, 0), course(3, 154, 0),
	[rim[4][10], [246, 230, 186], [259, 262, 140], [264, 277, 78], [264, 280, 5], [262, 279, -61],
		[256, 279, -98], [251, 280, -121], [247, 280, -137], [242, 279, -153], [236, 273, -173], rim[17][10]],
	rim.slice(5, 17).map(r => r[10]),
];

// Uniform cubic B-splines. Reflect the centreline; extrapolate other end
// controls so neighbouring patterns meet on the same curve, down to the mm.
const spline = (row: Row, t: number, mirror: boolean): Point => {
	const end = row.length - 1, i = Math.min(Math.floor(t), end - 1), f = t - i;
	const b = row[i], c = row[i + 1];
	const a = row[i - 1], d = row[i + 2];
	const wa = (1 - f) ** 3 / 6, wd = f ** 3 / 6;
	const wb = (4 - 6 * f * f + 3 * f ** 3) / 6, wc = 1 - wa - wb - wd;
	const out: Point = [0, 0, 0];
	for (let k = 0; k < 3; k++) {
		const left = a ? a[k] : mirror && k !== 0 ? c[k] : 2 * b[k] - c[k];
		const right = d ? d[k] : 2 * c[k] - b[k];
		out[k] = wa * left + wb * b[k] + wc * c[k] + wd * right;
	}
	return out;
};

const loft = (rows: Row[], mirror = true): Sample => (u, v) => {
	const start = Math.max(0, Math.floor(v) - 1);
	return spline(rows.slice(start, start + 4).map(row => spline(row, u, mirror)), v - start, false);
};

const seat = loft(lower), backSurface = loft(back), sideSurface = loft(side, false);
const head: Sample = (u, v) => {
	const p = backSurface(u, v);
	// A single bowed insert across the whole face. Fade into the sewn edges
	// to avoid a change of curvature where the ribs fan out at the shoulders.
	const [x, y, z] = p;
	const bow = -54 - 0.255 * (y - 200) - 0.00048 * x * x - 0.00035 * (y - 305) ** 2;
	const weight = Math.min(1, v, Math.max(0, 3 - v), Math.max(0, (7 - u) / 3));
	p[2] = z + (bow - z) * weight * weight * (3 - 2 * weight);
	return p;
};

// Carry the actual rim round the two corners of the gusset: the spline above
// runs through a corner, whereas the side pattern ends there and turns 90°.
const gusset: Sample = (u, v) => {
	if (u === 0)
		return seat(10, v);
	if (u === 11)
		return head(10, 11 - v);
	if (v === 5)
		return u < 5 ? seat(10, u + 5) : head(10, u - 5);
	return sideSurface(u, v);
};

const interpolate = (values: number[], t: number): number => {
	const i = Math.min(Math.floor(t), values.length - 2);
	return values[i] + (values[i + 1] - values[i]) * (t - i);
};

// Approximate flattened distances across and along the upholstery, in mm.
const across = [0, 68, 103, 119, 135, 166, 209, 264, 297, 332, 365];
const along = [0, 13, 76, 130, 158, 196, 240, 304, 406, 491, 518];
const seatUV: UV = (u, v) => [interpolate(across, u) / 365, interpolate(along, v) / 518];

const patch = (columns: number, rows: number, sample: Sample, uv: UV, shade: Shade): THREE.BufferGeometry => {
	const positions: number[] = [], coords: number[] = [], indices: number[] = [], colors: number[] = [];
	const steps = 8, width = columns * steps + 1;
	for (let j = 0; j <= rows * steps; ++j) {
		for (let i = 0; i < width; ++i) {
			const u = i / steps, v = j / steps, p = sample(u, v);
			positions.push(p[0] / 1000, p[1] / 1000, p[2] / 1000);
			coords.push(...uv(u, v, p));
			const ao = shade(u, v, p);
			colors.push(ao, ao, ao);
			if (i && j) {
				const k = j * width + i;
				indices.push(k - width - 1, k - width, k, k - width - 1, k, k - 1);
			}
		}
	}
	const geo = new THREE.BufferGeometry();
	geo.setIndex(indices);
	geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
	geo.setAttribute("uv", new THREE.Float32BufferAttribute(coords, 2));
	geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
	geo.computeVertexNormals();
	return geo;
};

const falloff = (x: number) => Math.exp(-Math.abs(x));
const ground = (y: number) => 1 - 0.4 * falloff(y / 29);
const seatShadow = (u: number, v: number, [, y]: Point) => {
	const well = Math.min(1, Math.max(0, (v - 4) / 2));
	// Broad occlusion from the arm, not a dark crease along the bend.
	const arm = Math.exp(-(((u - 3.4) / 2.4) ** 2));
	return ground(y) * (1 - 0.23 * well * arm)
		* (1 - 0.65 * falloff((10 - v) / 0.85)) * (1 - 0.12 * falloff((10 - u) / 0.2));
};

// The bottom band traces the actual three pattern edges, including their
// slightly different corner radii. Its lower lip is rolled under the chair.
const footprint = () => {
	const points: THREE.Vector2[] = [];
	for (let i = 0; i <= 248; i++) {
		const t = i / 8;
		const [x, , z] = t < 10 ? seat(t, 0) : t < 21 ? gusset(t - 10, 0) : head(31 - t, 11);
		points.push(new THREE.Vector2(x / 1000, -z / 1000));
	}
	return points.concat(points.slice(1, -1).reverse().map(p => new THREE.Vector2(-p.x, p.y)));
};

const foot = (points: THREE.Vector2[]): THREE.BufferGeometry => {
	const outline = new THREE.Shape(points);
	const geo = new THREE.ExtrudeGeometry(outline, {depth: 0.006, bevelThickness: 0.002, bevelSize: 0.001, bevelSegments: 4});
	geo.rotateX(-Math.PI / 2);
	geo.translate(0, 0.002, 0);
	return geo;
};

// Local contact occlusion complements the room's directional shadow. Draw from
// the footprint, so the narrow dark core still matches the rounded front corners.
const contact = (points: THREE.Vector2[]) => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 512;
	const ctx = canvas.getContext("2d")!;
	ctx.setTransform(644, 0, 0, -644, 256, 256);
	ctx.beginPath();
	for (const p of points)
		ctx.lineTo(p.x, p.y);
	ctx.closePath();
	ctx.fillStyle = "#fff";
	for (const blur of [54, 20, 6]) {
		ctx.shadowBlur = blur;
		ctx.shadowColor = "#ffffffb0";
		ctx.fill();
	}
	const mat = new THREE.MeshBasicMaterial({
		map: new THREE.CanvasTexture(canvas), color: 0x120903, transparent: true, opacity: 0.83,
		depthWrite: false, toneMapped: false,
	});
	const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), mat);
	mesh.name = "contact-shadow";
	mesh.rotation.x = -Math.PI / 2;
	mesh.position.y = 0.0003;
	mesh.renderOrder = 1;
	return mesh;
};

// Padded leather flaps: the profile turns around the free edge, then returns
// down the pink lining. Curl both sheets together and tuck them into the crown.
const ear = () => {
	const section: Row = [[0, -4, 0], [0.75, -4, 0], [0.99, -3, 0], [1.01, 0, 0], [0.99, 3, 0], [0.94, 3, 0], [0.92, 6, 0], [0.72, 9, 0], [0, 8, 0]];
	const flap: Sample = (u, v) => {
		const [r, depth] = spline(section, v, false);
		const a = Math.PI * u / 6;
		const x = 69 * r * Math.cos(a), y = 56 * r * Math.sin(a);
		return [126 + x + 0.18 * y, 455 + y - 0.31 * x, -183 + depth - 0.08 * x - 0.003 * y * y + 0.001 * x * x];
	};
	return patch(12, 8, flap, (u, v) => {
		const r = v < 3 ? 0.495 : spline(section, v, false)[0] * 0.49;
		return [0.5 + r * Math.cos(Math.PI * u / 6), 0.5 + r * Math.sin(Math.PI * u / 6)];
	}, (u, v, [, y]) => 1 - 0.3 * falloff((v - 5) / 0.7) - 0.33 * falloff((y - 458) / 18));
};

export const createTigerSofa = (): THREE.Group => {
	const start = performance.now();
	const group = new THREE.Group();
	group.name = "tiger-sofa";
	const fabrics = upholstery(Array.from({length: 101}, (_, i) => seat(10, i / 10)));
	const add = (name: string, geo: THREE.BufferGeometry, mat: THREE.Material, sign = 1) => {
		const mesh = new THREE.Mesh(geo, mat);
		mesh.name = name;
		mesh.scale.x = sign;
		group.add(mesh);
	};
	const base = patch(10, 10, seat, seatUV, seatShadow);
	const flank = patch(11, 5, gusset, (u, v, [, y, z]) => [(250 - z) / 500, y / 360], (u, v, [, y]) => ground(y));
	const reverse = patch(10, 7, (u, v) => head(u, 4 + v), (u, v) => [u / 10, v / 7], (u, v, [, y]) => ground(y));
	const flap = ear();
	for (const s of [-1, 1]) {
		add("ear", flap, fabrics.ear, s);
		add("seat", base, fabrics.seat, s);
		add("side", flank, fabrics.side, s);
		const face = patch(10, 4, head, (u, v, [x, y]) => [(240 + s * x) / 480, (y - 190) / 300],
			(u, v) => (1 - 0.55 * falloff(v / 0.78)) * (1 - 0.16 * falloff((u - 4) / 2) * falloff(v / 2)));
		add("face", face, fabrics.face, s);
		add("back", reverse, fabrics.back, s);
	}
	const outline = footprint();
	add("foot", foot(outline), fabrics.foot);
	group.add(contact(outline));
	group.userData = {buildMs: Math.round(performance.now() - start)};
	return group;
};
