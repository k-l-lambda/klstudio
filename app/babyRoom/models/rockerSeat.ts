import * as THREE from "three";
import {batch, box, Finishes, group, loft, mesh, oval, rad, rod, Section, SLICES, surface, tube, XYZ} from "./rockerParts";
import {BACK} from "../chairDimensions";
import {makeBack} from "./rockerShell";


// Form a hard curved pan and a thin fitted slipcover from the same sections.
// Near the hinge the sides rise into cheeks supporting the backrest.
const pan = (seat: THREE.Group, f: Finishes) => {
	const profile = [
		[366, 352, 87, 4], [347, 347, 115, 6], [302, 340, 146, 9], [235, 334, 166, 12],
		[170, 332, 175, 25], [127, 332, 181, 61], [65, 332, 187, 108], [0, 333, 188, 121],
		[-53, 338, 187, 84], [-92, 346, 165, 25],
	];
	const sides = 64;
	const spine = new THREE.CatmullRomCurve3(profile.map(([z, y, width]) => new THREE.Vector3(z, y, width)));
	const wall = new THREE.CatmullRomCurve3(profile.map(([z, , , rise]) => new THREE.Vector3(z, rise, 0)));
	const rows = (profile.length - 1) * 5;
	const shape = new THREE.PlaneGeometry(1, 1, sides, rows);
	const pos = shape.attributes.position;
	const edges: XYZ[][] = [[], []];
	for (let i = 0; i <= rows; i++) {
		const {x: z, y, z: width} = spine.getPoint(i / rows);
		const rise = wall.getPoint(i / rows).y;
		for (let j = 0; j <= sides; j++) {
			const u = Math.sin((j / sides - 0.5) * Math.PI);
			const h = y + rise * (0.22 * u * u + 0.78 * u ** 8);
			pos.setXYZ(i * (sides + 1) + sides - j, width * u, h, z);
			if (j === 0 || j === sides)
				edges[j ? 1 : 0].push([width * u, h, z]);
		}
	}
	shape.computeVertexNormals();
	mesh(seat, f.leather, shape);
	const underside = shape.clone();
	const shell = f.porcelain.clone();
	shell.side = THREE.DoubleSide;
	mesh(seat, shell, underside.translate(0, -16, 0));
	for (const row of [0, rows]) {
		const end = new THREE.PlaneGeometry(1, 1, sides, 1);
		for (let j = 0; j <= sides; j++) {
			const k = row * (sides + 1) + j;
			end.attributes.position.setXYZ(j, pos.getX(k), pos.getY(k), pos.getZ(k));
			end.attributes.position.setXYZ(sides + 1 + j, pos.getX(k), pos.getY(k) - 16, pos.getZ(k));
		}
		end.computeVertexNormals();
		mesh(seat, shell, end);
	}
	for (const line of edges) {
		tube(seat, f.porcelain, line.map(([x, y, z]) => [x, y - 12, z]), 12, 64);
		tube(seat, f.leather, line, 6, 64);
		tube(seat, f.welt, line.map(([x, y, z]) => [x * 1.025, y - 3, z]), 1.6, 64);
	}
	box(seat, f.porcelain, [0, 317, -35], [316, 29, 119], 13);
	for (const side of [-1, 1]) {
		const y = BACK.y * 1000, z = BACK.z * 1000;
		rod(seat, f.porcelain, [side * 155, y, z], [side * 198, y, z], 30);
		rod(seat, f.trim, [side * 198, y, z], [side * 201, y, z], 22);
		rod(seat, f.steel, [side * 201, y, z], [side * 203, y, z], 5);
	}
};

const cushions = (seat: THREE.Group, f: Finishes) => {
	const insert = loft(seat, f.ivory, [
		[0, 354, 230, 58, 7], [0, 355, 211, 110, 19], [0, 352, 176, 136, 21], [0, 351, 114, 144, 21],
		[0, 351, 44, 143, 21], [0, 357, -28, 141, 22], [0, 422, -83, 144, 24], [0, 519, -141, 155, 26],
		[0, 580, -183, 152, 26], [0, 606, -201, 142, 24], [0, 622, -212, 107, 19], [0, 629, -217, 64, 11], [0, 630, -218, 12, 3],
	], 0.58, 18);
	// Sew the inset welt onto the actual face of the pad, not a plane in front
	// of it. Paired paths converge as the headrest rounds off at the top.
	for (const s of [-1, 1]) {
		tube(seat, f.piping, [[0, 354, 230], [77 * s, 355, 225], [122 * s, 358, 202], [141 * s, 366, 157], [144 * s, 368, 100]], 2);
		const line: XYZ[] = [];
		const pos = insert.geometry.attributes.position;
		for (let row = 8; row < pos.count / SLICES - 6; row++) {
			const i = row * SLICES + SLICES / 4 - s * 4;
			line.push([pos.getX(i), pos.getY(i), pos.getZ(i)]);
		}
		tube(seat, f.piping, line, 1.3, 80);
		loft(seat, f.ivory, [[117 * s, 369, 195, 9, 6], [128 * s, 375, 151, 16, 16], [128 * s, 381, 80, 18, 17], [126 * s, 388, 0, 15, 13], [124 * s, 397, -19, 6, 6]], 0.8);
	}
};

const shoulders = (seat: THREE.Group, f: Finishes) => {
	for (const s of [-1, 1]) {
		box(seat, f.welt, [60 * s, 574, -152], [48, 8, 13], 3).rotation.x = rad(-34);
		const strap: Section[] = [
			[62 * s, 574, -170, 16, 4], [62 * s, 579, -130, 16, 4], [60 * s, 548, -103, 16, 3],
			[50 * s, 510, -64, 16, 3], [35 * s, 477, -14, 15, 3], [20 * s, 452, 45, 15, 3],
		];
		loft(seat, f.tape, strap, 0.3);
		loft(seat, f.leather, [[61 * s, 564, -120, 20, 7], [60 * s, 553, -106, 28, 10],
			[54 * s, 521, -75, 29, 11], [42 * s, 494, -38, 28, 11], [40 * s, 490, -30, 24, 7]], 0.55, 2);
		box(seat, f.porcelain, [62 * s, 566, -111], [48, 20, 11], 3).rotation.x = rad(-34);
		box(seat, f.tape, [62 * s, 570, -104], [31, 4, 5], 1);
	}
};

const harness = (seat: THREE.Group, f: Finishes) => {
	for (const s of [-1, 1]) {
		const belt = group(seat, "waist-strap", 0, 0, 0);
		belt.rotation.z = -s * Math.PI / 2;
		loft(belt, f.tape, [[-s * 444, 20, 38, 15, 4], [-s * 433, 62, 34, 16, 4],
			[-s * 423, 98, 20, 16, 3], [-s * 413, 172, -8, 16, 4]], 0.35);
		box(seat, f.porcelain, [s * 35, 444, 41], [16, 32, 9], 3).rotation.x = rad(-37);
	}
	loft(seat, f.tape, [[0, 367, 159, 18, 4], [0, 402, 135, 17, 4], [0, 430, 83, 17, 3], [0, 444, 42, 16, 4]], 0.35);
	const buckle = group(seat, "buckle", 0, 444, 52);
	buckle.rotation.x = rad(-43);
	box(buckle, f.porcelain, [0, 0, 0], [65, 46, 14], 7);
	oval(buckle, f.trim, [0, 0, 7], [15, 15, 3]);
	oval(buckle, f.porcelain, [0, 0, 9], [12, 12, 3]);
	rod(seat, f.porcelain, [0, 356, 170], [0, 450, 161], 35, 23);
	oval(seat, f.porcelain, [0, 448, 161], [23, 12, 23]).rotation.x = rad(-7);
};

const seatHardware = (seat: THREE.Group, f: Finishes) => {
	// Raised white lip at the foot end, and the moulded side brackets.
	const cap = loft(seat, f.porcelain, [
		[0, 337, 384, 96, 6], [0, 343, 384, 104, 12], [0, 368, 383, 99, 12],
		[0, 390, 381, 85, 12], [0, 405, 378, 57, 10], [0, 410, 377, 31, 7], [0, 411, 377, 7, 3],
	], 0.44);
	const pos = cap.geometry.attributes.position;
	for (let i = 0; i < pos.count; i++)
		pos.setZ(i, pos.getZ(i) - 0.0021 * pos.getX(i) ** 2);
	cap.geometry.computeVertexNormals();
	for (const s of [-1, 1]) {
		const pivot = group(seat, "seat-pivot", s * 210, 462, -3);
		loft(pivot, f.porcelain, [[-21 * s, -132, 58, 15, 19], [-22 * s, -110, 40, 18, 45],
			[-20 * s, -68, 12, 18, 36], [-16 * s, -10, -3, 20, 39], [-16 * s, 17, 0, 17, 26]], 0.41);
		box(pivot, f.trim, [-29 * s, -118, -24], [34, 57, 176], 16).rotation.x = rad(11);
		rod(pivot, f.trim, [-18 * s, 0, 0], [20 * s, 0, 0], 30);
		oval(pivot, f.porcelain, [20 * s, 0, 0], [17, 31, 31]);
		rod(pivot, f.steel, [36 * s, 0, 0], [38 * s, 0, 0], 4);
		box(pivot, f.porcelain, [-6 * s, 30, 58], [47, 49, 154], 16).rotation.x = -0.065;
		box(pivot, f.button, [-6 * s, 57, 55], [16, 6, 26], 3);
		for (const z of [31, 90])
			rod(pivot, f.steel, [17 * s, 29, z], [19 * s, 29, z], 3.5);
		oval(seat, f.trim, [s * 161, 332, 204], [17, 23, 29]);
		oval(seat, f.button, [s * 175, 332, 204], [6, 15, 15]);
	}
};

// The liner spans the joint: rotate only the back portion, feathering the
// change through the lumbar fold. Always start from the unmodified vertices.
const flexLiner = (soft: THREE.Group, back: THREE.Group) => {
	const patches: {geo: THREE.BufferGeometry, points: THREE.BufferAttribute, weights: number[]}[] = [];
	const parts: THREE.Mesh[] = [];
	soft.updateMatrixWorld(true);
	const inverse = soft.matrixWorld.clone().invert();
	soft.traverse(o => {
		if ((o as THREE.Mesh).isMesh)
			parts.push(o as THREE.Mesh);
	});
	for (const m of parts) {
		const geo = m.geometry;
		// Each unbatched part may still have its own local frame.
		geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, m.matrixWorld));
		if (m.parent !== soft)
			soft.add(m);
		m.position.set(0, 0, 0);
		m.quaternion.identity();
		m.scale.setScalar(1);
		const points = geo.attributes.position.clone();
		const weights = Array.from({length: points.count}, (_, i) => {
			const t = THREE.MathUtils.clamp((28 - points.getZ(i)) / 124, 0, 1);
			return t * t * (3 - 2 * t);
		});
		patches.push({geo, points, weights});
	}
	return (degrees: number) => {
		back.rotation.x = rad(90 - degrees);
		const delta = rad(BACK.neutral - degrees);
		for (const {geo, points, weights} of patches) {
			const pos = geo.attributes.position;
			for (let i = 0; i < points.count; i++) {
				const angle = delta * weights[i], c = Math.cos(angle), s = Math.sin(angle);
				const y = points.getY(i) - back.position.y, z = points.getZ(i) - back.position.z;
				pos.setXYZ(i, points.getX(i), back.position.y + y * c - z * s, back.position.z + y * s + z * c);
			}
			pos.needsUpdate = true;
			geo.computeVertexNormals();
			geo.computeBoundingSphere();
		}
	};
};

// The toy bar folds on its own pair of lower pins. The hangers hang under
// gravity rather than rotating upside down with the bar.
export const makeSeat = (seat: THREE.Group, f: Finishes) => {
	pan(seat, f);
	seatHardware(seat, f);
	harness(seat, f);
	batch(seat);
	const back = group(seat, "backrest", 0, BACK.y * 1000, BACK.z * 1000);
	makeBack(back, f);
	batch(back);
	const soft = group(seat, "liner-and-harness");
	cushions(soft, f);
	shoulders(soft, f);
	batch(soft);
	const recline = flexLiner(soft, back);
	recline(BACK.neutral);
	const bar = group(seat, "toy-bar", 0, 494, 122);
	const points: XYZ[] = [];
	for (let i = 0; i <= 24; i++) {
		const t = Math.PI * i / 24, rise = Math.sin(t);
		points.push([-208 * Math.cos(t), 291 * rise, 167 * rise]);
	}
	tube(bar, f.arch, points, 14.5, 64);
	const aqua = surface("#97d6df", 0.94), lemon = surface("#f7df8e", 0.91), ink = surface("#756947");
	const hangers = [-1, 1].map(s => {
		rod(bar, f.button, [s * 188, 0, 0], [s * 219, 0, 0], 22);
		oval(bar, f.arch, [s * 220, 0, 0], [9, 21, 21]);
		const x = s * 79, h = Math.sqrt(1 - (x / 208) ** 2);
		const toy = group(bar, "mobile", x, 291 * h, 167 * h);
		box(toy, f.arch, [0, -22, 0], [13, 39, 8], 3);
		rod(toy, f.porcelain, [0, -32, 0], [0, -77, 0], 2.8);
		toy.rotation.y = s * -0.36;
		if (s < 0) {
			oval(toy, lemon, [0, -102, -3], [38, 38, 29]);
			oval(toy, aqua, [0, -101, 6], [38, 38, 27]);
			for (const j of [-1, 1])
				tube(toy, ink, [[j * 20, -95, 28], [j * 14, -98, 31], [j * 9, -96, 32]], 1.4, 8);
			tube(toy, ink, [[-12, -111, 31], [0, -116, 31], [12, -110, 31]], 1.4, 10);
		}
		else {
			oval(toy, f.arch, [0, -101, 0], [28, 39, 25]);
			oval(toy, aqua, [0, -118, 9], [26, 23, 22]);
			oval(toy, surface("#d75746"), [-6, -94, 26], [6, 6, 6]);
			for (const j of [-1, 1]) {
				oval(toy, lemon, [j * 27, -98, 1], [14, 22, 7]).rotation.z = j * 0.55;
				oval(toy, f.ivory, [j * 11, -85, 21], [7, 7, 4]);
				oval(toy, ink, [j * 11, -86, 24], [2.1, 2.1, 2]);
			}
		}
		return toy;
	});
	return {bar, hangers, back, recline};
};
