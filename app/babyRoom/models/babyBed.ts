import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry";
import {BED} from "../bedDimensions";
import {BedMotion, CASTERS, HINGE, TRAIL} from "../bedMotion";
import {batch, group, Material, mesh, rod, surface, XYZ} from "./rockerParts";
import {giraffePrint} from "./bedPrint";


// Millimetres in the joinery frame. The long rails run along X. In the
// end-board frame X is across the bed and +Z is always the outside face.
const X = BED.x * 1000, Z = BED.z * 1000, shelf = BED.shelf * 1000, deck = BED.deck * 1000;
const rail = BED.rail * 1000, crown = BED.crown * 1000, panel = BED.panel * 1000;
const arch = (x: number) => crown - BED.rise * 1000 * (x / Z) ** 2;
const sides = [-1, 1];
const paints = () => ({
	slat: surface("#f6f5f2", 0.4), enamel: surface("#ffffff", 0.4), rubber: surface("#ffffff", 0.61), wood: surface("#f6f5f2", 0.4), edge: surface("#fdfcf9", 0.33), inset: surface("#e5e3e1", 0.49),
	joint: surface("#b3b0ad", 0.52), trim: surface("#ebeae7", 0.32),
	bolt: surface("#beb9ad", 0.38, 0.57), slot: surface("#595853", 0.56, 0.21),
	tyre: surface("#46464a", 0.81), hub: surface("#a4a4a4", 0.46), fork: surface("#6d6f73", 0.45),
});
type Paint = ReturnType<typeof paints>;

// Short bevels suffice for the dozens of narrow rails and screw slots.
const box = (parent: THREE.Group, material: Material, centre: XYZ, size: XYZ, radius: number) =>
	mesh(parent, material, new RoundedBoxGeometry(...size, 1, radius), centre);

// Distribute vertices toward the bevels without starving the centre of the
// arch. A stock rounded box has no intermediate vertices on its flat sides.
const rounded = (size: XYZ, divisions: XYZ, radius: number) => {
	const geo = new THREE.BoxGeometry(...size, ...divisions);
	const {position, normal} = geo.attributes;
	const half = new THREE.Vector3(...size).multiplyScalar(0.5);
	const hi = half.clone().subScalar(radius), lo = hi.clone().negate();
	const p = new THREE.Vector3(), centre = new THREE.Vector3(), n = new THREE.Vector3();
	for (let i = 0; i < position.count; i++) {
		p.fromBufferAttribute(position, i);
		for (const axis of ["x", "y", "z"] as const)
			p[axis] = half[axis] * Math.sin(Math.PI * 0.5 * p[axis] / half[axis]);
		centre.copy(p).clamp(lo, hi);
		n.subVectors(p, centre).normalize();
		p.copy(centre).addScaledVector(n, radius);
		position.setXYZ(i, p.x, p.y, p.z);
		normal.setXYZ(i, n.x, n.y, n.z);
	}
	geo.clearGroups();
	return geo;
};

const picket = (parent: THREE.Group, f: Paint, x: number, low: number, high: number, end = false) => {
	const geo = rounded([end ? 32 : 28, high - low, end ? 17 : 15], [4, 8, 4], 2.3);
	const {position} = geo.attributes, colors: number[] = [];
	for (let i = 0; i < position.count; i++) {
		const gap = (high - low) / 2 - Math.abs(position.getY(i));
		const shade = 1 - 0.38 * Math.exp(-gap / 20);
		colors.push(shade, shade, shade);
	}
	geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
	mesh(parent, f.slat, geo, [x, (low + high) / 2, 0]);
};

const bow = (parent: THREE.Group, material: Material, offset: number, height: number, depth: number, width: number, radius: number) => {
	const geo = rounded([width, height, depth], [38, 5, 5], radius);
	const {position, normal} = geo.attributes;
	const n = new THREE.Vector3();
	for (let i = 0; i < position.count; i++) {
		const x = position.getX(i);
		position.setY(i, arch(x) + position.getY(i) - offset - height / 2);
		n.fromBufferAttribute(normal, i);
		n.x += n.y * 2 * BED.rise * 1000 * x / (Z * Z);
		n.normalize();
		normal.setXYZ(i, n.x, n.y, n.z);
	}
	mesh(parent, material, geo);
};

const screw = (parent: THREE.Group, f: Paint, x: number, y: number, z: number) => {
	rod(parent, f.joint, [x, y, z - 0.8], [x, y, z + 0.3], 4.5);
	rod(parent, f.bolt, [x, y, z + 0.3], [x, y, z + 1.1], 3.8, 3.35);
	for (const angle of [0.3, 0.3 + Math.PI / 2])
		box(parent, f.slot, [x, y, z + 1.12], [4.2, 0.93, 0.3], 0.12).rotation.z = angle;
};

// Most small crib parts differ only in paint. Bake their tint before
// batching so a fork and axle each need one draw, not one per colour.
const paintedBatch = (root: THREE.Group, paint: Material) => {
	paint.vertexColors = true;
	root.traverse(o => {
		const m = o as THREE.Mesh;
		if (!m.isMesh || m.material.map || m.material.vertexColors)
			return;
		const geo = m.geometry, {r, g, b} = m.material.color;
		const colors = new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3);
		for (let i = 0; i < colors.count; i++)
			colors.setXYZ(i, r, g, b);
		geo.setAttribute("color", colors);
		if (!geo.index)
			geo.setIndex(Array.from({length: colors.count}, (_, i) => i));
		m.material = paint;
	});
	batch(root);
};

const caster = (parent: THREE.Group, f: Paint, x: number, z: number) => {
	const wheel = group(parent, "swivel", x * 1000, 0, z * 1000);
	rod(wheel, f.bolt, [0, 44, 0], [0, 68, 0], 5);
	rod(wheel, f.fork, [0, 47, 0], [0, 54, 0], 11);
	box(wheel, f.fork, [0, 40, 7], [10, 32, 26], 4).rotation.x = -0.54;
	box(wheel, f.fork, [0, 48, -18], [18, 4.5, 22], 2).rotation.x = -0.3;
	paintedBatch(wheel, f.rubber);
	const radius = BED.wheel * 1000;
	const axle = group(wheel, "axle", 0, radius, TRAIL * 1000);
	for (const s of sides) {
		const disc = (a: number, b: number, r: number, material: Material) =>
			rod(axle, material, [s * a, 0, 0], [s * b, 0, 0], r);
		disc(5, 19, radius, f.tyre);
		disc(18, 20, radius - 3, f.fork);
		disc(20, 20.8, radius - 5, f.hub);
		disc(20.8, 21.3, 5.4, f.inset);
		// Recessed dimples make rolling distinct from swivel motion.
		for (let j = 0; j < 3; j++) {
			const a = j * 2 * Math.PI / 3, dy = 16 * Math.cos(a), dz = 16 * Math.sin(a);
			rod(axle, f.fork, [s * 20.7, dy, dz], [s * 21, dy, dz], 2.1);
		}
	}
	paintedBatch(axle, f.rubber);
	return {wheel, axle};
};

const endBoard = (parent: THREE.Group, f: Paint, side: number) => {
	const end = group(parent, "arched-end", X * side, 0, 0);
	end.rotation.y = side * Math.PI / 2;
	// The narrow overhanging cap and recessed arch make two distinct curves.
	bow(end, f.edge, 0, 21, 42, 2 * Z + 39, 4);
	bow(end, f.joint, 21, 2.2, 30, 2 * Z + 27, 0.7);
	bow(end, f.wood, 23, 58, 32, 2 * Z + 30, 3);
	box(end, f.wood, [0, shelf + 19, 0], [2 * Z - 12, 38, 27], 2.5);
	const bottom = shelf + 35, top = arch(0) - 78;
	const board = rounded([panel, top - bottom, 16], [22, 4, 6], 2.4);
	mesh(end, f.wood, board, [0, (bottom + top) / 2, 0]);
	// Follow the underside of the arch instead of pushing a square board
	// through the moulding. The print remains planar on the outside.
	const pos = board.attributes.position;
	for (let i = 0; i < pos.count; i++) {
		if (pos.getY(i) > 0)
			pos.setY(i, pos.getY(i) + arch(pos.getX(i)) - crown);
	}
	for (const s of sides) {
		const x = s * Z, h = arch(x) - 24;
		box(end, f.wood, [x, (h + 63) / 2, 0], [32, h - 63, 34], 3);
		box(end, f.trim, [x, 66, 0], [32.3, 8, 34.3], 1.5);
		const slat = s * 226;
		picket(end, f, slat, bottom, arch(slat) - 74, true);
		for (const y of [shelf + 16, deck - 25, rail - 17])
			screw(end, f, x, y, 17);
		box(end, f.trim, [s * 304, deck - 23, 0], [22, 45, 26], 4);
	}
};

const sideRails = (parent: THREE.Group, moving: THREE.Group, f: Paint, side: number) => {
	const frame = group(parent, "long-rail", 0, 0, Z * side);
	frame.rotation.y = side === 1 ? 0 : Math.PI;
	const upper = side > 0 ? moving : frame;
	const span = 2 * X - (side > 0 ? 92 : 34);
	box(upper, f.edge, [0, rail - 15, 0], [span, 30, 27], 3.2);
	box(upper, f.trim, [0, rail - 2, 0], [span - 4, 6, 29], 2.8);
	box(frame, f.wood, [0, shelf + 15, 0], [2 * X - 34, 30, 22], 2.5);
	// The room photo shows the continuous side. The product views show
	// a split rail with two brass hinge barrels and a recessed lower gate.
	for (let i = 0; i < BED.slats; i++) {
		const x = (i - (BED.slats - 1) / 2) * BED.pitch * 1000;
		picket(upper, f, x, side > 0 ? deck + 28 : shelf + 28, rail - 28);
		if (side > 0) {
			const inner = Math.abs(x) < 240;
			picket(frame, f, x, shelf + (inner ? 55 : 28), deck - (inner ? 56 : 30));
		}
	}
	if (side > 0) {
		box(upper, f.wood, [0, deck + 15, 0], [2 * X - 38, 29, 24], 2);
		box(frame, f.joint, [0, deck, 0], [2 * X - 38, 2, 19], 0.7);
		box(frame, f.wood, [0, deck - 16, -4], [2 * X - 38, 30, 32], 2);
		box(frame, f.wood, [0, deck - 44, -2], [484, 26, 19], 2);
		box(frame, f.wood, [0, shelf + 43, -2], [484, 26, 19], 2);
		const brass = surface("#b1935f", 0.32, 0.6);
		for (const s of sides) {
			box(frame, f.trim, [s * 251, (shelf + deck) / 2, 0], [25, deck - shelf - 58, 22], 2);
			const pivot = HINGE.z * 1000 - Z;
			rod(frame, brass, [s * 336, deck, pivot], [s * 402, deck, pivot], 3.4);
			box(upper, brass, [s * 369, deck + 9, 14], [42, 18, 5], 1);
			box(frame, brass, [s * 369, deck - 9, 14], [62, 18, 5], 1);
			for (const dx of [348, 390])
				rod(frame, f.slot, [s * dx, deck, pivot], [s * (dx + 1.4), deck, pivot], 3.5);
		}
	}
	else {
		box(frame, f.wood, [0, deck - 18, -21], [span, 36, 24], 2.5);
		box(frame, f.inset, [0, deck - 40, -23], [span, 8, 21], 1.8);
	}
	for (const s of sides) {
		const x = s * (X - 31);
		const cap = s * (span / 2 - 9);
		box(upper, f.trim, [cap, rail - 15, 0], [26, 35, 31], 4);
		box(upper, f.trim, [cap + 6 * s, rail - 31, 0], [14, 34, 30], 3);
		screw(upper, f, cap - s * 5, rail - 15, 16);
		if (side > 0)
			rod(upper, f.bolt, [s * 555, rail - 15, 0], [s * 579, rail - 15, 0], 5);
		screw(frame, f, x + s * 5, shelf + 16, 11);
		box(frame, f.bolt, [x, deck - 23, -8], [26, 5, 24], 1.5);
	}
};

const cotton = () => {
	const c = document.createElement("canvas");
	c.width = c.height = 256;
	const ctx = c.getContext("2d")!, data = ctx.createImageData(256, 256);
	let seed = 523;
	for (let y = 0; y < 256; ++y) {
		for (let x = 0; x < 256; ++x) {
			seed = (1664525 * seed + 1013904223) >>> 0;
			const i = (y * 256 + x) * 4;
			data.data[i] = data.data[i + 1] = data.data[i + 2] = 224 + ((x ^ y) & 2) * 7 + (seed >>> 28);
			data.data[i + 3] = 255;
		}
	}
	ctx.putImageData(data, 0, 0);
	const texture = new THREE.CanvasTexture(c);
	texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
	texture.repeat.set(10, 5.4);
	texture.anisotropy = 4;
	const fabric = surface("#c6cfe6", 0.94);
	fabric.map = fabric.bumpMap = texture;
	fabric.bumpScale = 0.00036;
	return fabric;
};

const makeMattress = (parent: THREE.Group) => {
	const h = BED.mattress * 1000;
	const width = 2 * X - 44, depth = 2 * Z - 37;
	const cover = rounded([width, h, depth], [46, 6, 28], 17);
	const {position} = cover.attributes, colors: number[] = [];
	for (let i = 0; i < position.count; i++) {
		const x = position.getX(i), z = position.getZ(i), y = position.getY(i);
		const dx = width / 2 - Math.abs(x), dz = depth / 2 - Math.abs(z);
		const edge = Math.min(dx, dz);
		if (y > 0) {
			const tuck = Math.exp(-dx / 47) * Math.sin(z * 0.088 + x * 0.019)
				+ Math.exp(-dz / 41) * Math.cos(x * 0.079 + z * 0.022);
			const loft = 2.2 * (1 - Math.exp(-edge / 85)) + 0.85 * tuck;
			position.setY(i, y + loft * y / (h / 2));
		}
		const shade = 1 - 0.14 * Math.exp(-edge / 24) - 0.25 * Math.exp(-(y + h / 2) / 10);
		colors.push(shade, shade, shade);
	}
	cover.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
	const fabric = cotton();
	fabric.vertexColors = true;
	mesh(parent, fabric, cover, [0, deck + h / 2, 0]).name = "fitted-sheet";
	const piping = surface("#b7c1db", 0.91);
	for (const height of [deck + 7, deck + h - 7]) {
		const points: XYZ[] = [];
		for (let i = 0; i < 4; i++) {
			const x = (i === 0 || i === 3 ? 1 : -1) * (width / 2 - 23);
			const z = (i < 2 ? 1 : -1) * (depth / 2 - 23);
			for (let j = 0; j <= 12; ++j) {
				const a = (i + j / 12) * Math.PI / 2;
				points.push([x + 20 * Math.cos(a), height, z + 20 * Math.sin(a)]);
			}
		}
		for (let i = 0; i < points.length; i++) {
			const a = points[i], b = points[(i + 1) % points.length];
			const v = new THREE.Vector3(...a), w = new THREE.Vector3(...b);
			const line = mesh(parent, piping, new THREE.CylinderGeometry(1.25, 1.25, v.distanceTo(w) + 0.25, 6));
			line.position.copy(v).lerp(w, 0.5);
			line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), w.sub(v).normalize());
		}
	}
};

// Two cheeks around the rail pin, open toward +Z when unlocked. Rotate
// around the shaft fixed to the inside of each end post, not the hinge.
const keeper = (parent: THREE.Group, f: Paint, side: number) => {
	const latch = group(parent, "rail-keeper", side * 572, rail - 15, Z);
	rod(latch, f.trim, [side * 9, 0, 0], [side * 14, 0, 0], 15);
	const u = new THREE.Shape();
	u.moveTo(-22, 12);
	u.lineTo(0, 12);
	u.absarc(0, 0, 12, Math.PI / 2, -Math.PI / 2, true);
	u.lineTo(-22, -12);
	u.quadraticCurveTo(-25, -9, -22, -6.5);
	u.lineTo(0, -6.5);
	u.absarc(0, 0, 6.5, -Math.PI / 2, Math.PI / 2, false);
	u.lineTo(-22, 6.5);
	u.quadraticCurveTo(-25, 9, -22, 12);
	const shape = new THREE.ExtrudeGeometry(u, {depth: 18, bevelSize: 0.6, bevelThickness: 0.65, bevelSegments: 3});
	mesh(latch, f.edge, shape.translate(0, 0, -9).rotateY(Math.PI / 2));
	return latch;
};

const build = (root: THREE.Group) => {
	const f = paints();
	const frame = group(root, "painted-frame");
	frame.scale.setScalar(0.001);
	const upper = new THREE.Group();
	f.slat.vertexColors = true;
	for (const side of sides) {
		endBoard(frame, f, side);
		sideRails(frame, upper, f, side);
	}
	// The lower deck is shaded by the mattress platform. Darken its inside
	// corners and leave the open outer edges brighter.
	const storage = rounded([2 * X - 32, 16, 2 * Z - 27], [20, 4, 14], 2);
	const colors: number[] = [], pos = storage.attributes.position;
	for (let i = 0; i < pos.count; i++) {
		const dx = X - Math.abs(pos.getX(i)), dz = Z - Math.abs(pos.getZ(i));
		const shade = 0.62 + 0.24 * Math.exp(-dz / 115) - 0.27 * Math.exp(-dx / 50) - 0.22 * Math.exp(-dz / 27);
		colors.push(shade, shade, shade);
	}
	storage.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
	mesh(frame, f.slat, storage, [0, shelf + 16, 0]);
	box(frame, f.wood, [0, deck - 9, 0], [2 * X - 30, 18, 2 * Z - 57], 2);
	makeMattress(frame);
	paintedBatch(frame, f.enamel);
	// Rotate each face toward the viewer on that end. Never mirror the ink.
	const print = surface("#ffffff", 0.4);
	print.map = giraffePrint();
	print.polygonOffset = true;
	print.polygonOffsetFactor = -1;
	print.polygonOffsetUnits = -1;
	const sticker = new THREE.PlaneGeometry(251, 418);
	for (const side of sides) {
		const face = mesh(frame, print, sticker, [side * (X + 8.24), 554, 0]);
		face.rotation.y = side * Math.PI / 2;
		face.name = "giraffe-print";
	}
	// Batch only within each rigid subassembly so the hinge, locks and
	// wheel axes remain independent of the painted frame.
	// Retain one cheap box per bar before merging. A single combined box
	// would count the empty gaps between pickets as hits.
	const bars = upper.children.map(part => new THREE.Box3().setFromObject(part));
	paintedBatch(upper, f.enamel);
	const hinge = group(frame, "bed-hinge", 0, HINGE.y * 1000, HINGE.z * 1000);
	upper.name = "drop-rail";
	upper.position.set(0, -deck, Z - HINGE.z * 1000);
	hinge.add(upper);
	const keepers = sides.map(s => keeper(frame, f, s));
	const first = caster(frame, f, CASTERS[0].x, CASTERS[0].z);
	const casters = CASTERS.map(({x, z}, i) => {
		if (!i)
			return first;
		const wheel = first.wheel.clone();
		wheel.position.set(x * 1000, 0, z * 1000);
		frame.add(wheel);
		return {wheel, axle: wheel.getObjectByName("axle")};
	});
	// Reject misses on thin rails and flat panels before testing triangles.
	frame.traverse(o => {
		if (o.isMesh && !o.geometry.boundingBox)
			o.geometry.computeBoundingBox();
	});
	return {hinge, upper, bars, keepers, casters};
};

const keeperCentre = new THREE.Vector3(0, 0, 5);

export class BabyBed extends THREE.Group {
	declare name: string;
	readonly motion = new BedMotion();
	readonly parts: ReturnType<typeof build>;
	private readonly hoverRay = new THREE.Ray();
	private readonly inverse = new THREE.Matrix4();

	constructor () {
		super();
		this.name = "bed";
		this.parts = build(this);
		this.sync();
	}

	// Only a cursor hint: pointer-down still tests the visible triangles.
	overRail (ray: THREE.Ray): boolean {
		const {upper, bars, keepers} = this.parts;
		this.hoverRay.copy(ray).applyMatrix4(this.inverse.copy(upper.matrixWorld).invert());
		for (const bounds of bars) {
			if (this.hoverRay.intersectsBox(bounds))
				return true;
		}
		for (const keeper of keepers) {
			this.hoverRay.copy(ray).applyMatrix4(this.inverse.copy(keeper.matrixWorld).invert());
			if (this.hoverRay.distanceSqToPoint(keeperCentre) < 22 * 22)
				return true;
		}
		return false;
	}

	sync (): void {
		this.parts.hinge.rotation.x = this.motion.angle;
		for (const keeper of this.parts.keepers)
			keeper.rotation.x = this.motion.latch;
		this.parts.casters.forEach(({wheel, axle}, i) => {
			wheel.rotation.y = this.motion.wheels[i].yaw;
			axle.rotation.x = this.motion.wheels[i].spin;
		});
	}
}

export const createBabyBed = () => new BabyBed();
