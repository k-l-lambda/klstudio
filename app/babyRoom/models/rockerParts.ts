import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry";
import {BufferGeometryUtils} from "three/examples/jsm/utils/BufferGeometryUtils";

// Coordinates in millimetres; +z is the foot end of the chair.
export type XYZ = [number, number, number];
export type Material = THREE.MeshStandardMaterial;
export const rad = THREE.MathUtils.degToRad;

export const surface = (color: string, roughness = 0.42, metalness = 0) => new THREE.MeshStandardMaterial({
	color: new THREE.Color(color).convertSRGBToLinear(), roughness, metalness, envMapIntensity: 0.47,
});

// A tile of woven fabric, with a slightly irregular alternating warp and weft.
const cloth = (color: string) => {
	const mat = surface(color, 0.94);
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 128;
	const ctx = canvas.getContext("2d")!;
	const data = ctx.createImageData(128, 128);
	let seed = 43;
	for (let i = 0; i < 128 * 128; ++i) {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		const x = i % 128, y = Math.floor(i / 128);
		const thread = ((x >> 2) + (y >> 2)) % 2 ? x : y;
		const v = 206 + 24 * Math.sin(thread * Math.PI / 2) + (seed >>> 27);
		data.data.set([v, v, v, 255], i * 4);
	}
	ctx.putImageData(data, 0, 0);
	const weave = new THREE.CanvasTexture(canvas);
	weave.wrapS = weave.wrapT = THREE.RepeatWrapping;
	weave.anisotropy = 4;
	mat.map = mat.bumpMap = weave;
	mat.bumpScale = 0.00035;
	return mat;
};

export const finishes = () => ({
	porcelain: surface("#f4f4f6", 0.32), trim: surface("#dfdfe4"),
	alu: surface("#bfc4cb", 0.37, 0.4), steel: surface("#9399a4", 0.26, 0.68),
	button: surface("#747985"), gasket: surface("#51545c"),
	linen: cloth("#bcbbb2"), welt: surface("#979890", 0.86),
	ivory: cloth("#fffdf8"), tape: cloth("#eee9db"),
	piping: cloth("#dedbd4"), arch: surface("#aaa9ac", 0.94),
});
export type Finishes = ReturnType<typeof finishes>;

export const group = (parent: THREE.Object3D, name: string, x = 0, y = 0, z = 0) => {
	const g = new THREE.Group();
	g.name = name;
	g.position.set(x, y, z);
	parent.add(g);
	return g;
};

export const mesh = (parent: THREE.Object3D, material: Material, geo: THREE.BufferGeometry, pos: XYZ = [0, 0, 0]) => {
	const m = new THREE.Mesh(geo, material);
	m.position.set(...pos);
	parent.add(m);
	return m;
};

// Batch hardware only within a rigid subassembly. Never merge across the
// rocker bearings, the fold hinge or the hanging toys.
export const batch = (root: THREE.Group, exclude?: THREE.Group) => {
	root.updateMatrixWorld(true);
	const inverse = root.matrixWorld.clone().invert();
	const batches = new Map<string, THREE.Mesh[]>();
	const visit = (o: THREE.Object3D) => {
		if (o === exclude)
			return;
		const part = o as THREE.Mesh;
		if (part.isMesh && !part.material.transparent) {
			const key = `${part.material.id}:${!!part.geometry.index}`;
			if (!batches.has(key))
				batches.set(key, []);
			batches.get(key)!.push(part);
		}
		o.children.forEach(visit);
	};
	visit(root);
	for (const parts of batches.values()) {
		if (parts.length < 2)
			continue;
		const pieces = parts.map(p => p.geometry.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, p.matrixWorld)));
		const geo = BufferGeometryUtils.mergeBufferGeometries(pieces, false);
		for (const p of parts) {
			p.parent!.remove(p);
			p.geometry.dispose();
		}
		mesh(root, parts[0].material, geo);
	}
};

export const oval = (parent: THREE.Object3D, material: Material, pos: XYZ, radii: XYZ) =>
	mesh(parent, material, new THREE.SphereGeometry(1, 32, 20).scale(...radii), pos);

export const box = (parent: THREE.Object3D, material: Material, pos: XYZ, size: XYZ, radius: number) =>
	mesh(parent, material, new RoundedBoxGeometry(...size, 3, radius), pos);

export const rod = (parent: THREE.Object3D, material: Material, a: XYZ, b: XYZ, radius: number, endRadius = radius) => {
	const axis = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
	const m = mesh(parent, material, new THREE.CylinderGeometry(endRadius, radius, axis.length(), 32));
	m.position.copy(axis).multiplyScalar(0.5).add(new THREE.Vector3(...a));
	m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
	return m;
};

export const tube = (parent: THREE.Object3D, material: Material, points: XYZ[], radius: number, segments = 32) => {
	const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
	return mesh(parent, material, new THREE.TubeGeometry(path, segments, radius, radius > 5 ? 20 : 8, false));
};

// Loft a sequence of rounded sections. The local width is parallel to X;
// the other axis follows the normal to the path in the YZ plane. The same
// construction works for bent extrusions, fabric pads and the harness tapes.
export const SLICES = 40;
export type Section = [number, number, number, number, number]; // x, y, z, half width, half thickness
export const loft = (parent: THREE.Object3D, material: Material, rows: Section[], power = 0.6, crown = 0) => {
	const path = new THREE.CatmullRomCurve3(rows.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
	const section = new THREE.CatmullRomCurve3(rows.map(([, , , w, r], i) => new THREE.Vector3(w, r, i * 25)));
	const steps = (rows.length - 1) * 5, slices = SLICES;
	const pos: number[] = [], idx: number[] = [], colors: number[] = [], uv: number[] = [];
	const length = path.getLength();
	const shape = (x: number) => Math.sign(x) * Math.abs(x) ** power;
	for (let i = 0; i <= steps; i++) {
		const t = i / steps, p = path.getPoint(t), d = path.getTangent(t);
		const {x: w, y: r} = section.getPoint(t);
		const len = Math.hypot(d.y, d.z);
		for (let j = 0; j < slices; j++) {
			const a = j * 2 * Math.PI / slices, x = shape(Math.cos(a)), v = shape(Math.sin(a));
			const h = r * v + crown * x * x * Math.sin(Math.PI * t);
			pos.push(p.x + x * w, p.y - d.z * h / len, p.z + d.y * h / len);
			uv.push(x * w / 44, t * length / 44);
			const shade = 1 - 0.31 * Math.abs(x) ** 6 - 0.15 * (1 - Math.sin(Math.PI * t));
			colors.push(shade, shade, shade);
			if (i) {
				const k = i * slices + j, l = i * slices + (j + 1) % slices;
				idx.push(k - slices, k, l, k - slices, l, l - slices);
			}
		}
	}
	const end = steps * slices;
	for (let i = 1; i < slices - 1; i++)
		idx.push(0, i, i + 1, end, end + i + 1, end + i);
	const geo = new THREE.BufferGeometry();
	geo.setIndex(idx);
	geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
	geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
	geo.computeVertexNormals();
	if (crown) {
		material = material.clone();
		material.vertexColors = true;
		geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
	}
	return mesh(parent, material, geo);
};
