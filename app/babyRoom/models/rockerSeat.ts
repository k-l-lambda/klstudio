import * as THREE from "three";
import {box, Finishes, group, loft, oval, rad, rod, Section, SLICES, surface, tube, XYZ} from "./rockerParts";


// From the rounded foot end, over the knee roll, to the reclined headrest.
// The shell, outer cushion and removable insert have different sewn outlines.
const cushions = (seat: THREE.Group, f: Finishes) => {
	loft(seat, f.porcelain, [
		[0, 349, 375, 89, 7], [0, 346, 361, 109, 14], [0, 331, 304, 143, 16],
		[0, 318, 213, 164, 19], [0, 318, 88, 176, 21], [0, 322, -42, 173, 22],
		[0, 358, -109, 171, 18], [0, 474, -190, 174, 16], [0, 604, -269, 167, 14],
		[0, 642, -288, 121, 12], [0, 658, -294, 44, 5],
	], 0.45, 12);
	loft(seat, f.linen, [
		[0, 357, 373, 92, 6], [0, 354, 345, 115, 15], [0, 345, 293, 144, 17],
		[0, 342, 207, 165, 20], [0, 342, 98, 171, 21], [0, 347, -8, 177, 22],
		[0, 380, -78, 185, 21], [0, 487, -155, 191, 20], [0, 580, -219, 196, 20],
		[0, 632, -256, 183, 18], [0, 660, -273, 132, 17], [0, 674, -282, 57, 11], [0, 676, -283, 6, 2],
	], 0.55, 19);
	// Separate overstuffed bolsters, with a darker seam round the outer edge.
	for (const s of [-1, 1]) {
		loft(seat, f.linen, [
			[163 * s, 388, 142, 24, 13], [164 * s, 394, 121, 31, 35], [166 * s, 412, 42, 33, 53],
			[171 * s, 452, -50, 33, 52], [174 * s, 515, -123, 34, 52], [178 * s, 595, -190, 31, 38],
			[163 * s, 628, -231, 28, 26], [130 * s, 646, -252, 25, 14], [107 * s, 651, -260, 10, 10],
		], 0.73, 3);
		tube(seat, f.welt, [[181 * s, 369, 127], [194 * s, 386, 50], [202 * s, 440, -54],
			[206 * s, 513, -122], [208 * s, 596, -193], [186 * s, 637, -233]], 2.2);
		tube(seat, f.welt, [[139 * s, 388, 141], [157 * s, 377, 145], [181 * s, 379, 142], [190 * s, 389, 124]], 2);
		loft(seat, f.porcelain, [[93 * s, 346, 367, 10, 10], [115 * s, 339, 337, 13, 13],
			[137 * s, 329, 288, 13, 14], [158 * s, 325, 211, 14, 16], [172 * s, 324, 102, 12, 17], [174 * s, 337, 35, 11, 17]], 0.54);
		tube(seat, f.welt, [[99 * s, 357, 354], [125 * s, 349, 319], [149 * s, 342, 266], [164 * s, 345, 208]], 2);
	}
	const insert = loft(seat, f.ivory, [
		[0, 380, 222, 67, 5], [0, 382, 207, 115, 17], [0, 377, 176, 133, 19], [0, 369, 114, 143, 18],
		[0, 372, 44, 140, 22], [0, 380, -12, 138, 21], [0, 427, -78, 144, 22], [0, 519, -141, 155, 26],
		[0, 580, -183, 152, 26], [0, 606, -201, 142, 24], [0, 622, -212, 107, 19], [0, 629, -217, 64, 11], [0, 630, -218, 12, 3],
	], 0.58, 18);
	// Sew the inset welt onto the actual face of the pad, not a plane in front
	// of it. Paired paths converge as the headrest rounds off at the top.
	for (const s of [-1, 1]) {
		tube(seat, f.piping, [[0, 382, 220], [92 * s, 386, 215], [125 * s, 388, 193], [141 * s, 399, 121], [142 * s, 408, 20]], 2);
		const line: XYZ[] = [];
		const pos = insert.geometry.attributes.position;
		for (let row = 8; row < pos.count / SLICES - 6; row++) {
			const i = row * SLICES + SLICES / 4 - s * 4;
			line.push([pos.getX(i), pos.getY(i), pos.getZ(i)]);
		}
		tube(seat, f.piping, line, 1.3, 80);
		loft(seat, f.ivory, [[123 * s, 392, 173, 9, 6], [128 * s, 394, 151, 15, 16], [128 * s, 400, 80, 18, 17], [126 * s, 410, 0, 15, 13], [124 * s, 418, -13, 6, 6]], 0.8);
	}
};

const harness = (seat: THREE.Group, f: Finishes) => {
	for (const s of [-1, 1]) {
		box(seat, f.welt, [60 * s, 574, -152], [48, 8, 13], 3).rotation.x = rad(-34);
		const strap: Section[] = [
			[62 * s, 574, -170, 16, 4], [62 * s, 579, -130, 16, 4], [60 * s, 548, -103, 16, 3],
			[50 * s, 510, -64, 16, 3], [35 * s, 477, -14, 15, 3], [20 * s, 452, 45, 15, 3],
		];
		loft(seat, f.tape, strap, 0.3);
		loft(seat, f.tape, [[61 * s, 564, -120, 20, 7], [60 * s, 553, -106, 28, 10],
			[54 * s, 521, -75, 29, 11], [42 * s, 494, -38, 28, 11], [40 * s, 490, -30, 24, 7]], 0.55, 2);
		box(seat, f.porcelain, [62 * s, 566, -111], [48, 20, 11], 3).rotation.x = rad(-34);
		box(seat, f.tape, [62 * s, 570, -104], [31, 4, 5], 1);
		const belt = group(seat, "waist-strap", 0, 0, 0);
		belt.rotation.z = -s * Math.PI / 2;
		loft(belt, f.tape, [[-s * 444, 20, 38, 15, 4], [-s * 433, 62, 34, 16, 4],
			[-s * 423, 98, 20, 16, 3], [-s * 413, 172, -8, 16, 4]], 0.35);
		box(seat, f.porcelain, [s * 35, 444, 41], [16, 32, 9], 3).rotation.x = rad(-37);
	}
	loft(seat, f.tape, [[0, 383, 159, 18, 4], [0, 402, 135, 17, 4], [0, 430, 83, 17, 3], [0, 444, 42, 16, 4]], 0.35);
	const buckle = group(seat, "buckle", 0, 444, 52);
	buckle.rotation.x = rad(-43);
	box(buckle, f.porcelain, [0, 0, 0], [65, 46, 14], 7);
	oval(buckle, f.trim, [0, 0, 7], [15, 15, 3]);
	oval(buckle, f.porcelain, [0, 0, 9], [12, 12, 3]);
	rod(seat, f.porcelain, [0, 375, 170], [0, 450, 161], 35, 23);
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

// The toy bar folds on its own pair of lower pins. The hangers hang under
// gravity rather than rotating upside down with the bar.
export const makeSeat = (seat: THREE.Group, f: Finishes) => {
	cushions(seat, f);
	harness(seat, f);
	seatHardware(seat, f);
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
	return {bar, hangers};
};
