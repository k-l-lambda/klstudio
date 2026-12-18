import * as THREE from "three";
import {MAT, PANELS, matAnchor} from "../matDimensions";


const half = new THREE.Vector3(MAT.pitch / 2 - 0.0009, MAT.thickness / 2, MAT.depth / 2);
const radius = 0.0055;
const core = half.clone().subScalar(radius);

// Extra samples along the turned edges. Keep the broad centre flat enough
// to match the wheel contact plane, with a little tension at the corners.
const sample = (u: number) => Math.sin(u * Math.PI / 2);
const cover = () => {
	const geo = new THREE.BoxGeometry(2, 2, 2, 48, 16, 96);
	const {position, uv, normal} = geo.attributes;
	const colors: number[] = [];
	const p = new THREE.Vector3(), n = new THREE.Vector3(), edge = new THREE.Vector3();
	const lower = core.clone().negate();
	const tuck = (x: number, z: number) => {
		const dx = half.x - Math.abs(x), dz = half.z - Math.abs(z);
		const t = dx + dz;
		if (t > 0.15)
			return 0;
		const slope = x * z < 0 ? 0.62 : 0.83;
		const fold = (a: number) => Math.exp(-(((dx - a * dz) / (0.0025 + t * 0.075)) ** 2));
		return Math.exp(-t * 31) * (0.0028 * fold(slope) + 0.0013 * fold(2.45) - 0.00055 * fold(1.4));
	};
	for (let i = 0; i < position.count; i++) {
		p.fromBufferAttribute(position, i);
		p.set(sample(p.x) * half.x, sample(p.y) * half.y, sample(p.z) * half.z);
		edge.copy(p).clamp(lower, core);
		n.subVectors(p, edge).normalize();
		p.copy(edge).addScaledVector(n, radius);
		const {x, y, z} = p;
		const crease = tuck(x, z);
		const roll = Math.exp((Math.abs(x) - half.x) * 95) + Math.exp((Math.abs(z) - half.z) * 95);
		p.y -= (crease + 0.001 * roll) * n.y;
		const delta = 0.0005;
		n.x += Math.abs(n.y) * ((tuck(x + delta, z) - tuck(x - delta, z)) / (2 * delta)
			+ Math.sign(x) * 0.095 * Math.exp((Math.abs(x) - half.x) * 95));
		n.z += Math.abs(n.y) * ((tuck(x, z + delta) - tuck(x, z - delta)) / (2 * delta)
			+ Math.sign(z) * 0.095 * Math.exp((Math.abs(z) - half.z) * 95));
		n.normalize();
		position.setXYZ(i, p.x, p.y, p.z);
		normal.setXYZ(i, n.x, n.y, n.z);
		uv.setXY(i, (x + y) * 8, (z + y) * 8);
		// A broad, shallow crown where the vinyl wraps around the foam.
		const shoulder = Math.exp((Math.abs(x) - half.x) * 36) + Math.exp((Math.abs(z) - half.z) * 36);
		const shade = 1 - 0.08 * roll - 0.065 * shoulder - 44 * crease - 0.105 * (1 - Math.abs(n.y));
		colors.push(shade, shade, shade);
	}
	geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
	geo.clearGroups();
	return geo;
};

const grain = () => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 256;
	const ctx = canvas.getContext("2d")!, data = ctx.createImageData(256, 256);
	let seed = 147;
	for (let i = 0; i < data.data.length; i += 4) {
		seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
		data.data[i] = data.data[i + 1] = data.data[i + 2] = seed >>> 24;
		data.data[i + 3] = 255;
	}
	ctx.putImageData(data, 0, 0);
	const map = new THREE.CanvasTexture(canvas);
	map.wrapS = map.wrapT = THREE.RepeatWrapping;
	return map;
};

// The narrow zipper tape, two rows of stitching and folded end tab are
// on the short edges, not printed across the load-bearing surface.
const edging = () => {
	const canvas = document.createElement("canvas");
	canvas.width = 1024;
	canvas.height = 48;
	const ctx = canvas.getContext("2d")!;
	ctx.fillStyle = "#f1f1f1";
	ctx.fillRect(0, 0, 1024, 48);
	ctx.fillStyle = "#999";
	ctx.fillRect(0, 22, 1024, 3);
	for (let x = 0; x < 1024; x += 9) {
		ctx.fillStyle = "#bcbcbc";
		for (const y of [6, 39])
			ctx.fillRect(x, y, 6, 2);
		ctx.fillStyle = "#dcdcdc";
		ctx.fillRect(x, 20, 4, 7);
	}
	const texture = new THREE.CanvasTexture(canvas);
	texture.anisotropy = 4;
	return texture;
};

// The studio may pose a ridge like the reference photograph. The room always
// starts flat and lets the solver move the panels, never this posing routine.
export const poseMat = (root: THREE.Group, degrees = 0): void => {
	const leaves = root.children;
	// The ridge photograph shows the reverse face: the first joint is
	// underneath. Turn the panels over, keeping the hinge offsets intact.
	const a = THREE.MathUtils.degToRad(degrees);
	const outer = Math.asin(Math.sin(a) + MAT.thickness / MAT.pitch * (1 - Math.cos(a)));
	for (const [i, panel] of leaves.entries()) {
		panel.position.set((i - 1.5) * MAT.pitch, half.y, 0);
		panel.rotation.set(a ? Math.PI : 0, 0, i === 0 ? outer : i === 1 ? -a : 0, "ZXY");
	}
	for (let i = 1; i >= 0; i--) {
		const next = leaves[i + 1], panel = leaves[i];
		panel.position.copy(matAnchor(i, false)).applyQuaternion(next.quaternion).add(next.position)
			.sub(new THREE.Vector3().copy(matAnchor(i, true)).applyQuaternion(panel.quaternion));
	}
};

export const createPlayMat = (): THREE.Group => {
	const root = new THREE.Group();
	root.name = "mat";
	const skin = cover(), bumpMap = grain(), tape = edging();
	const materials = [0xf7f6ed, 0xb0bbcd].map(hex => {
		const color = new THREE.Color(hex).convertSRGBToLinear();
		return {
			cover: new THREE.MeshStandardMaterial({color, vertexColors: true, roughness: 0.61, bumpMap, bumpScale: 0.000025, envMapIntensity: 0.33}),
			tape: new THREE.MeshStandardMaterial({color, map: tape, roughness: 0.84, envMapIntensity: 0.32}),
			trim: new THREE.MeshStandardMaterial({color: color.clone().multiplyScalar(0.78), roughness: 0.76, envMapIntensity: 0.35}),
		};
	});
	const zipper = new THREE.PlaneGeometry(2 * core.x, 0.016);
	const tab = new THREE.BoxGeometry(0.046, 0.021, 0.0015);
	const welt = new THREE.CylinderGeometry(0.0009, 0.0009, 2 * core.z, 8).rotateX(Math.PI / 2);
	const hinge = new THREE.CylinderGeometry(0.0026, 0.0026, MAT.depth - 0.007, 12).rotateX(Math.PI / 2);
	for (const [i, name] of PANELS.entries()) {
		const panel = new THREE.Group(), material = materials[i % 2];
		panel.name = name;
		const pad = new THREE.Mesh(skin, material.cover);
		pad.name = "pu-cover";
		panel.add(pad);
		for (const sign of [-1, 1]) {
			const band = new THREE.Mesh(zipper, material.tape);
			band.position.set(0, -0.003, sign * (half.z + 0.0002));
			if (sign < 0)
				band.rotation.y = Math.PI;
			const end = new THREE.Mesh(tab, material.trim);
			end.position.set(sign * (core.x - 0.026), -0.003, sign * (half.z + 0.00045));
			panel.add(band, end);
			for (const side of [-1, 1]) {
				const seam = new THREE.Mesh(welt, material.trim);
				seam.position.set(sign * half.x, side * (core.y - 0.001), 0);
				panel.add(seam);
			}
		}
		if (i < PANELS.length - 1) {
			const binding = new THREE.Mesh(hinge, material.trim);
			binding.name = "fold-binding";
			binding.position.copy(matAnchor(i, true));
			panel.add(binding);
		}
		root.add(panel);
	}
	poseMat(root);
	return root;
};
