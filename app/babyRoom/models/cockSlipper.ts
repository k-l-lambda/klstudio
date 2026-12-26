// A mirrored pair of fleece slippers. Millimetres inside each shoe; +z to the
// toes, +x to the yellow (outer) face before mirroring. No photo at runtime.
import * as THREE from "three";
import {badgePrint, facePrint, fleeceTile, rubberTile} from "./cockSlipperPrint";


const V = THREE.Vector3;
const mat = (color: string, roughness: number) => new THREE.MeshStandardMaterial({
	color: new THREE.Color(color).convertSRGBToLinear(), roughness, envMapIntensity: 0.38,
});

// From toe to heel on one side: lower piping (x,z), turning line (x,y,z),
// and the opening (x,y,z). The opposite side uses the same stations. This
// leaves the lining continuous all the way round the heel into the toe box.
const stations = [
	[0, 77, 0, 46, 45, 0, 59, -4],
	[12, 76, 11, 46, 44, 8, 59, -4],
	[23, 72, 21, 45, 41, 16, 58, -5],
	[32, 64, 29, 45, 37, 21, 55, -7],
	[37, 51, 34, 44, 32, 23, 49, -10],
	[39, 36, 36, 43, 23, 24, 42, -14],
	[39, 19, 36, 41, 13, 24, 35, -20],
	[38, 1, 35, 35, 0, 24, 30, -28],
	[36, -16, 34, 29, -16, 23, 28, -37],
	[35, -35, 33, 27, -34, 22, 27, -47],
	[33, -53, 31, 27, -51, 20, 28, -57],
	[27, -66, 26, 28, -64, 16, 29, -63],
	[16, -74, 15, 28, -72, 9, 30, -67],
	[0, -77, 0, 28, -74, 0, 30, -68],
];
const half = stations.length - 1;
const samples = 8, columns = 2 * half * samples, outerRows = 24;
const ring = (profile: number[][]) => {
	const points = profile.map(p => new V(...p));
	return new THREE.CatmullRomCurve3([...points, ...points.slice(1, -1).reverse().map(p => new V(-p.x, p.y, p.z))], true);
};
const outline = ring(stations.map(([x, z]) => [x, 0, z]));

const part = (root: THREE.Group, name: string, geo: THREE.BufferGeometry, material: THREE.Material) => {
	const obj = new THREE.Mesh(geo, material);
	obj.name = name;
	root.add(obj);
	return obj;
};

// Periodic grid with duplicated UV seam; share the shading normals there.
const grid = (cols: number, rows: number) => {
	const geo = new THREE.PlaneGeometry(1, 1, cols, rows);
	const indices: number[] = [];
	const colors = new Float32Array((cols + 1) * (rows + 1) * 3);
	const vertex = (i: number, j: number, p: THREE.Vector3, u: number, v: number, shade: number) => {
		const k = j * (cols + 1) + i;
		geo.attributes.position.setXYZ(k, p.x, p.y, p.z);
		geo.attributes.uv.setXY(k, u, v);
		colors.fill(shade, k * 3, k * 3 + 3);
		if (i && j)
			indices.push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1);
	};
	const finish = () => {
		geo.setIndex(indices);
		geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
		geo.computeVertexNormals();
		const n = geo.attributes.normal;
		for (let j = 0; j <= rows; j++) {
			const k = j * (cols + 1);
			const avg = new V().fromBufferAttribute(n, k).add(new V().fromBufferAttribute(n, k + cols)).normalize();
			n.setXYZ(k, avg.x, avg.y, avg.z);
			n.setXYZ(k + cols, avg.x, avg.y, avg.z);
		}
		return geo;
	};
	return {vertex, finish};
};

const sole = () => {
	// The last two insets form the small flat welt above the ribbed bumper.
	const profile = [[0, 0], [0, 0.79], [0.3, 0.92], [1.1, 0.98], [2.5, 1.01], [5, 1.028],
		[8, 1.03], [11, 1.021], [12.8, 1.005], [13.5, 0.985], [14.1, 0.99], [15, 0.978], [15.1, 0.92]];
	const n = 156;
	const g = grid(n, profile.length - 1);
	for (let i = 0; i <= n; i++) {
		const p = outline.getPointAt(i / n);
		const lift = Math.max(0, (p.z - 46) / 31) ** 2 * 3;
		profile.forEach(([y, scale], j) => {
			const v = p.clone().multiplyScalar(scale);
			v.y = y + lift * Math.max(0, (scale - 0.79) / 0.24);
			g.vertex(i, j, v, i / n, y / 15, 1);
		});
	}
	const material = mat("#fff0d6", 0.54);
	material.vertexColors = true;
	material.map = material.bumpMap = rubberTile();
	material.bumpScale = 0.0009;
	return new THREE.Mesh(g.finish(), material);
};

const fleece = () => {
	const cols = columns, rows = 44;
	const g = grid(cols, rows);
	const rings = [outline, ring(stations.map(([, , x, y, z]) => [x, y, z])), ring(stations.map(([, , , , , x, y, z]) => [x, y, z]))];
	const row = new V();
	for (let i = 0; i <= cols; i++) {
		const u = i / cols;
		const [base, arc, mouth] = rings.map(curve => curve.getPoint(u));
		const lift = Math.max(0, (base.z - 46) / 31) ** 2 * 3;
		base.y = 13.4 + lift;
		const normal = new V().crossVectors(outline.getTangent(u), new V(0, 1, 0)).normalize();
		const inside = new V().crossVectors(rings[2].getTangent(u), new V(0, 1, 0));
		const toe = Math.max(0, base.z / 77);
		const profile = [
			base.clone().addScaledVector(normal, -2),
			base.clone().addScaledVector(normal, -0.4).setY(18 + lift),
			base.clone().lerp(arc, 0.42).addScaledVector(normal, 0.7 + 3.5 * toe),
			arc,
			arc.clone().lerp(mouth, 0.5).add(new V(0, 2.8, 0)),
			mouth.clone().addScaledVector(inside, 4).setY(mouth.y + 2.2),
			mouth,
			mouth.clone().addScaledVector(inside, 1).setY(mouth.y - 5),
			mouth.clone().addScaledVector(inside, 2.1 + 19 * toe ** 3).setY(21),
			mouth.clone().addScaledVector(inside, 0.6).setY(17),
			new V(mouth.x * 0.7, 17.5, -35 + (mouth.z + 35) * 0.74),
			new V(0, 18.5, -35),
		];
		const path = new THREE.CatmullRomCurve3(profile);
		let distance = 0;
		for (let j = 0; j <= rows; j++) {
			const t = j / rows, p = path.getPoint(t);
			if (j)
				distance += row.distanceTo(p);
			row.copy(p);
			// Smooth the patch backing under the embroidered eye ovals.
			const patchWeight = Math.min(1, Math.max(0, (p.x - 28) / 4)) * Math.min(1, Math.max(0, (p.z + 2) / 10));
			const tuft = (Math.sin(p.x * 3 + p.z) + Math.cos(p.y * 2 + p.z * 5) + Math.sin(p.z * 2.3 + p.y * 4)) * (0.38 - 0.34 * patchWeight);
			p.addScaledVector(normal, tuft * (1 - t));
			p.y += tuft * Math.sin(t * Math.PI);
			const shade = j >= 25 ? 0.9 - 0.24 * Math.sin((j - 25) / 12 * Math.PI)
				- 0.48 * toe * Math.min(1, (rows - j) / 6) : 0.95 - 0.34 * Math.exp(-j / 2);
			if (j > 25)
				g.vertex(i, j, p, (p.x + p.y * 0.38) / 55, (p.z + p.y * 0.56) / 55, shade);
			else
				g.vertex(i, j, p, u * 5, distance / 77, shade);
		}
	}
	const geo = g.finish();
	const color = geo.attributes.color;
	const nap = new Float32Array(color.count);
	const gold = new THREE.Color("#ffce33").convertSRGBToLinear();
	const blue = new THREE.Color("#355f84").convertSRGBToLinear();
	const lining = new THREE.Color("#fff1dc").convertSRGBToLinear();
	for (let j = 0; j <= rows; j++) {
		for (let i = 0; i <= cols; i++) {
			const k = j * (cols + 1) + i, ao = color.getX(k);
			const tint = j >= 26 ? lining : i >= 2.5 * samples && i <= half * samples ? gold : blue;
			color.setXYZ(k, tint.r * ao, tint.g * ao, tint.b * ao);
			nap[k] = j >= 26 ? 1 : 1.7 * Math.min(1, j / 2);
		}
	}
	geo.setAttribute("nap", new THREE.BufferAttribute(nap, 1));
	return geo;
};

// Sample a millimetre-scale copy of the actual patch alpha. Include a
// margin so even the narrow stitched outline stays clear of leaning pile.
const stitchMask = (canvas: HTMLCanvasElement, face: boolean) => {
	const stencil = document.createElement("canvas");
	const w = stencil.width = face ? 128 : 32, h = stencil.height = face ? 64 : 19;
	const ctx = stencil.getContext("2d")!;
	ctx.imageSmoothingQuality = "high";
	ctx.drawImage(canvas, 0, 0, w, h);
	const alpha = ctx.getImageData(0, 0, w, h).data;
	return (u: number, v: number) => {
		const x = Math.floor(u * w), y = Math.floor((1 - v) * h);
		for (let j = Math.max(0, y - 2); j <= Math.min(h - 1, y + 2); j++) {
			for (let i = Math.max(0, x - 2); i <= Math.min(w - 1, x + 2); i++) {
				if (alpha[4 * (j * w + i) + 3] > 12)
					return true;
			}
		}
		return false;
	};
};

// Follow the mesh at the stitch line. Only triangles under the patch are
// copied, so the emblem and the eyes cannot bleed through into the lining.
const patch = (root: THREE.Group, skin: THREE.BufferGeometry, canvas: HTMLCanvasElement, face: boolean, side: number) => {
	const {position, normal, nap} = skin.attributes, idx = skin.index!;
	const stitched = stitchMask(canvas, face), sampled = new Uint8Array(position.count);
	const vertices: number[] = [], normals: number[] = [], uv: number[] = [];
	for (let i = 0; i < idx.count; i += 3) {
		const k = idx.getX(i);
		if (k >= outerRows * (columns + 1))
			continue;
		const x = position.getX(k), y = position.getY(k), z = position.getZ(k);
		if (face ? x < 19 || z < -13 || y < 13 || y > 56 : x > 10 || y < 30 || z < 4 || normal.getY(k) < 0.15)
			continue;
		for (let j = 0; j < 3; j++) {
			const l = idx.getX(i + j);
			const p = new V().fromBufferAttribute(position, l), n = new V().fromBufferAttribute(normal, l);
			if (face)
				uv.push((80 - p.z) / 128, (p.y + 0.45 * (36 - p.x)) / 64);
			else {
				const dx = p.x + 14, dz = p.z - 35;
				uv.push(0.5 + (0.51 * dx - 0.86 * dz) / 32, 0.5 - side * (0.86 * dx + 0.51 * dz) / 19);
			}
			if (!sampled[l]) {
				sampled[l] = 1;
				if (stitched(uv[uv.length - 2], uv[uv.length - 1]))
					nap.setX(l, 0);
			}
			// A normal offset avoids lifting the print off the curved toe.
			p.addScaledVector(n, 0.28);
			vertices.push(p.x, p.y, p.z);
			normals.push(n.x, n.y, n.z);
		}
	}
	const geo = new THREE.BufferGeometry();
	geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
	geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
	geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
	const material = mat("#ffffff", 0.8);
	material.map = new THREE.CanvasTexture(canvas);
	material.map.encoding = THREE.sRGBEncoding;
	material.map.anisotropy = 4;
	material.alphaTest = 0.45;
	part(root, face ? "eyes-and-outline" : "badge", geo, material);
};

// Three scallops of the felt comb. Extrusion lies along X; the crest
// inclines a little towards the outer cheek and follows the rise of the vamp.
const comb = (weave: THREE.Texture) => {
	const curve = new THREE.Shape();
	curve.moveTo(-26, -5);
	curve.bezierCurveTo(-30, 8, -22, 15, -13, 10);
	curve.bezierCurveTo(-9, 23, 4, 23, 7, 11);
	curve.bezierCurveTo(15, 21, 28, 12, 25, 0);
	curve.lineTo(24, -8);
	curve.closePath();
	// Thin folded felt, including the rounded edges: 3.4 mm across the cheek.
	const geo = new THREE.ExtrudeGeometry(curve, {depth: 1.6, bevelSegments: 5, bevelThickness: 0.9, bevelSize: 1.65, curveSegments: 10});
	geo.translate(0, 0, -0.8);
	const position = geo.attributes.position;
	for (let i = 0; i < position.count; i++) {
		const a = position.getX(i), b = position.getY(i), h = position.getZ(i);
		geo.attributes.uv.setXY(i, a / 29, (b + 0.47 * h) / 29);
		position.setXYZ(i, 23 + h + b * 0.08, 51.5 + 0.35 * a + b * 0.8, 22 - a);
	}
	geo.computeVertexNormals();
	const felt = mat("#f66843", 0.95);
	felt.map = felt.bumpMap = weave;
	felt.bumpScale = 0.00028;
	return new THREE.Mesh(geo, felt);
};

export const createCockSlipper = (): THREE.Group => {
	const root = new THREE.Group();
	root.name = "cock-slipper";
	const skin = fleece(), tile = fleeceTile();
	const wool = mat("#ffffff", 0.96);
	wool.vertexColors = true;
	wool.map = wool.bumpMap = tile;
	wool.bumpScale = 0.0012;
	const right = new THREE.Group();
	right.scale.setScalar(0.001);
	const rubber = sole(), crest = comb(tile);
	rubber.name = "ribbed-rubber";
	crest.name = "comb";
	right.add(rubber, crest);
	part(right, "fleece", skin, wool);
	patch(right, skin, facePrint(), true, 1);
	const left = right.clone();
	left.scale.x *= -1;
	// Do not mirror the embroidered lettering with the shoe.
	const badge = badgePrint();
	patch(left, skin, badge, false, -1);
	patch(right, skin, badge, false, 1);

	for (const upper of [left, right]) {
		// The physics root stays in metres and is never mirrored.
		const shoe = new THREE.Group();
		shoe.name = upper === left ? "left-slipper" : "right-slipper";
		shoe.position.x = upper === left ? -0.044 : 0.044;
		shoe.add(upper);
		root.add(shoe);
	}
	return root;
};
