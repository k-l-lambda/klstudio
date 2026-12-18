import * as THREE from "three";
import {batch, box, finishes, Finishes, group, loft, mesh, oval, rad, rod, surface, tube, XYZ} from "./rockerParts";
import {HangingToy, SeatPendulum} from "../rockerMotion";
import type {ChairState} from "../roomState";
import {makeSeat} from "./rockerSeat";
import {BACK, BACK_RAIL, SWING_AXIS} from "../chairDimensions";


// Fitted to the floor contacts, crossbars, hinge centres and seat lip. The
// 530 mm spacing between uprights is the scale assumption, not a measurement.
const AXIS: XYZ = [0, SWING_AXIS.y, SWING_AXIS.z];
const standX = 265;

const label = (parent: THREE.Group, pos: XYZ, size: [number, number], panel: boolean) => {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = panel ? 224 : 1024;
	const ctx = canvas.getContext("2d")!;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillStyle = "#575961";
	if (panel) {
		ctx.beginPath();
		ctx.moveTo(9, 205);
		ctx.bezierCurveTo(9, -40, 247, -40, 247, 205);
		ctx.closePath();
		ctx.fillStyle = "#acb0b8";
		ctx.fill();
		ctx.strokeStyle = "#676972";
		ctx.lineWidth = 3;
		ctx.stroke();
		ctx.font = "bold 29px sans-serif";
		for (const [i, [x, y]] of [[128, 70], [74, 110], [182, 110], [49, 166], [128, 149], [207, 166]].entries()) {
			ctx.beginPath();
			ctx.arc(x, y, i === 4 ? 31 : 20, 0, Math.PI * 2);
			ctx.fillStyle = "#d9dce2";
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#525662";
			ctx.fillText(["♫", "−", "+", "◷", "", "↔"][i], x, y);
		}
	}
	else {
		ctx.font = "52px sans-serif";
		for (let i = 1; i <= 7; ++i) {
			ctx.fillText(String(i), 128, i * 139 - 57);
			ctx.fillRect(70, i * 139 - 20, 116, 4);
		}
	}
	const mat = surface("#ffffff");
	mat.map = new THREE.CanvasTexture(canvas);
	mat.map.encoding = THREE.sRGBEncoding;
	mat.map.anisotropy = 4;
	mat.transparent = true;
	mat.depthWrite = false;
	const plate = mesh(parent, mat, new THREE.PlaneGeometry(...size), pos);
	plate.name = "legend";
	return plate;
};

// Printed inspection marks curve around the front cross tube.
const railMarkings = (stand: THREE.Group) => {
	const canvas = document.createElement("canvas");
	canvas.width = 1024;
	canvas.height = 128;
	const ctx = canvas.getContext("2d")!;
	ctx.strokeStyle = "#414550";
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.moveTo(14, 98);
	ctx.lineTo(52, 30);
	ctx.lineTo(90, 98);
	ctx.closePath();
	ctx.moveTo(52, 55);
	ctx.lineTo(52, 76);
	ctx.moveTo(52, 82);
	ctx.lineTo(52, 87);
	ctx.stroke();
	ctx.fillStyle = "#505660";
	for (let i = 0; i < 5; i++) {
		ctx.fillRect(112, 38 + i * 12, 243 - (i % 3) * 17, 3);
		ctx.fillRect(375, 38 + i * 12, 127 - (i % 2) * 44, 3);
	}
	ctx.fillStyle = "#faf9f5";
	ctx.fillRect(713, 0, 310, 128);
	ctx.fillStyle = "#b67870";
	ctx.fillRect(716, 4, 300, 15);
	ctx.fillStyle = "#5c6064";
	for (let i = 0; i < 56; i++)
		ctx.fillRect(740 + 4 * i, 38, 1 + (i * 7 % 3), 54);
	const material = surface("#ffffff");
	material.map = new THREE.CanvasTexture(canvas);
	material.map.encoding = THREE.sRGBEncoding;
	material.transparent = true;
	material.depthWrite = false;
	const band = new THREE.CylinderGeometry(14.3, 14.3, 320, 24, 1, true, -1.8, 2.1).scale(1, 1, 1.32);
	const uv = band.attributes.uv;
	for (let i = 0; i < uv.count; i++)
		uv.setXY(i, uv.getY(i), 1 - uv.getX(i));
	mesh(stand, material, band.rotateZ(-Math.PI / 2), [5, 67, 290]).name = "legend";
};

const makeBase = (stand: THREE.Group, f: Finishes) => {
	for (const s of [-1, 1]) {
		const x = s * standX;
		const rail = group(stand, "runner", x, 0, 0);
		loft(rail, f.porcelain, [[0, 60, 304, 24, 21], [0, 62, 290, 27, 27], [0, 69, 212, 23, 27], [0, 80, 79, 22, 25], [0, 81, 57, 21, 23]], 0.44);
		loft(rail, f.alu, [[0, 81, 62, 16, 21], [0, 72, -42, 16, 21], [0, 54, -202, 16, 21],
			[0, 43, -323, 16, 21], [0, 34, -377, 16, 21]], 0.48);
		loft(rail, f.porcelain, [[0, 36, -368, 18, 23], [0, 28, -401, 19, 23], [0, 19, -458, 19, 19],
			[0, 17, -482, 18, 16], [0, 15, -489, 16, 14]], 0.46);
		rod(rail, f.steel, [-17, 79, -2], [17, 79, -2], 4.4);
		rod(rail, f.trim, [-24, 80, 67], [24, 80, 67], 27);
		for (const side of [-1, 1]) {
			rod(rail, f.steel, [24 * side, 80, 67], [26 * side, 80, 67], 8);
			rod(rail, f.button, [26 * side, 80, 67], [26.5 * side, 80, 67], 3);
		}
		loft(rail, f.porcelain, [[0, 7, 306, 20, 24], [0, 20, 304, 28, 35], [0, 69, 295, 29, 40], [0, 123, 278, 28, 37], [0, 137, 274, 27, 35]], 0.47);
		rod(rail, f.trim, [-9, 14, 325], [9, 14, 325], 14);
		rod(rail, f.steel, [-10, 14, 325], [10, 14, 325], 6);
		const socket = rod(rail, f.porcelain, [0, 67, 290], [-s * 57, 67, 290], 20, 15);
		socket.geometry.scale(1, 1, 1.32);
	}
	const y = BACK_RAIL.y * 1000, z = BACK_RAIL.z * 1000;
	// Both cross members have flattened oval sections, with the long axis
	// front-to-back. The rear one runs directly into the rails, without cups.
	rod(stand, f.alu, [-232, 67, 290], [232, 67, 290], 14).geometry.scale(1, 1, 1.32);
	rod(stand, f.alu, [-256, y, z], [256, y, z], 15).geometry.scale(1, 1, 1.43);
	rod(stand, f.porcelain, [-48, y, z], [48, y, z], 17).geometry.scale(1, 1, 1.43);
	box(stand, f.button, [0, y, z + 22], [67, 13, 10], 4);
	box(stand, f.steel, [0, y + 1, z + 26], [58, 9, 5], 2);
	oval(stand, f.button, [0, y + 17, z], [6, 4, 6]);
	box(stand, f.trim, [0, 32, 286], [243, 44, 41], 7);
	box(stand, f.gasket, [122, 31, 290], [3, 13, 10], 1);
	box(stand, f.trim, [0, 48, 289], [115, 12, 33], 4);
	box(stand, f.porcelain, [0, 33, 307], [191, 33, 2], 1);
	box(stand, f.button, [0, 46, 309], [17, 3, 2], 1);
};

// A separate face on the motor housing keeps the switch pickable and lets
// its indicator light up without brightening the surrounding printed panel.
const powerButton = (stand: THREE.Group) => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 128;
	const ctx = canvas.getContext("2d")!;
	ctx.fillStyle = "#d7dce0";
	ctx.fillRect(0, 0, 128, 128);
	ctx.lineWidth = 8;
	ctx.lineCap = "round";
	ctx.strokeStyle = "#4e5962";
	ctx.beginPath();
	ctx.arc(64, 67, 33, -1.03, Math.PI + 1.03);
	ctx.moveTo(64, 25);
	ctx.lineTo(64, 66);
	ctx.stroke();
	const material = surface("#ffffff");
	material.map = new THREE.CanvasTexture(canvas);
	material.map.encoding = THREE.sRGBEncoding;
	const button = mesh(stand, material, new THREE.CircleGeometry(9.1, 32), [standX + 62.6, 866, -11]);
	button.rotation.y = Math.PI / 2;
	button.name = "chair-power";
	return button;
};

const makePylons = (stand: THREE.Group, f: Finishes) => {
	for (const side of [-1, 1]) {
		const pylon = group(stand, "upright", side * standX, 0, 0);
		loft(pylon, f.alu, [[0, 120, 278, 25, 33], [0, 259, 236, 25, 32], [0, 389, 186, 24, 31], [0, 470, 152, 23, 30]], 0.38);
		loft(pylon, f.alu, [[0, 464, 155, 20, 27], [0, 612, 92, 20, 27], [0, 747, 34, 20, 27]], 0.38);
		loft(pylon, f.porcelain, [[0, 462, 155, 27, 34], [0, 477, 149, 27, 34]], 0.38);
		loft(pylon, f.porcelain, [[0, 737, 38, 25, 31], [0, 786, 17, 27, 35], [0, 829, -1, 33, 43], [0, 855, -11, 35, 47]], 0.48);
		const marks = label(pylon, [-side * 20.3, 606, 94], [39, 251], false);
		marks.rotation.set(rad(-23), -side * Math.PI / 2, 0);
		for (const y of [448, 765]) {
			const z = y === 448 ? 165 : 27;
			for (const k of [-1, 1])
				rod(pylon, f.steel, [k * 22, y, z], [k * 26, y, z], 4);
			if (y === 765)
				rod(pylon, f.steel, [-27, y, z + 19], [27, y, z + 19], 3.5);
		}
		const hub = group(pylon, "motor", 0, AXIS[1] * 1000, AXIS[2] * 1000);
		rod(hub, f.porcelain, [-37, 0, 0], [37, 0, 0], 53);
		oval(hub, f.porcelain, [side * 33, 0, 0], [28, 53, 53]);
		rod(hub, f.trim, [-side * 36, 0, 0], [-side * 44, 0, 0], 39);
		box(hub, f.gasket, [0, 24, 46], [13, 8, 9], 2);
		for (const z of [-29, 29])
			rod(hub, f.steel, [-side * 38, 10, z], [-side * 45, 10, z], 3);
		if (side < 0)
			box(hub, f.porcelain, [-48, -20, 0], [31, 23, 91], 9);
		else {
			rod(hub, f.porcelain, [29, 0, 0], [59, 0, 0], 48);
			box(hub, f.porcelain, [54, -19, 0], [27, 25, 100], 10);
			oval(hub, f.button, [53, -34, 0], [10, 7, 29]);
		}
	}
};

const makeHangers = (seat: THREE.Group, f: Finishes) => {
	for (const s of [-1, 1]) {
		const x = s * 208;
		const bearing = group(seat, "bearing", x, AXIS[1] * 1000, AXIS[2] * 1000);
		rod(bearing, f.gasket, [s * 4, 0, 0], [s * 15, 0, 0], 34);
		rod(bearing, f.trim, [-s * 18, 0, 0], [s * 6, 0, 0], 32);
		oval(bearing, f.porcelain, [-s * 17, 0, 0], [10, 32, 32]);
		box(bearing, f.button, [0, 0, 30], [17, 12, 7], 3);
		const rodPath: XYZ[] = [[x, 845, -16], [s * 205, 770, -49], [s * 208, 684, -81],
			[s * 215, 577, -108], [s * 218, 507, -108], [s * 218, 474, -83], [s * 218, 462, -4]];
		tube(seat, f.alu, rodPath, 11.5, 48);
		rod(seat, f.porcelain, rodPath[0], [s * 205, 796, -38], 16, 14);
		rod(seat, f.steel, [x - 16, 813, -30], [x + 16, 813, -30], 4);
	}
};

// Static contact occlusion for the skids and the narrow cross rails.
const makeShadow = (stand: THREE.Group) => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 512;
	const ctx = canvas.getContext("2d")!;
	ctx.setTransform(0.48, 0, 0, 0.48, 256, 256);
	ctx.lineCap = "round";
	for (const s of [-1, 1]) {
		for (const [z, r] of [[310, 70], [-462, 60]]) {
			const gradient = ctx.createRadialGradient(standX * s, z, 9, standX * s, z, r);
			gradient.addColorStop(0, "#ffffffc0");
			gradient.addColorStop(1, "#ffffff00");
			ctx.fillStyle = gradient;
			ctx.fillRect(standX * s - r, z - r, 2 * r, 2 * r);
		}
		ctx.strokeStyle = "#ffffff09";
		ctx.lineWidth = 60;
		ctx.beginPath();
		ctx.moveTo(standX * s, -460);
		ctx.lineTo(standX * s, 310);
		ctx.stroke();
	}
	const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1067, 1067).rotateX(-Math.PI / 2),
		new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false, opacity: 0.52, color: 0x190e08}));
	shadow.name = "contact-shadow";
	shadow.position.y = 0.4;
	stand.add(shadow);
};

export class RockingChair extends THREE.Group {
	declare name: string;
	readonly pivot: THREE.Group;
	private readonly mobile: ReturnType<typeof makeSeat>;
	readonly controlPanel: THREE.Mesh;
	readonly powerKey: THREE.Mesh;
	private readonly swing = new SeatPendulum();
	private hovered = false;
	private readonly toys = [new HangingToy(0.102, 1.45), new HangingToy(0.113, 1.22)];
	private readonly axis = new THREE.Vector3(1, 0, 0);
	private readonly down = new THREE.Vector3(0, -1, 0);
	private readonly rotation = new THREE.Quaternion();
	private movingToys = false;
	private remainder = 0;
	private lastFrame = 0;
	private targetFold = 0;
	private lastDrag = 0;

	constructor () {
		super();
		this.name = "rocking-chair";
		const root: THREE.Group = this;
		const f = finishes();
		const stand = group(root, "stand");
		stand.scale.setScalar(0.001);
		makeBase(stand, f);
		railMarkings(stand);
		makePylons(stand, f);
		makeShadow(stand);
		this.pivot = group(root, "swing", ...AXIS);
		const seat = group(this.pivot, "cradle", 0, -AXIS[1], -AXIS[2]);
		seat.scale.setScalar(0.001);
		makeHangers(seat, f);
		this.mobile = makeSeat(seat, f);
		batch(stand);
		this.controlPanel = label(stand, [standX + 62, AXIS[1] * 1000 + 15, AXIS[2] * 1000], [79, 54], true);
		this.controlPanel.rotation.y = Math.PI / 2;
		this.powerKey = powerButton(stand);
		this.mobile.hangers.forEach(toy => batch(toy));
		this.pose();
	}

	get backAngle (): number {
		return this.mobile.back.rotation.x;
	}

	setRecline (degrees: number): void {
		this.mobile.recline(THREE.MathUtils.clamp(degrees, BACK.min, BACK.max));
	}

	setRunning (on: boolean): void {
		this.swing.power(on);
		this.highlight(this.hovered);
	}

	highlight (hover: boolean): void {
		this.hovered = hover;
		const material = this.powerKey.material as THREE.MeshStandardMaterial;
		material.emissive.setHex(this.swing.powered ? 0x006b57 : 0);
		if (hover)
			material.emissive.addScalar(0.22);
	}

	// Project the tangent to the pendulum arc at the picked point. Its screen
	// direction changes with the view, so dragging works from either side.
	dragAxis (hit: THREE.Vector3, camera: THREE.Camera, width: number, height: number): THREE.Vector2 {
		const local = this.pivot.worldToLocal(hit.clone());
		local.applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.01);
		const delta = this.pivot.localToWorld(local).project(camera).sub(hit.clone().project(camera));
		const axis = new THREE.Vector2(delta.x * width / 2, -delta.y * height / 2);
		return axis.lengthSq() < 0.04 ? new THREE.Vector2(0, -0.005) : axis.multiplyScalar(0.01 / axis.lengthSq());
	}

	grab (): void {
		this.swing.held = true;
		this.lastDrag = performance.now();
		this.swing.speed = 0;
	}

	drag (angle: number): void {
		const now = performance.now();
		this.swing.drag(angle, (now - this.lastDrag) / 1000);
		this.pivot.rotation.x = this.swing.angle;
		this.lastDrag = now;
	}

	release (): void {
		if (performance.now() - this.lastDrag > 80)
			this.swing.speed = 0;
		this.swing.release();
	}

	fold (down: boolean): void {
		this.mobile.bar.visible = true;
		this.targetFold = down ? rad(69) : 0;
	}

	pose (angle = 0, folded = false, attached = true): void {
		this.swing.pose(rad(angle));
		this.highlight(this.hovered);
		this.remainder = this.lastFrame = 0;
		this.fold(folded);
		this.mobile.bar.visible = attached;
		this.pivot.rotation.x = this.swing.angle;
		this.mobile.bar.rotation.x = this.targetFold;
		this.movingToys = this.updateToys(0);
	}

	snapshot (): ChairState {
		const {angle, speed, powered, held, active} = this.swing;
		return {
			angle, speed, powered, free: held || active,
			recline: Math.round(90 - THREE.MathUtils.radToDeg(this.backAngle)),
			bar: this.mobile.bar.rotation.x, attached: this.mobile.bar.visible, folded: !!this.targetFold,
			toys: this.toys.map(t => t.snapshot()),
		};
	}

	restore (state: ChairState): void {
		this.setRecline(state.recline);
		this.pose(THREE.MathUtils.radToDeg(state.angle), state.folded, state.attached);
		this.swing.speed = state.speed;
		if (state.powered || state.free)
			this.setRunning(state.powered);
		this.mobile.bar.rotation.x = state.bar;
		this.updateToys(0);
		state.toys.forEach(({direction, displacement}, i) => {
			this.toys[i].restore(direction, displacement);
			this.orientToy(i);
		});
	}

	toyIndex (object: THREE.Object3D): number {
		return this.mobile.hangers.findIndex(toy => toy.getObjectById(object.id));
	}

	toyCentre (index: number): THREE.Vector3 {
		const toy = this.toys[index];
		return this.pivot.parent.localToWorld(toy.anchor.clone().addScaledVector(toy.direction, toy.length));
	}

	holdToy (index: number, held: boolean): void {
		this.toys[index].held = held;
	}

	pullToy (index: number, local: THREE.Vector3): void {
		this.toys[index].pull(local);
		this.orientToy(index);
	}

	private orientToy (index: number): void {
		const toy = this.mobile.hangers[index];
		// Undo the two parent rotations, then tilt the strap in the stand frame.
		toy.quaternion.setFromAxisAngle(this.axis, -this.mobile.bar.rotation.x - this.swing.angle);
		toy.quaternion.multiply(this.rotation.setFromUnitVectors(this.down, this.toys[index].direction));
		toy.rotateY(index === 0 ? 0.36 : -0.36);
	}

	private updateToys (dt: number): boolean {
		const {bar, hangers} = this.mobile;
		let active = false;
		for (const [i, toy] of this.toys.entries()) {
			toy.anchor.copy(hangers[i].position).applyAxisAngle(this.axis, bar.rotation.x)
				.add(bar.position).multiplyScalar(0.001).sub(this.pivot.position)
				.applyAxisAngle(this.axis, this.swing.angle).add(this.pivot.position);
			if (!dt || !bar.visible)
				toy.reset();
			else if (toy.step(dt))
				active = true;
			this.orientToy(i);
		}
		return active;
	}

	advance (now: number): boolean {
		const dt = 1 / 120;
		this.remainder += this.lastFrame ? Math.min((now - this.lastFrame) / 1000, 0.25) : dt;
		const bar = this.mobile.bar.rotation;
		while (this.remainder >= dt) {
			this.remainder -= dt;
			bar.x += THREE.MathUtils.clamp(this.targetFold - bar.x, -1.65 * dt, 1.65 * dt);
			this.swing.step(dt);
			this.pivot.rotation.x = this.swing.angle;
			this.movingToys = this.updateToys(dt);
		}
		const active = this.swing.active || this.movingToys || bar.x !== this.targetFold;
		this.lastFrame = active ? now : 0;
		return active;
	}
}
