import * as THREE from "three";
import {DEFAULT_KEYBOARD, KEYBOARD as K, KeyboardSetting} from "../keyboardDimensions";
import {batch, box, group, Material, mesh, oval, rod, surface, tube, XYZ} from "./rockerParts";
import {basePrint, panelPrint, scoreMap} from "./keyboardPrint";
import {centrePads, functionsBottom, functionsTop, KeyboardSound, soundPads} from "../keyboardSound";


// Millimetres in the keyboard's own frame. Sweep the mould parting line,
// rolled corners and shoulders around the asymmetric front and rear curves.
const casing = (parent: THREE.Group, black: Material) => {
	const path = new THREE.Path();
	path.moveTo(0, -82);
	path.lineTo(124, -82);
	path.bezierCurveTo(173, -82, 200, -38, 200, 22);
	path.bezierCurveTo(200, 66, 185, 82, 156, 82);
	path.lineTo(0, 82);
	const half = path.getPoints(28);
	const outline = half.concat(half.slice(1, -1).reverse().map(p => new THREE.Vector2(-p.x, p.y)));
	const n = outline.length, vertices: number[] = [], uv: number[] = [], indices: number[] = [];
	const inset = (d: number) => outline.map((p, i) => {
		const prev = outline[(i + n - 1) % n], next = outline[(i + 1) % n];
		const t = next.clone().sub(p).normalize().add(p.clone().sub(prev).normalize()).normalize();
		return new THREE.Vector2(p.x - d * t.y, p.y + d * t.x);
	});
	const profile = [[4, 5], [2, 5.5], [1, 7], [0.6, 18], [0.7, 19.3], [1.4, 19.7], [1.4, 20.3],
		[0.3, 20.6], [0, 21.3], [0, 24], [0.45, 26.7], [2, 29.3], [4, 31], [6, 31.8], [8, 32]];
	for (const [j, [d, y]] of profile.entries()) {
		for (const [i, p] of inset(d).entries()) {
			vertices.push(p.x, y, p.y);
			uv.push(i / n, y / 32);
			if (j) {
				const a = (j - 1) * n + i, b = (j - 1) * n + (i + 1) % n;
				indices.push(a, a + n, b, b, a + n, b + n);
			}
		}
	}
	const shell = new THREE.BufferGeometry();
	shell.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
	shell.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
	shell.setIndex(indices);
	shell.computeVertexNormals();
	mesh(parent, black, shell);
	const underside = surface("#27252b", 0.53);
	underside.map = basePrint();
	for (const top of [true, false]) {
		const loop = inset(top ? 8 : 4), geo = new THREE.BufferGeometry();
		geo.setAttribute("position", new THREE.Float32BufferAttribute(loop.flatMap(p => [p.x, top ? 32 : 5, p.y]), 3));
		geo.setAttribute("uv", new THREE.Float32BufferAttribute(loop.flatMap(p => [p.x / 400 + 0.5, 0.5 - p.y / 164]), 2));
		geo.setIndex(THREE.ShapeUtils.triangulateShape(loop, []).flatMap(([a, b, c]) => top ? [a, c, b] : [a, b, c]));
		geo.computeVertexNormals();
		mesh(parent, top ? black : underside, geo);
	}
};

const lathe = (profile: number[][], segments = 48) => new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), segments);
const mould = (shape: THREE.Shape, depth: number, bevel: number) => new THREE.ExtrudeGeometry(shape, {
	depth, bevelSegments: 3, bevelThickness: bevel, bevelSize: bevel, curveSegments: 10,
}).rotateX(-Math.PI / 2);
const raisedLine = (parent: THREE.Group, mat: Material, points: number[][], y: number, r: number) =>
	tube(parent, mat, points.map(([x, z]) => [x, y, z] as XYZ), r, points.length * 4);

const speaker = (blue: Material, dark: Material) => {
	const face = new THREE.Group();
	mesh(face, blue, lathe([[0, 0], [30, 0], [32.4, 1], [33.1, 3.6], [32.6, 5.1], [30, 6.4],
		[27.6, 6.4], [26, 5], [25, 4.4], [0, 4.4]], 80));
	for (let i = -2; i <= 2; ++i) {
		const w = 43 - 3 * i * i;
		box(face, dark, [0, 4.51, 5.4 * i], [w, 0.5, 2.6], 0.23);
	}
	const note = (x: number, z: number, h: number) => {
		oval(face, blue, [x, 6, z], [4.7, 1.7, 3.4]).rotation.y = 0.44;
		rod(face, blue, [x + 3.6, 6.1, z], [x + 3.6, 6.1, z - h], 1.25);
	};
	note(-10, -11, 7);
	note(-1, -12, 7);
	rod(face, blue, [-6.4, 6.1, -18], [2.6, 6.1, -19], 1.45);
	note(-15, 7, 10);
	raisedLine(face, blue, [[-11.4, -3], [-9, -1], [-8, 2]], 6.1, 1.4);
	raisedLine(face, blue, [[9, 11], [5, 10], [6, 6], [11, 6], [13, 10], [8, 14], [1, 12], [-1, 6], [4, 1],
		[15, -8], [16, -13], [12, -14], [9, -10], [8, -3], [7, 8], [4, 17], [-2, 19], [-5, 16]], 6.1, 1.6);
	oval(face, blue, [-5, 6, 16], [3.9, 1.69, 3]);
	face.rotation.y = 0.16;
	return face;
};

// Seven differently shaped instrument pads above the two banks of presets.
const pads = (parent: THREE.Group, plate: THREE.Group, black: Material, blue: Material) => {
	const lemon = surface("#ffad03", 0.31), lime = surface("#92e51a", 0.33), pink = surface("#fc4fa2", 0.34);
	const colors = [lime, lemon, pink, lime, lemon, pink, lime];
	for (const [i, mat] of colors.entries()) {
		const key = group(parent, "instrument", (i - 3) * 29, 32, -53);
		key.userData.pad = soundPads[i];
		oval(plate, black, [key.position.x, 32, -53], [7.5, 0.75, 6.8]);
		rod(key, mat, [0, 0, 0], [0, 5, 0], 6.7);
		if (!i) {
			oval(key, mat, [0, 4, 0], [9.4, 5.3, 9]);
			oval(key, mat, [0, 4, 10], [5, 4.8, 4.7]);
			oval(key, mat, [1, 5, -9], [4.6, 4.6, 7.4]).rotation.y = -0.36;
			raisedLine(key, mat, [[0, 2], [-3, 0], [0, -3], [5, 0], [3, 5], [-4, 5], [-6, 0], [3, -13]], 9.1, 1.4);
		}
		else if (i === 1) {
			box(key, mat, [0, 4.8, 0], [24, 10, 22], 4);
			for (const z of [-6, 5])
				raisedLine(key, mat, [[-10, z], [0, z + 2], [10, z]], 9.7, 1.1);
			raisedLine(key, mat, [[-10, -1], [-4, 1], [1, -0.5], [6, 1], [10, -1]], 9.8, 0.9);
		}
		else if (i === 2) {
			for (let j = -3; j <= 3; j++) {
				const theta = j * 0.215 - 0.57;
				box(key, mat, [18 * Math.sin(theta) + 9, 5, 16 - 18 * Math.cos(theta)], [5.8, 10, 16], 1.6).rotation.y = -theta;
			}
		}
		else if (i === 3) {
			oval(key, mat, [0, 4, 3], [9.8, 5.5, 8]);
			box(key, mat, [-6, 5, -2], [6, 9, 16], 2).rotation.y = 0.34;
			mesh(key, mat, lathe([[0, 0], [5, 0], [6, 7], [8.2, 9], [8.2, 11], [6, 11], [5, 9], [0, 9]]), [5, 0, -5]);
		}
		else if (i === 4) {
			oval(key, mat, [0, 4.5, 5], [11, 5.8, 8]);
			oval(key, mat, [0, 4.5, -2], [8, 5, 7]);
			box(key, mat, [0, 6, -5], [5, 9, 20], 1.4);
			box(key, mat, [0, 11, 4], [8, 1.8, 2], 0.8);
		}
		else if (i === 5) {
			key.rotation.y = 0.45;
			box(key, mat, [0, 4.7, 0], [25, 10, 17], 3);
			for (const z of [-4, 0, 4])
				box(key, mat, [0, 10, z], [18, 1.5, 1.7], 0.7);
		}
		else {
			const shape = new THREE.Shape();
			shape.moveTo(-10, -8);
			shape.lineTo(2, 12);
			shape.lineTo(10, 5);
			shape.lineTo(12, -10);
			shape.closePath();
			mesh(key, mat, mould(shape, 7, 1.6), [0, 1, 0]);
			for (let j = 0; j < 4; ++j)
				box(key, mat, [-4 + 3.6 * j, 9.6, 4 - j], [1.4, 1.5, 7 + 2 * j], 0.6).rotation.y = -0.37;
		}
		batch(key);
	}
	for (const side of [-1, 1]) {
		for (let j = 0; j < 3; j++) {
			for (const z of [-24, -12]) {
				const x = side * (36 + 23 * j);
				oval(plate, black, [x, 32.2, z], [9.9, 1, 5.6]);
				const button = oval(parent, blue, [x, 32.8, z], [9.25, 3, 5]);
				button.name = "preset";
				button.userData.pad = side < 0 ? j - (z === -24 ? 3 : 6) : (z === -24 ? functionsTop : functionsBottom)[j];
			}
		}
	}
	for (let i = 0; i < 4; i++) {
		const sector = new THREE.Shape();
		sector.absarc(0, 0, 11.4, 0.91, 2.23, false);
		sector.absarc(0, 0, 6, 2.23, 0.91, true);
		sector.closePath();
		const button = mesh(parent, blue, mould(sector, 2.2, 0.6), [0, 32.5, -18]);
		button.rotation.y = i * Math.PI / 2;
		button.name = "direction";
		button.userData.pad = centrePads[i];
	}
	rod(plate, black, [0, 32, -18], [0, 32.5, -18], 11.7);
	const centre = group(parent, "mode", 0, 32, -18);
	centre.userData.pad = centrePads[4];
	rod(centre, blue, [0, 0, 0], [0, 3, 0], 4.8);
	const label = document.createElement("canvas");
	label.width = label.height = 96;
	const ctx = label.getContext("2d")!;
	ctx.font = "bold 30px sans-serif";
	ctx.textAlign = "center";
	ctx.fillStyle = "#182c54";
	ctx.fillText("模式", 48, 43);
	ctx.fillText("转换", 48, 74);
	const ink = surface("#ffffff");
	ink.map = new THREE.CanvasTexture(label);
	ink.alphaTest = 0.4;
	mesh(centre, ink, new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), [0, 3.04, 0]);
};

const makeRack = (rack: THREE.Group, black: Material, refresh: () => void) => {
	const frame = new THREE.Shape();
	frame.moveTo(-96, 3);
	frame.lineTo(96, 3);
	frame.lineTo(105, 14);
	frame.lineTo(105, 74);
	frame.quadraticCurveTo(105, 89, 88, 89);
	frame.lineTo(-88, 89);
	frame.quadraticCurveTo(-105, 89, -105, 74);
	frame.lineTo(-105, 14);
	frame.closePath();
	const hole = new THREE.Path();
	hole.moveTo(-94, 9);
	hole.lineTo(-99, 16);
	hole.lineTo(-99, 72);
	hole.quadraticCurveTo(-99, 83, -87, 83);
	hole.lineTo(87, 83);
	hole.quadraticCurveTo(99, 83, 99, 72);
	hole.lineTo(99, 16);
	hole.lineTo(94, 9);
	hole.closePath();
	frame.holes.push(hole);
	const frameGeo = new THREE.ExtrudeGeometry(frame, {depth: 2, bevelSize: 0.65, bevelThickness: 0.6, bevelSegments: 3});
	mesh(rack, black, frameGeo);
	for (const s of [-1, 1]) {
		for (const y of [16, 80])
			rod(rack, black, [98 * s, y, 0], [67 * s, 46, 0], 2.7);
		box(rack, black, [s * 52, 5, 1], [8, 13, 4], 1);
		box(rack, black, [s * 64, 6, 6], [12, 7, 7], 0.8);
	}
	box(rack, black, [0, 2, 4], [157, 5.2, 10], 1.5);
	batch(rack);
	const paper = surface("#ffffff", 0.72);
	paper.map = scoreMap(refresh);
	box(rack, surface("#efebef"), [0, 47, 3.4], [150, 81, 0.7], 0.2);
	mesh(rack, paper, new THREE.PlaneGeometry(150, 81), [0, 47, 3.82]);
};

const underside = (parent: THREE.Group, legs: THREE.Group, black: Material, dark: Material) => {
	const satin = surface("#25232a", 0.48);
	const foot = lathe([[0, -46], [6, -46], [8.5, -44], [10.3, -13], [13, -12], [14, -10.5], [14, 2.8], [0, 2.8]]);
	for (const x of [-141, 141]) {
		for (const z of [-53, 53]) {
			mesh(parent, black, lathe([[6, 5], [6, 0], [12, 0], [13, 1], [13, 5]]), [x, 0, z]);
			rod(parent, dark, [x, 2, z], [x, 4, z], 6);
			mesh(legs, black, foot.clone(), [x, 0, z]);
		}
	}
	box(parent, dark, [10, 4.7, -5], [69, 1, 57], 0.4);
	box(parent, satin, [10, 4.1, -5], [67.9, 1.1, 55.8], 0.45);
	box(parent, dark, [10, 4, -36], [17, 1.7, 10], 0.6);
	box(parent, satin, [10, 2.9, -36], [11, 1.8, 5.7], 0.7);
	box(parent, dark, [-50, 4, 14], [12, 3, 8], 0.8);
	box(parent, surface("#e5321f"), [-52, 2, 14], [4, 2, 5], 0.8);
	rod(parent, surface("#b7b6b9", 0.34, 0.6), [-14, 2.9, -37], [-14, 5, -37], 4.2);
	for (const y of [0, Math.PI / 2])
		box(parent, dark, [-14, 2.8, -37], [5.2, 0.6, 1.3], 0.25).rotation.y = y;
	for (const s of [-1, 1]) {
		for (const x of [-101, -34, 34, 101])
			rod(parent, dark, [x, 4.5, s * 72], [x, 5.1, s * 72], 2.7);
		for (const z of [-46, 0, 46]) {
			const x = (z === 0 ? 188 : z < 0 ? 161 : 173) * s;
			rod(parent, dark, [x, 4.5, z], [x, 5.1, z], 2.7);
		}
		oval(parent, satin, [s * 113, 5, -10], [9, 2.7, 15]);
		box(parent, dark, [s * 113, 2.4, -10], [4, 0.8, 10], 0.3);
	}
	for (const z of [-10, -3.4, 3.4, 10])
		box(parent, dark, [-149, 4.7, z], [Math.abs(z) < 4 ? 25 : 13, 1, 2], 0.45);
	for (let i = 0; i < 4; i++) {
		const arc = Array.from({length: 11}, (_, j) => {
			const a = Math.PI * i / 2 + 0.24 + j * 0.105;
			return [-149 + 23 * Math.cos(a), 23 * Math.sin(a)];
		});
		raisedLine(parent, dark, arc, 5.05, 0.9);
	}
};

export class EKeyboard extends THREE.Group {
	declare name: string;
	private readonly housing = new THREE.Group();
	private readonly legs = new THREE.Group();
	private readonly rack = new THREE.Group();
	private setting = {...DEFAULT_KEYBOARD};
	private sound = new KeyboardSound();

	constructor (refresh: () => void) {
		super();
		this.name = "ekeyboard";
		const root: THREE.Group = this;
		this.housing.name = "keyboard-housing";
		this.housing.scale.setScalar(0.001);
		root.add(this.housing);
		const body = group(this.housing, "case");
		const black = surface("#17161d", 0.26), dark = surface("#090911", 0.58);
		const blue = surface("#0297f8", 0.32), white = surface("#f9f8ff", 0.31);
		blue.envMapIntensity = 0.25;
		casing(body, black);
		const panel = surface("#ffffff", 0.52);
		panel.map = panelPrint(refresh);
		panel.alphaTest = 0.48;
		mesh(body, panel, new THREE.PlaneGeometry(400, 100).rotateX(-Math.PI / 2), [0, 32.14, -32]);
		pads(this.housing, body, black, blue);
		for (const s of [-1, 1]) {
			const grille = speaker(blue, surface("#096eac", 0.52));
			grille.position.set(159 * s, 32, 24);
			body.add(grille);
			for (let i = 0; i < 7; i++)
				box(body, black, [(190 + 0.76 * i) * s, 29, -24 + 4.4 * i], [6.8, 2.7, 1.7], 0.8).rotation.z = -s * 0.53;
		}
		box(body, dark, [0, 32, 44], [234, 1.2, 64], 0.5);
		underside(body, this.legs, black, dark);
		batch(body);
		batch(this.legs);
		// Each white key has shoulders cut away under its black neighbours.
		// The two octaves run F through E, with a hinge at each back edge.
		const notes = [0, 2, 4, 6, 7, 9, 11];
		for (let i = 0; i < 14; i++) {
			const j = i % 7, pitch = notes[j] + 12 * Math.floor(i / 7);
			const x = (i - 6.5) * 16.5, hasSharp = j !== 3 && j !== 6;
			const left = j === 0 || j === 4 ? -7.26 : -2.82, right = hasSharp ? 2.82 : 7.26;
			const shape = new THREE.Shape();
			shape.moveTo(left, 0);
			shape.lineTo(right, 0);
			if (hasSharp) {
				shape.lineTo(right, -31);
				shape.lineTo(7.26, -31);
			}
			shape.lineTo(7.26, -54);
			shape.lineTo(-7.26, -54);
			if (left > -7.26) {
				shape.lineTo(-7.26, -31);
				shape.lineTo(left, -31);
			}
			shape.closePath();
			const key = mesh(this.housing, white, mould(shape, 5.1, 0.55), [x, 31.4, 14]);
			key.userData.note = pitch;
			key.name = "white-key";
			if (hasSharp) {
				const sharp = box(this.housing, black, [x + 8.25, 37.3, 14], [9.1, 9.8, 30], 1.45);
				sharp.geometry.translate(0, 0, 15);
				sharp.userData.note = pitch + 1;
				sharp.name = "black-key";
			}
		}
		this.legs.name = "keyboard-legs";
		this.rack.name = "score-stand";
		this.rack.position.set(0, K.deck * 1000, K.rackZ * 1000);
		this.rack.rotation.x = K.tilt;
		this.housing.add(this.legs, this.rack);
		makeRack(this.rack, black, refresh);
		this.adjust(DEFAULT_KEYBOARD);
	}

	adjust (setting: KeyboardSetting): void {
		this.setting = {...setting};
		this.housing.position.y = setting.legs ? K.leg : 0;
		this.legs.visible = setting.legs;
		this.rack.visible = setting.stand;
	}

	snapshot (): KeyboardSetting {
		return {...this.setting};
	}

	play (key: THREE.Object3D): string {
		if (key.userData.note !== undefined)
			key.rotation.x = key.name === "black-key" ? 0.085 : 0.06;
		else {
			key.userData.rest = key.position.y;
			key.position.y -= key.name === "instrument" ? 2.3 : 1.2;
		}
		return this.sound.press(key.userData.note ?? key.userData.pad);
	}

	release (key: THREE.Object3D): void {
		if (key.userData.note !== undefined)
			key.rotation.x = 0;
		else
			key.position.y = key.userData.rest;
	}

	resetSound (): void {
		this.sound.dispose();
		this.sound = new KeyboardSound();
	}

	dispose (): void {
		this.sound.dispose();
	}
}
