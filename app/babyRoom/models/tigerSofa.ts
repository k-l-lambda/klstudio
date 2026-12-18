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
	[0, y, 231 - inset], [66, y, 230 - inset], [100, y, 227 - inset], [116, y, 226 - inset], [128, y, 225 - inset],
	[145, y, 224 - inset], [160, y, 223 - inset], [174, y, 222 - inset], [188, y, 220 - inset], [209, y, 217 - inset], [229 - inset * 0.4, y, 207 - inset],
];

const well = (z: number, y: number, h: number, sweep: number): Row => [
	[0, y, z], [60, y, z], [92, y, z], [110, y + 5, z], [118, y + 26, z], [135, h - 63, z - 2],
	[145, h - 31, z - 5], [156, h - 9, z - 10], [174, h + 3, z - 16], [202, h + 2, z - 22], [229, h - 11, z - sweep],
];

const lower: Row[] = [
	apron(17, 4), apron(24, 1), apron(86, 0), apron(139, 0),
	[[0, 165, 231], [66, 165, 230], [100, 165, 227], [116, 165, 226], [129, 166, 225], [145, 170, 224], [160, 178, 223], [174, 188, 222], [189, 197, 220], [209, 202, 216], [228, 202, 206]],
	[[0, 196, 228], [68, 196, 227], [103, 196, 224], [119, 197, 223], [134, 204, 222], [153, 216, 220], [168, 240, 217], [178, 257, 214], [189, 270, 211], [208, 270, 205], [227, 265, 193]],
	[[0, 206, 197], [60, 206, 196], [92, 206, 194], [110, 210, 194], [125, 226, 194], [143, 259, 192], [151, 298, 185], [161, 316, 177], [179, 325, 171], [204, 323, 165], [227, 306, 151]],
	well(137, 208, 340, 36), well(46, 207, 341, 31), well(-33, 205, 337, 30),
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
	rear(186, 0), rear(85, 0), rear(24, 1), rear(17, 4),
];

// Shared boundary controls (front, top, rear) of the side gusset. Split the
// long side into horizontal courses so the bottom welt follows its footprint.
const rim = lower.concat(back.slice(1));
const course = (i: number, y: number, inset: number): Row => [
	rim[i][10], [249 - inset, y, 192 - inset], [256 - inset, y, 154], [258 - inset, y, 93], [259 - inset, y, 12],
	[258 - inset, y, -40], [254 - inset, y, -86], [250 - inset, y, -120], [246 - inset, y, -144],
	[242 - inset, y, -162 + inset], [236 - inset, y, -178 + inset], rim[21 - i][10],
];
const side: Row[] = [
	course(0, 17, 4), course(1, 24, 1), course(2, 86, 0), course(3, 154, 0),
	[rim[4][10], [247, 234, 181], [254, 267, 138], [256, 282, 78], [256, 289, 5], [254, 286, -61],
		[252, 282, -98], [249, 282, -121], [246, 281, -137], [242, 279, -153], [236, 273, -173], rim[17][10]],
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
// The centre of the orange cover reaches y ≈ 120 mm before turning up to the arms.
const APRON_V = 2.65;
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

// The zipper is sewn *between* two purple panels. Follow the actual apron,
// side and back edges so neither the tape nor the bottom can clip the shell.
const footprint = () => {
	const points: THREE.Vector2[] = [];
	for (let i = 0; i <= 248; i++) {
		const t = i / 8;
		const [x, , z] = t < 10 ? seat(t, 0) : t < 21 ? gusset(t - 10, 0) : head(31 - t, 11);
		points.push(new THREE.Vector2(x / 1000, -z / 1000));
	}
	return points.concat(points.slice(1, -1).reverse().map(p => new THREE.Vector2(-p.x, p.y)));
};

// Section coordinates: inset and height in mm. The perimeter is in (x, -z),
// counter-clockwise. A final flat ring shares its vertices with the bottom fan.
const hem = (points: THREE.Vector2[], tape: boolean): THREE.BufferGeometry => {
	const section = tape
		? [[0.5, 8], [0, 9], [0, 11.5], [-0.5, 12.5], [0, 13.5], [0, 16], [0, 17]]
		: [[12, 0], [8, 0], [4, 1.3], [1.5, 3.4], [0.4, 6], [0.5, 8]];
	const n = points.length;
	const lengths = [0];
	for (let i = 0; i < n; i++)
		lengths.push(lengths[i] + points[i].distanceTo(points[(i + 1) % n]));
	const repeats = Math.round(lengths[n] / 0.064);
	const positions: number[] = [], coords: number[] = [], indices: number[] = [], colors: number[] = [];
	for (let i = 0; i <= n; i++) {
		const p = points[i % n];
		const tangent = points[(i + 1) % n].clone().sub(points[(i + n - 1) % n]).normalize();
		for (const [j, [inset, y]] of section.entries()) {
			const x = p.x - tangent.y * inset / 1000, z = -p.y - tangent.x * inset / 1000;
			positions.push(x, y / 1000, z);
			if (tape)
				coords.push(repeats * lengths[i] / lengths[n], (y - 8) / 9);
			else
				coords.push(0.5 + x / 0.54, 0.5 + z / 0.54);
			const ao = tape ? 0.88 : 0.84 + 0.16 * smooth(inset / 12);
			colors.push(ao, ao, ao);
			if (i && j) {
				const k = i * section.length + j, prev = k - section.length;
				indices.push(prev - 1, k - 1, k, prev - 1, k, prev);
			}
		}
	}
	if (!tape) {
		const centre = positions.length / 3;
		positions.push(0, 0, 0);
		coords.push(0.5, 0.5);
		colors.push(1, 1, 1);
		for (let i = 0; i < n; i++)
			indices.push(centre, (i + 1) * section.length, i * section.length);
	}
	const geo = new THREE.BufferGeometry();
	geo.setIndex(indices);
	geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
	geo.setAttribute("uv", new THREE.Float32BufferAttribute(coords, 2));
	geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
	geo.computeVertexNormals();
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
		// The two deformable ear meshes cannot share a position buffer.
		add("ear", s < 0 ? flap : flap.clone(), fabrics.ear, s);
		add("seat", base, fabrics.seat, s);
		add("side", flank, fabrics.side, s);
		const face = patch(10, 4, head, (u, v, [x, y]) => [(240 + s * x) / 480, (y - 190) / 300],
			(u, v) => (1 - 0.55 * falloff(v / 0.78) * inWell(u)) * (1 - 0.16 * falloff((u - 4) / 2) * falloff(v / 2) * inWell(u)));
		add("face", face, fabrics.face, s);
		add("back", reverse, fabrics.back, s);
	}
	const outline = footprint();
	add("zipper-tape", hem(outline, true), fabrics.zipper);
	add("bottom-leather", hem(outline, false), fabrics.back);
	group.add(contact(outline));
	group.userData = {buildMs: Math.round(performance.now() - start)};
	return group;
};
