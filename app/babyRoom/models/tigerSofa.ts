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
	[0, y, z], [60, y, z], [92, y, z], [110, y + 5, z], [115, y + 26, z], [130, h - 63, z - 2],
	[138, h - 31, z - 5], [149, h - 9, z - 10], [170, h + 3, z - 16], [204, h + 2, z - 22], [231, h - 15, z - sweep],
];

const lower: Row[] = [
	apron(9, 6), apron(16, 2), apron(86, 0), apron(139, 0),
	[[0, 165, 252], [66, 165, 252], [100, 165, 251], [116, 165, 250], [129, 166, 249], [145, 170, 248], [160, 178, 246], [174, 188, 243], [189, 197, 238], [206, 202, 230], [222, 202, 220]],
	[[0, 196, 249], [68, 196, 249], [103, 196, 248], [119, 197, 247], [127, 203, 244], [141, 216, 240], [152, 240, 236], [166, 257, 232], [184, 268, 226], [206, 270, 216], [224, 265, 204]],
	[[0, 206, 218], [60, 206, 218], [92, 206, 218], [110, 210, 219], [116, 226, 220], [128, 259, 216], [135, 298, 207], [149, 316, 197], [175, 325, 189], [205, 323, 181], [229, 306, 165]],
	well(154, 208, 340, 36), well(51, 207, 340, 31), well(-33, 205, 331, 30),
	// Ease the arm into the curved lower edge of the fan, leaving a narrow reveal.
	[[0, 199, -58], [64, 199, -59], [96, 199, -61], [112, 203, -63], [117, 222, -68], [133, 262, -80], [143, 286, -88], [154, 305, -94], [173, 325, -102], [201, 337, -110], [230, 328, -116]],
];

// The back starts on the very same seat edge. The intermediate ribs fan out
// from the chair well before turning over the arched crown onto the reverse.
// The crown seen from the front is close to a half ellipse (exponent 1.9), fitted
// to the product photos: rounder at the shoulders than a squared-off box. The
// real chair stands taller than the product renders: top 496 mm.
const dome = (x: number, half: number, base: number, top: number): number =>
	base + (top - base) * (1 - (x / half) ** 1.9) ** (1 / 1.9);
const ARCH_X = [0, 48, 92, 128, 158, 181, 198, 211, 221, 228, 234];
const arch = (z: number, drop: number, end: number): Row => ARCH_X.map((x, i) =>
	[x, dome(x, 234, 320 - drop, 496 - drop), i < 6 ? z : i > 8 ? end : z + (end - z) * (i - 5) / 4]);
const FRONT_X = [0, 49, 90, 120, 151, 172, 191, 205, 216, 223, 232];
const FRONT_Z = [-126, -127, -129, -130, -132, -133, -135, -137, -139, -142, -146];
const brow: Row = FRONT_X.map((x, i) => [x, dome(x, 232, 320, 478), FRONT_Z[i]]);
const rear = (y: number, inset: number): Row => [
	[0, y, -249 + inset], [52, y, -249 + inset], [94, y, -248 + inset], [122, y, -246 + inset], [144, y, -243 + inset],
	[164, y, -238 + inset], [180, y, -232 + inset], [194, y, -225 + inset], [206, y, -216 + inset], [218, y, -205 + inset], [229 - inset * 0.7, y, -190 + inset],
];
const back: Row[] = [
	lower[10],
	[[0, 226, -62], [64, 226, -64], [95, 226, -66], [109, 229, -68], [115, 247, -73], [127, 280, -82], [137, 306, -90], [150, 328, -98], [170, 346, -106], [202, 353, -116], [230, 337, -131]],
	[[0, 345, -91], [60, 345, -93], [96, 341, -95], [116, 335, -95], [128, 332, -96], [140, 334, -98], [154, 348, -104], [172, 372, -113], [192, 378, -121], [215, 364, -130], [231, 334, -141]],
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

// All ribs across the fan follow one gently bowed front. Blend back into the
// loft only at the sewn perimeter and the crown, outside the embroidery.
const seat = loft(lower), backSurface = loft(back), sideSurface = loft(side, false);
const smooth = (t: number) => {
	const x = Math.min(1, Math.max(0, t));
	return x * x * (3 - 2 * x);
};
const head: Sample = (u, v) => {
	const [x, y, z] = backSurface(u, v);
	const bow = -57 - 0.24 * (y - 200) - 0.00053 * x * x - 0.00035 * (y - 310) ** 2;
	const weight = smooth(v) * smooth((10 - u) / 3.2) * smooth((4 - v) / 1.8);
	return [x, y, z + weight * (bow - z)];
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

// Pattern coordinates of the seat cover in mm: chord length along each grid row
// (across, from the centre line) and along each grid column (along, from the
// floor), on the mesh's own 1/8 grid. Distances on the leather stay true where
// the arm turns, so seams and stitches keep their size there.
const SEAT_GRID = 8;
// the orange covers the apron down to this row (model y ≈ 124, ~40 % of the front)
const APRON_V = 2.72;
type PatternPoint = [number, number];
interface SeatPattern {
	at: (u: number, v: number) => PatternPoint;   // eslint-disable-line no-unused-vars
	width: number;
	height: number;
}
const seatPattern = (): SeatPattern => {
	const n = 10 * SEAT_GRID + 1;
	const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
	const p = Array.from({length: n}, (_, j) => Array.from({length: n}, (_, i) => seat(i / SEAT_GRID, j / SEAT_GRID)));
	const A = p.map(row => row.map(() => 0)), L = p.map(row => row.map(() => 0));
	for (let j = 0; j < n; j++) {
		for (let i = 1; i < n; i++) {
			A[j][i] = A[j][i - 1] + dist(p[j][i], p[j][i - 1]);
			L[i][j] = L[i - 1][j] + dist(p[i][j], p[i - 1][j]);
		}
	}
	const at = (u: number, v: number): PatternPoint => {
		const x = Math.min(u * SEAT_GRID, n - 1 - 1e-9), y = Math.min(v * SEAT_GRID, n - 1 - 1e-9);
		const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
		const mix = (T: number[][]) => (T[j][i] * (1 - fx) + T[j][i + 1] * fx) * (1 - fy) + (T[j + 1][i] * (1 - fx) + T[j + 1][i + 1] * fx) * fy;
		return [mix(A), mix(L)];
	};
	return {at, width: Math.ceil(Math.max(...A.map(r => r[n - 1]))), height: Math.ceil(Math.max(...L[n - 1]))};
};

// The orange cover's side seam, in pattern mm (across, along). It runs where the
// leather turns most sharply: first the corner between the arm's front and its
// inner wall (surface normal halfway between +z and −x), then back along the
// crest between the inner wall and the arm top (halfway between −x and +y).
// Derived from the surface, so it follows any change of the arm's shape.
const seatNormal = (u: number, v: number): Point => {
	const h = 1e-3, p = seat(u, v), pu = seat(u + h, v), pv = seat(u, v + h);
	const a = [pu[0] - p[0], pu[1] - p[1], pu[2] - p[2]], b = [pv[0] - p[0], pv[1] - p[1], pv[2] - p[2]];
	const n: Point = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
	const l = Math.hypot(...n);
	return [n[0] / l, n[1] / l, n[2] / l];
};
// first t in [from, to] where f changes sign in the given direction (+1: rising)
// eslint-disable-next-line no-unused-vars -- parameter in a type signature
const crossing = (f: (t: number) => number, from: number, to: number, dir: number): number => {
	let t = from, prev = f(t);
	for (t += 0.01; t <= to; t += 0.01) {
		const cur = f(t);
		if (prev * dir < 0 && cur * dir >= 0)
			return t - 0.01 * cur / (cur - prev);
		prev = cur;
	}
	return to;
};
// solve by bisection for t in [lo, hi] with f(t) = 0, f increasing
// eslint-disable-next-line no-unused-vars -- parameter in a type signature
const bisect = (f: (t: number) => number, lo: number, hi: number): number => {
	for (let k = 0; k < 40; k++) {
		const mid = (lo + hi) / 2;
		if (f(mid) < 0)
			lo = mid;
		else
			hi = mid;
	}
	return (lo + hi) / 2;
};
// the (u, v) on the apron and arm front whose model point has this x and y
const onApron = (x: number, y: number): [number, number] => {
	const uAt = (v: number) => bisect(u => seat(u, v)[0] - x, 0, 8);
	const v = bisect(t => seat(uAt(t), t)[1] - y, 0, 7);
	return [uAt(v), v];
};
const coverSeam = (at: SeatPattern["at"]): PatternPoint[] => {
	const facing = Math.sign(seatNormal(1, 3)[2]);   // the seat front faces +z
	const n = (u: number, v: number) => seatNormal(u, v).map(c => c * facing);
	const corner: [number, number][] = [];
	for (let u = 4; u <= 6.25 + 1e-9; u += 0.25)
		corner.push([u, crossing(t => n(u, t)[2] + n(u, t)[0], 4.5, 8, -1)]);   // front → inner wall
	// Up the apron and the whole arm front the seam is one straight line, ending at
	// the arm's top front corner (u 6.25), where it turns back along the crest.
	// Its lean is fitted to the straight part of the corner (u 5.5–6.25, ≈ 0.17);
	// lower down the corner search lands on the seat's front roll and drifts
	// inward, which kinked the seam, so those points are replaced by the line.
	const arm = corner.slice(6).map(c => seat(...c));
	const my = arm.reduce((t, q) => t + q[1], 0) / arm.length, mx = arm.reduce((t, q) => t + q[0], 0) / arm.length;
	const lean = arm.reduce((t, q) => t + (q[0] - mx) * (q[1] - my), 0) / arm.reduce((t, q) => t + (q[1] - my) ** 2, 0);
	const top = arm[arm.length - 1], bottom = seat(0, APRON_V)[1];
	const out: PatternPoint[] = [];
	for (let k = 0; k <= 16; k++) {
		const y = bottom + (top[1] - bottom) * k / 16;
		out.push(at(...onApron(top[0] - lean * (top[1] - y), y)));
	}
	for (let v = 6.5; v <= 10 + 1e-9; v += 0.25) {
		const u = crossing(t => n(t, v)[1] + n(t, v)[0], 3, 9.5, 1);    // inner wall → arm top
		out.push(at(u, v));
	}
	return out;
};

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
// 1 in the seat well, fading to 0 by the arm's crest (u 3.5 → 5.5): the crease
// where the seat meets the back is shaded, the smooth arm top running into the
// back is not.
const inWell = (u: number) => 1 - smooth((u - 3.5) / 2);
const seatShadow = (u: number, v: number, [, y]: Point) => {
	const well = Math.min(1, Math.max(0, (v - 4) / 2));
	// Broad occlusion from the arm, not a dark crease along the bend.
	const arm = Math.exp(-(((u - 3.4) / 2.4) ** 2));
	return ground(y) * (1 - 0.23 * well * arm)
		* (1 - 0.65 * falloff((10 - v) / 0.85) * inWell(u)) * (1 - 0.12 * falloff((10 - u) / 0.2));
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
		return [126 + x + 0.18 * y, 460 + y - 0.31 * x, -183 + depth - 0.08 * x - 0.003 * y * y + 0.001 * x * x];
	};
	return patch(12, 8, flap, (u, v) => {
		const r = v < 3 ? 0.495 : spline(section, v, false)[0] * 0.49;
		return [0.5 + r * Math.cos(Math.PI * u / 6), 0.5 + r * Math.sin(Math.PI * u / 6)];
	}, (u, v, [, y]) => 1 - 0.3 * falloff((v - 5) / 0.7) - 0.33 * falloff((y - 463) / 18));
};

export const createTigerSofa = (): THREE.Group => {
	const start = performance.now();
	const group = new THREE.Group();
	group.name = "tiger-sofa";
	const pattern = seatPattern();
	const seatUV: UV = (u, v) => {
		const [a, l] = pattern.at(u, v);
		return [a / pattern.width, l / pattern.height];
	};
	const coverSide = coverSeam(pattern.at);
	// Carry the outside topstitch round the end of the arm to the inner seam.
	const edge = Array.from({length: 10 * SEAT_GRID + 1}, (_, j) => pattern.at(10, j / SEAT_GRID));
	const join = coverSide[coverSide.length - 1];
	for (let u = 10 - 1 / SEAT_GRID; u > 0 && pattern.at(u, 10)[0] > join[0]; u -= 1 / SEAT_GRID)
		edge.push(pattern.at(u, 10));
	edge.push(join);
	const fabrics = upholstery(Array.from({length: 101}, (_, i) => seat(10, i / 10)), {
		width: pattern.width, height: pattern.height, bottom: pattern.at(0, APRON_V)[1], side: coverSide, edge,
	});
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
			(u, v) => (1 - 0.55 * falloff(v / 0.78) * inWell(u)) * (1 - 0.16 * falloff((u - 4) / 2) * falloff(v / 2) * inWell(u)));
		add("face", face, fabrics.face, s);
		add("back", reverse, fabrics.back, s);
	}
	const outline = footprint();
	add("foot", foot(outline), fabrics.foot);
	group.add(contact(outline));
	group.userData = {buildMs: Math.round(performance.now() - start)};
	return group;
};
