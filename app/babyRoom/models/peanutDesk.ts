import * as THREE from "three";
import {DEFAULT_DESK, DESK, deskHeight, deskOutline, DeskSetting, legPoint, legs, validDesk} from "../deskDimensions";


// The internal modelling frame is in millimetres, +z toward the seated child.
const splay = Math.hypot(1, legs[0].dx, legs[0].dz);
const upperLength = 194, extensionLength = DESK.extension * 1000 * splay;
const lockHeight = (notch: number) => 32 + notch * DESK.step * 1000;
const finish = (color: number, roughness: number) => new THREE.MeshStandardMaterial({
	color: new THREE.Color(color).convertSRGBToLinear(), roughness, envMapIntensity: 0.39,
});
const turn = (profile: number[][]) => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 64);
const part = (parent: THREE.Group, name: string, geometry: THREE.BufferGeometry, material: THREE.Material) => {
	const mesh = new THREE.Mesh(geometry, material);
	mesh.name = name;
	parent.add(mesh);
	return mesh;
};

const laminate = () => {
	const canvas = document.createElement("canvas");
	canvas.width = 1024;
	canvas.height = 704;
	const ctx = canvas.getContext("2d")!;
	ctx.fillStyle = "#faf9f6";
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	let seed = 79;
	const random = () => {
		seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
		return seed / 4294967296;
	};
	for (let i = 0; i < 5200; i++) {
		const x = random() * 1310 - 320, y = random() * 705;
		ctx.strokeStyle = i % 2 ? "rgba(173,138,92,0.038)" : "rgba(255,255,255,0.23)";
		ctx.lineWidth = random() * 1.3 + 0.35;
		ctx.beginPath();
		ctx.moveTo(x, y);
		ctx.bezierCurveTo(x + 75, y - random() * 3, x + 115, y + random() * 4, x + 320 * random(), y + random() * 2);
		ctx.stroke();
	}
	const map = new THREE.CanvasTexture(canvas);
	map.encoding = THREE.sRGBEncoding;
	map.anisotropy = 8;
	return map;
};

// Sweep the rounded shell, laminated edge stripes and small raised lip along
// true offsets of the peanut outline. The planar inset reuses the last ring.
const makeTop = (root: THREE.Group) => {
	const points = deskOutline(42).map(p => p.multiplyScalar(1000));
	const count = points.length;
	const normals = points.map((p, i) => {
		const t = points[(i + 1) % count].clone().sub(points[(i + count - 1) % count]);
		return new THREE.Vector2(t.y, -t.x).normalize();
	});
	const profile = [
		// inset, height relative to work surface, edge colour
		[16, -28, 0xb5a58d], [11, -27.8, 0xd6c6ac], [7, -26.8, 0xe6d7bf], [3.6, -24.5, 0xefe2cc],
		[1.3, -21, 0xf0e4cf], [0.3, -16.5, 0xefe3ce], [0.3, -12, 0xe8d9bf], [0.8, -11, 0xb49b7b],
		[0, -10.5, 0xa1896a], [0, -9.7, 0xbca384], [0, -8.5, 0xc6ad8b], [0, -8.1, 0xb29a7d],
		[0, -7.4, 0xc9af8f], [0, -6.1, 0xc5ab88], [0, -5.4, 0xb2997a], [0, -4.6, 0xcab090],
		[0.1, -3, 0xb9a182], [0.5, -1.3, 0xc5ae90], [1.5, 0.3, 0xd7c5a6], [3, 1.1, 0xe3d5bd],
		[4.6, 1, 0xf7eedb], [5.6, 0.2, 0xe1d3bd], [6, 0, 0xc7baa4],
	];
	const vertices: number[] = [], colors: number[] = [], indices: number[] = [];
	const ring = (inset: number) => points.map((p, i) => p.clone().addScaledVector(normals[i], -inset));
	for (const [j, [inset, y, tint]] of profile.entries()) {
		const c = new THREE.Color(tint).convertSRGBToLinear();
		for (const [i, p] of ring(inset).entries()) {
			vertices.push(p.x, y, p.y);
			colors.push(c.r, c.g, c.b);
			if (j) {
				const a = (j - 1) * count + i, b = (j - 1) * count + (i + 1) % count;
				indices.push(a, a + count, b, b, a + count, b + count);
			}
		}
	}
	const rim = new THREE.BufferGeometry();
	rim.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
	rim.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
	rim.setIndex(indices);
	rim.computeVertexNormals();
	const edge = finish(0xffffff, 0.32);
	edge.vertexColors = true;
	part(root, "rolled-edge", rim, edge);
	for (const top of [true, false]) {
		const loop = ring(top ? 6 : 16), cap = new THREE.BufferGeometry();
		const triangles = THREE.ShapeUtils.triangulateShape(loop, []);
		cap.setAttribute("position", new THREE.Float32BufferAttribute(loop.flatMap(p => [p.x, top ? 0 : -28, p.y]), 3));
		cap.setAttribute("uv", new THREE.Float32BufferAttribute(loop.flatMap(p => [p.x / 800 + 0.5, (246 - p.y) / 550]), 2));
		cap.setIndex(triangles.flatMap(([a, b, c]) => top ? [a, c, b] : [a, b, c]));
		cap.computeVertexNormals();
		const material = finish(top ? 0xfffefb : 0xe2d4bc, top ? 0.38 : 0.55);
		if (top)
			material.map = laminate();
		part(root, top ? "writing-surface" : "underside", cap, material);
	}
};

// Alternating oblong and round openings. The cutouts reveal a recessed
// dark inner wall; the lock button is a separate part at the selected stop.
const sleeveMaterial = () => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 1024;
	const ctx = canvas.getContext("2d")!;
	ctx.fillStyle = "white";
	ctx.fillRect(0, 0, 1024, 1024);
	ctx.scale(1024 / 180, 1024 / 160);
	for (const x of [45, 135]) {
		for (let i = 0; i <= DESK.last; i++) {
			const y = DESK.sleeve * 1000 - lockHeight(i), long = !(i % 2);
			const groove = (length: number, radius: number, dy: number, color: string) => {
				ctx.beginPath();
				ctx.arc(x + length, y + dy, radius, -Math.PI / 2, Math.PI / 2);
				ctx.arc(x - length, y + dy, radius, Math.PI / 2, 1.5 * Math.PI);
				ctx.closePath();
				ctx.fillStyle = color;
				ctx.fill();
			};
			if (long) {
				groove(6.4, 3.4, 0, "#a18c78");
				groove(6.2, 3.1, 0.55, "#eee1cc");
			}
			groove(long ? 1.9 : 0, 2.65, 0, "#b3a495");
			ctx.globalCompositeOperation = "destination-out";
			groove(long ? 1.75 : 0, 2.1, 0, "white");
			ctx.globalCompositeOperation = "source-over";
		}
	}
	const material = finish(0xb08b64, 0.53);
	material.map = new THREE.CanvasTexture(canvas);
	material.map.anisotropy = 8;
	material.alphaTest = 0.4;
	return material;
};

const makeLeg = () => {
	const root = new THREE.Group(), cream = finish(0xf5e5c9, 0.44), brown = finish(0xad865e, 0.56);
	const inside = finish(0x38271c, 0.82);
	const socket = turn([[22, -16], [24, -15], [25, -12], [25, -7], [28, -5], [31, -4], [33, -2], [33, 5], [0, 5]]);
	const upper = new THREE.Group();
	upper.name = "upper";
	root.add(upper);
	part(upper, "socket", socket, cream);
	const pole = finish(0xf5e5c9, 0.5);
	pole.vertexColors = true;
	const tube = (length: number, socketEnd = false) => {
		const shape = turn([[0, -length], [21, -length], [22.6, -length + 0.3], [23, -length + 0.8],
			[23, -length + 4], [23, -length * 0.5], [23, -3], [23, -0.8], [22.6, 0], [0, 0]]);
		const colors: number[] = [], p = shape.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const y = p.getY(i);
			const shade = 1 - 0.28 * Math.exp(-(length + y)) - (socketEnd ? 0.43 * Math.exp(y / 32) : 0.32 * Math.exp(y));
			colors.push(shade, shade, shade);
		}
		shape.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
		return shape;
	};
	part(upper, "main-tube", tube(upperLength, true), pole);
	part(upper, "extension", tube(extensionLength), pole).position.y = -upperLength;
	part(upper, "insert", tube(18), pole);
	part(root, "rounded-foot", turn([[0, 0.3], [9, 0.3], [15, 1.7], [20, 4.5], [24.5, 8.7], [28, 14], [29.2, 19], [29.2, 22], [27, 23], [0, 23]]), brown);
	const sleeve = turn([[27, 21], [29.3, 21.5], [29.7, 23], [26.5, 158], [26.2, 159.4], [25.4, 160], [24.4, 160], [23.9, 159], [23.9, 156]]);
	const {position, uv} = sleeve.attributes;
	// Lathe U runs once round the sleeve. Turn its seam away from the holes.
	sleeve.rotateY(-Math.PI / 2);
	for (let i = 0; i < position.count; i++)
		uv.setY(i, position.getY(i) / (DESK.sleeve * 1000));
	part(root, "height-sleeve", sleeve, sleeveMaterial());
	part(root, "sleeve-liner", turn([[28, 21], [28, 24], [25.3, 157], [23, 158], [22, 156]]), inside);
	part(root, "lock-pin", new THREE.CylinderGeometry(1.95, 1.95, 57, 20).rotateX(Math.PI / 2), finish(0xc9ad87, 0.26));
	return root;
};

export class PeanutDesk extends THREE.Group {
	declare name: string;
	private readonly board = new THREE.Group();
	private readonly supports: THREE.Group[] = [];
	private setting = {...DEFAULT_DESK};

	constructor () {
		super();
		this.name = "peanut-desk";
		const root: THREE.Group = this;
		const frame = new THREE.Group(), leg = makeLeg();
		frame.scale.setScalar(0.001);
		root.add(frame);
		makeTop(this.board);
		frame.add(this.board);
		for (const [i, axis] of legs.entries()) {
			const support = i ? leg.clone() : leg;
			support.name = `leg-${i + 1}`;
			support.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-axis.dx, 1, -axis.dz).normalize());
			support.rotateY(0.41);
			frame.add(support);
			this.supports.push(support);
		}
		this.adjust(DEFAULT_DESK);
	}

	adjust (setting: DeskSetting): void {
		if (!validDesk(setting))
			return;
		this.setting = {...setting};
		const h = deskHeight(setting);
		this.board.position.y = h * 1000;
		for (const [i, leg] of this.supports.entries()) {
			leg.position.copy(legPoint(legs[i], h, 0)).multiplyScalar(1000);
			leg.getObjectByName("upper").position.y = (h - DESK.thickness) * 1000 * splay;
			leg.getObjectByName("extension").visible = setting.extended;
			leg.getObjectByName("insert").position.y = -upperLength - (setting.extended ? extensionLength : 0);
			const pin = leg.getObjectByName("lock-pin");
			pin.position.y = lockHeight(setting.notch);
			pin.scale.z = (59 - (pin.position.y - 22) * 0.046) / 57;
		}
	}

	get height (): number {
		return deskHeight(this.setting);
	}

	snapshot (): DeskSetting {
		return {...this.setting};
	}
}
