import * as THREE from "three";
import {box, Finishes, mesh, rod, tube, XYZ} from "./rockerParts";


// Local coordinates in the backrest hinge frame: +Y towards the head, +Z
// towards the child. The plastic shell and the wrap share a dished surface.
const half = 186, cols = 80, rows = 28;
const height = (u: number) => 399 - 29 * u * u - 79 * (1 - Math.sqrt(Math.max(0, 1 - u ** 8)));
const depth = (x: number, y: number) => {
	const u = x / half;
	return -18 - 11 * Math.sin(Math.PI * y / 400) + 47 * u ** 2 + (115 - y * 0.19) * u ** 6;
};

// The upper outline is a single U from the left hip to the right. Inset a
// second U along the back of the shell for the folded and sewn return edge.
const perimeter = (inset: number): XYZ[] => {
	const points: XYZ[] = [];
	const push = (u: number, y: number) => {
		const x = u * (half - inset);
		points.push([x, y, depth(x, y)]);
	};
	for (let j = 0; j < rows; j++)
		push(-1, (height(1) - inset) * j / rows);
	for (let i = 0; i <= cols; i++) {
		const u = -Math.cos(Math.PI * i / cols);
		push(u, height(u) - inset);
	}
	for (let j = rows - 1; j >= 0; j--)
		push(1, (height(1) - inset) * j / rows);
	return points;
};

const shellFace = (back: THREE.Group, f: Finishes, rear: boolean) => {
	const geo = new THREE.PlaneGeometry(1, 1, cols, rows);
	const pos = geo.attributes.position;
	for (let i = 0; i <= cols; i++) {
		const u = -Math.cos(Math.PI * i / cols), x = half * u;
		for (let j = 0; j <= rows; j++) {
			const y = height(u) * (1 - j / rows);
			pos.setXYZ(j * (cols + 1) + i, rear ? -x : x, y, depth(x, y) + (rear ? -8 : 3));
		}
	}
	geo.computeVertexNormals();
	mesh(back, rear ? f.porcelain : f.leather, geo);
};

const wrap = (back: THREE.Group, f: Finishes) => {
	const rim = perimeter(0);
	// Profile of the binding: over the lip, down the outside edge, then
	// ~40 mm onto the rear face. No solid grey bolster behind the liner.
	const profile = [[4, 2], [0, 4], [-3, 2], [-4, -2], [-3, -8], [0, -11], [5, -12],
		[10, -12], [15, -12], [20, -12], [25, -12], [30, -12], [35, -12], [40, -11], [41, -8]];
	const geo = new THREE.PlaneGeometry(1, 1, rim.length - 1, profile.length - 1);
	for (const [j, [inset, offset]] of profile.entries()) {
		const line = perimeter(inset);
		for (const [i, [x, y, z]] of line.entries())
			geo.attributes.position.setXYZ(j * line.length + line.length - 1 - i, x, y, z + offset);
	}
	geo.computeVertexNormals();
	mesh(back, f.leather, geo);
	for (const [inset, offset] of [[3, -12], [37, -12]]) {
		const seam = perimeter(inset).map(([x, y, z]): XYZ => [x, y, z + offset]);
		tube(back, f.welt, seam, 1.3, 200);
	}
};

const fittings = (back: THREE.Group, f: Finishes) => {
	for (const s of [-1, 1]) {
		// Two shoulder-height slots, clip and webbing tail, visible from behind.
		for (const y of [244, 300]) {
			const x = s * 62, z = depth(x, y) - 8;
			const boss = box(back, f.trim, [x, y, z - 1], [41, 26, 6], 3);
			boss.rotation.y = -s * 0.14;
			box(back, f.gasket, [x, y, z - 4.5], [31, 6, 2], 1).rotation.y = boss.rotation.y;
			for (const side of [-1, 1])
				rod(back, f.steel, [x + side * 11, y - 9, z], [x + side * 11, y - 9, z - 5], 1.5);
			if (y === 300) {
				box(back, f.tape, [x, y, z - 11], [26, 4, 18], 1.5);
				box(back, f.porcelain, [x, y, z - 21], [37, 11, 5], 2);
			}
		}
		const x = 118 * s, y = 49, z = depth(x, y) - 9;
		box(back, f.gasket, [x, y, z], [6, 35, 3], 1).rotation.y = -0.45 * s;
		box(back, f.trim, [x - 26 * s, y, z - 14], [22, 32, 12], 3).rotation.y = -0.27 * s;
	}
	// Close the lower return where it turns into the hip hinge.
	const bottom = new THREE.PlaneGeometry(1, 1, cols, 1);
	for (let i = 0; i <= cols; i++) {
		const x = -half * Math.cos(Math.PI * i / cols);
		bottom.attributes.position.setXYZ(i, x, 0, depth(x, 0) + 3);
		bottom.attributes.position.setXYZ(cols + 1 + i, x, 0, depth(x, 0) - 8);
	}
	bottom.computeVertexNormals();
	mesh(back, f.porcelain, bottom);
	box(back, f.porcelain, [0, 179, -43], [61, 43, 19], 6);
	box(back, f.trim, [0, 177, -53], [39, 8, 3], 1.4);
};

export const makeBack = (back: THREE.Group, f: Finishes) => {
	shellFace(back, f, true);
	shellFace(back, f, false);
	wrap(back, f);
	fittings(back, f);
};
