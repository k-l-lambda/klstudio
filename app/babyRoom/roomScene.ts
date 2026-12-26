// Baby room: three.js scene framework. A room shell (floor, walls, window light), orbit camera with presets,
// render on demand, and a slot for models (built in code or loaded as glTF) to be added later.

import * as THREE from "three";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader";
import {RoomEnvironment} from "three/examples/jsm/environments/RoomEnvironment";
import type {RoomState} from "./roomState";
import type {RoomPhysics} from "./roomPhysics";
import {RoomOcclusion} from "./roomOcclusion";
import {RoomFur} from "./roomFur";
import {BACK} from "./chairDimensions";
import {MAT, PANELS} from "./matDimensions";
import {DEFAULT_DESK, DeskSetting} from "./deskDimensions";
import type {PeekabooBear} from "./models/peekabooBear";
import {BEAR} from "./bearMotion";
import type {BabyBed} from "./models/babyBed";
import type {PeanutDesk} from "./models/peanutDesk";
import type {EKeyboard} from "./models/eKeyboard";
import {DEFAULT_KEYBOARD, KEYBOARD, KeyboardSetting} from "./keyboardDimensions";
import type {RockingChair} from "./models/rockingChair";
import type {KubDrum} from "./models/kubDrum";


// Room size in metres: width (x), depth (z), height (y). The floor's centre is the origin.
export const ROOM = {width: 4, depth: 3.5, height: 2.7};


export interface CameraPreset {
	name: string;
	label: string;
	model?: string;
	fov?: number;
	minAspect?: number;
	alignYaw?: boolean;
	position: [number, number, number];
	target: [number, number, number];
}


export const BEAR_POSITION: [number, number, number] = [0.19, MAT.thickness, 0.73];
export const BED_POSITION: [number, number, number] = [-1.49, 0, 0.52];
export const CHAIR_POSITION: [number, number, number] = [0.67, 0, -0.86];
export const SLIPPER_POSITION: [number, number, number] = [-0.78, 0, -0.55];
export const DESK_POSITION: [number, number, number] = [1.17, 0, 0.32];
export const MAT_POSITION: [number, number, number] = [-0.22, 0, 0.57];
export const DRUM_POSITION: [number, number, number] = [MAT_POSITION[0] - MAT.pitch / 2, MAT.thickness, MAT_POSITION[2] - 0.27];

export const CAMERA_PRESETS: CameraPreset[] = [
	{name: "door", label: "门口", position: [1.6, 1.6, 3.2], target: [0, 0.8, 0]},
	{name: "corner", label: "墙角", position: [-1.7, 2.3, 1.5], target: [0.3, 0.6, -0.4]},
	{name: "top", label: "俯视", position: [0, 6.5, 0.01], target: [0, 0, 0]},
	{name: "play", label: "互动", minAspect: 0.98, position: [-0.19, 2.28, 2.46], target: [-0.37, 0.12, 0.07]},
	// Model presets are relative to the current object origin, not its startup position.
	{name: BEAR, model: BEAR, label: "躲猫猫熊", fov: 36, minAspect: 0.89, alignYaw: true, position: [0.075, 0.248, 0.685], target: [0, 0.14, 0.03]},
	{name: "bed", model: "bed", label: "婴儿床", fov: 37, minAspect: 1.15, alignYaw: true, position: [-1.36, 1.21, 1.91], target: [0, 0.436, 0]},
	{name: "ekeyboard", model: "ekeyboard", label: "电子琴", fov: 40, minAspect: 1.44, alignYaw: true, position: [0.064, 0.369, 0.361], target: [0, 0.048, -0.015]},
	{name: "peanut-desk", model: "peanut-desk", label: "花生桌", fov: 40, minAspect: 1.1, alignYaw: true, position: [-0.38, 0.8, 1.14], target: [0, 0.275, -0.02]},
	{name: "mat", model: "mat", label: "游戏垫", minAspect: 1.15, position: [0.26, 1.25, 2.04], target: [0, 0.12, 0]},
	// Leave headroom to lift the whole sofa by an ear in the furnished room.
	{name: "sofa", model: "tiger-sofa", label: "沙发", position: [1.04, 0.81, 0.63], target: [0, 0.31, 0]},
	{name: "rocking-chair", model: "rocking-chair", label: "摇椅", fov: 39, position: [0.91, 0.89, 1.54], target: [0, 0.383, -0.02]},
	{name: "cock-slipper", model: "cock-slipper", label: "小鸡拖鞋", fov: 40, minAspect: 0.98, position: [0.316, 0.152, 0.161], target: [0, 0.032, 0]},
	{name: "kub-drum", model: "kub-drum", label: "乐手鼓", fov: 33, minAspect: 0.81, position: [0.26, 0.293, 0.46], target: [-0.011, 0.077, 0.006]},
];


export type RoomControl = {kind: "chair-power" | "chair-panel" | "drum-power" | "bed-rail" | "bear-foot"}
	| {kind: "blanket", uv: THREE.Vector2, point: THREE.Vector3, plane: THREE.Plane}
	| {kind: "bear-ear", index: number, point: THREE.Vector3, plane: THREE.Plane}
	| {kind: "keyboard", key: THREE.Object3D}
	| {kind: "swing", axis: THREE.Vector2, angle: number}
	| {kind: "toy", index: number, plane: THREE.Plane, offset: THREE.Vector3};

export interface ModelOptions {
	position?: [number, number, number];
	rotationY?: number;     // radians
	scale?: number;
	shadows?: boolean;      // cast and receive (default true)
}


const disposeObject = (root: THREE.Object3D): void => {
	root.traverse(obj => {
		const mesh = obj as THREE.Mesh;
		if (mesh.geometry)
			mesh.geometry.dispose();

		const materials = Array.isArray(mesh.material) ? mesh.material : (mesh.material ? [mesh.material] : []);
		materials.forEach(m => {
			Object.values(m).forEach((v: unknown) => {
				if (v instanceof THREE.Texture)
					(v as THREE.Texture).dispose();
			});
			m.dispose();
		});
	});
};


export class RoomScene {
	readonly renderer: THREE.WebGLRenderer;
	readonly scene = new THREE.Scene();
	readonly camera = new THREE.PerspectiveCamera(50, 1, 0.05, 50);
	readonly controls: OrbitControls;

	// the room shell and the furniture / props group (models go here)
	readonly shell = new THREE.Group();
	readonly models = new THREE.Group();

	private readonly ao = new RoomOcclusion(ROOM);
	private readonly fur = new RoomFur();
	private studioFloor: THREE.Mesh | null = null;
	private physics: RoomPhysics | null = null;
	private drum: KubDrum | null = null;
	bear: PeekabooBear | null = null;
	bed: BabyBed | null = null;
	private railFrame = 0;
	keyboard: EKeyboard | null = null;
	desk: PeanutDesk | null = null;
	chair: RockingChair | null = null;
	private readonly pointer = new THREE.Raycaster();
	private readonly pressHits = new WeakMap<PointerEvent, THREE.Intersection | null>();
	private hovered: "chair-power" | "drum-power" | "bed-rail" | "bear-foot" | null = null;
	private followDrum = false;
	private readonly lastDrumPosition = new THREE.Vector3();
	private renderPending = false;
	private shadowDirty = true;
	private studioWarmup = 0;
	private disposed = false;
	private loader = new GLTFLoader();


	constructor (canvas: HTMLCanvasElement) {
		this.renderer = new THREE.WebGLRenderer({canvas, antialias: true});
		this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
		this.renderer.outputEncoding = THREE.sRGBEncoding;
		this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
		this.renderer.toneMappingExposure = 1.0;
		this.renderer.shadowMap.enabled = true;
		this.renderer.shadowMap.autoUpdate = false;
		this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

		this.scene.background = new THREE.Color(0xf3eee7);

		// image-based light for reflections on glossy materials (leather, lacquer)
		const pmrem = new THREE.PMREMGenerator(this.renderer);
		this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
		pmrem.dispose();

		this.controls = new OrbitControls(this.camera, canvas);
		this.controls.enableDamping = false;
		this.controls.minDistance = 0.18;
		this.controls.maxDistance = 10;
		this.controls.maxPolarAngle = Math.PI * 0.495;   // stay above the floor
		this.controls.addEventListener("change", () => this.requestRender(false));

		this.shell.name = "shell";
		this.models.name = "models";
		this.scene.add(this.shell, this.models);

		this.buildLights();
		this.buildShell();
		this.ao.add(this.shell);
		this.scene.onBeforeRender = () => {
			this.ao.update(!this.shell.visible, this.desk?.height ?? 0, this.bed?.motion);
			this.fur.update(this.camera, canvas.height / this.renderer.getPixelRatio());
		};
		// the environment map is for reflections on models; the shell is lit by the lights
		this.shell.traverse(o => {
			const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial;
			if (m && m.isMeshStandardMaterial)
				m.envMapIntensity = 0.25;
		});
		this.setPreset("door");
	}


	private buildLights (): void {
		this.scene.add(new THREE.HemisphereLight(0xfff8ee, 0xb8a58e, 0.3));

		// daylight through the window on the left wall
		const sun = new THREE.DirectionalLight(0xfff2dc, 1.4);
		sun.position.set(-ROOM.width * 0.5 - 2, 3.2, 0.4);
		sun.target.position.set(0.4, 0, 0);
		sun.castShadow = true;
		sun.shadow.mapSize.set(2048, 2048);
		sun.shadow.bias = -0.0005;
		const s = sun.shadow.camera as THREE.OrthographicCamera;
		s.left = -4.5; s.right = 4.5; s.top = 4.5; s.bottom = -4.5; s.near = 0.5; s.far = 14;
		this.scene.add(sun, sun.target);

		// warm ceiling lamp
		const lamp = new THREE.PointLight(0xffd9a8, 0.45, 8, 2);
		lamp.position.set(0, ROOM.height - 0.25, 0);
		this.scene.add(lamp);
	}


	private buildShell (): void {
		const {width: W, depth: D, height: H} = ROOM;

		const floorMat = new THREE.MeshStandardMaterial({color: 0xd9b88f, roughness: 0.75});
		const wallMat = new THREE.MeshStandardMaterial({color: 0xf7efe4, roughness: 0.95});
		const accentMat = new THREE.MeshStandardMaterial({color: 0xcfe3ea, roughness: 0.95});
		const trimMat = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.6});

		const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
		floor.name = "floor";
		floor.rotation.x = -Math.PI / 2;
		floor.receiveShadow = true;
		this.shell.add(floor);

		// back wall (accent colour), left wall with the window opening, right wall; the front stays open
		const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), accentMat);
		back.name = "wall-back";
		back.position.set(0, H / 2, -D / 2);
		back.receiveShadow = true;
		this.shell.add(back);

		const right = new THREE.Mesh(new THREE.PlaneGeometry(D, H), wallMat);
		right.name = "wall-right";
		right.position.set(W / 2, H / 2, 0);
		right.rotation.y = -Math.PI / 2;
		right.receiveShadow = true;
		this.shell.add(right);

		this.shell.add(this.windowWall(D, H, wallMat, trimMat));

		// ceiling: faces down, so it is culled from cameras above (top view) but still blocks the sun over the walls
		const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 1}));
		ceiling.name = "ceiling";
		ceiling.position.y = H;
		ceiling.rotation.x = Math.PI / 2;
		ceiling.castShadow = true;
		this.shell.add(ceiling);

		// skirting boards
		const skirt = (length: number, x: number, z: number, ry: number): void => {
			const m = new THREE.Mesh(new THREE.BoxGeometry(length, 0.08, 0.015), trimMat);
			m.position.set(x, 0.04, z);
			m.rotation.y = ry;
			this.shell.add(m);
		};
		skirt(W, 0, -D / 2 + 0.008, 0);
		skirt(D, W / 2 - 0.008, 0, Math.PI / 2);
		skirt(D, -W / 2 + 0.008, 0, Math.PI / 2);
	}


	// the left wall (x = -W/2) with a window opening: a wall shape with a hole, and a simple frame
	private windowWall (D: number, H: number, wallMat: THREE.Material, trimMat: THREE.Material): THREE.Group {
		const g = new THREE.Group();
		g.name = "wall-left";
		const win = {z: 0.2, y: 1.45, w: 1.3, h: 1.2};

		const shape = new THREE.Shape();
		shape.moveTo(-D / 2, 0);
		shape.lineTo(D / 2, 0);
		shape.lineTo(D / 2, H);
		shape.lineTo(-D / 2, H);
		shape.closePath();
		const hole = new THREE.Path();
		hole.moveTo(win.z - win.w / 2, win.y - win.h / 2);
		hole.lineTo(win.z + win.w / 2, win.y - win.h / 2);
		hole.lineTo(win.z + win.w / 2, win.y + win.h / 2);
		hole.lineTo(win.z - win.w / 2, win.y + win.h / 2);
		hole.closePath();
		shape.holes.push(hole);

		// casts the shadow that leaves a patch of sunlight on the floor through the opening
		const wall = new THREE.Mesh(new THREE.ShapeGeometry(shape), wallMat);
		wall.castShadow = true;
		wall.receiveShadow = true;
		g.add(wall);

		const bar = (w: number, h: number, x: number, y: number): void => {
			const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), trimMat);
			m.position.set(x, y, 0);
			m.castShadow = true;
			g.add(m);
		};
		bar(win.w + 0.08, 0.05, win.z, win.y - win.h / 2);
		bar(win.w + 0.08, 0.05, win.z, win.y + win.h / 2);
		bar(0.05, win.h, win.z - win.w / 2, win.y);
		bar(0.05, win.h, win.z + win.w / 2, win.y);
		bar(0.035, win.h, win.z, win.y);

		// wall local x runs along the room's z; face it into the room
		g.position.set(-ROOM.width / 2, 0, 0);
		g.rotation.y = Math.PI / 2;
		return g;
	}


	// ── models ──────────────────────────────────────────

	addModel (object: THREE.Object3D, options: ModelOptions = {}): THREE.Object3D {
		const {position = [0, 0, 0], rotationY = 0, scale = 1, shadows = true} = options;
		object.position.set(...position);
		object.rotation.y = rotationY;
		object.scale.setScalar(scale);
		if (shadows) {
			object.traverse(o => {
				if ((o as THREE.Mesh).isMesh && o.name !== "legend") {
					o.castShadow = true;
					o.receiveShadow = true;
				}
			});
		}
		this.ao.add(object);
		if (this.renderer.capabilities.isWebGL2)
			this.fur.add(object);
		if (object.name === BEAR)
			this.bear = object as PeekabooBear;
		if (object.name === "bed")
			this.bed = object as BabyBed;
		if (object.name === "ekeyboard")
			this.keyboard = object as EKeyboard;
		if (object.name === "peanut-desk")
			this.desk = object as PeanutDesk;
		if (object.name === "rocking-chair")
			this.chair = object as RockingChair;
		if (object.name === "kub-drum")
			this.drum = object as KubDrum;
		this.models.add(object);
		// With ANGLE the otherwise static studio can miss a mirrored crest
		// or patch during initial GPU uploads. Four frames gave stable draws.
		this.studioWarmup = object.name === "cock-slipper" ? 3 : 0;
		this.requestRender();
		return object;
	}


	async loadModel (url: string, options: ModelOptions = {}): Promise<THREE.Object3D> {
		const gltf = await this.loader.loadAsync(url);
		if (this.disposed) {
			disposeObject(gltf.scene);
			throw new Error("scene disposed while loading");
		}
		return this.addModel(gltf.scene, options);
	}


	removeModel (object: THREE.Object3D): void {
		this.hoverPower(null);
		if (object === this.bear) {
			this.bear.dispose();
			this.bear = null;
		}
		if (object === this.bed) {
			this.bed = null;
			this.railFrame = 0;
		}
		if (object === this.keyboard) {
			this.keyboard.dispose();
			this.keyboard = null;
		}
		if (object === this.desk)
			this.desk = null;
		if (object === this.chair)
			this.chair = null;
		if (object === this.drum)
			this.drum = null;
		this.fur.remove(object);
		this.ao.remove(object);
		this.physics?.remove(object);
		this.models.remove(object);
		disposeObject(object);
		this.requestRender();
	}


	clearModels (): void {
		[...this.models.children].forEach(o => this.removeModel(o));
	}


	// Keep the right lobe free for the existing drum placement control.
	addKeyboard (keyboard: EKeyboard): void {
		this.addModel(keyboard);
		this.placeKeyboard();
	}

	private placeKeyboard (): void {
		const desk = this.models.getObjectByName("peanut-desk"), keys = this.models.getObjectByName("ekeyboard");
		if (!desk || !keys || !this.desk)
			return;
		keys.position.set(KEYBOARD.deskX, this.desk.height, KEYBOARD.deskZ).applyQuaternion(desk.quaternion).add(desk.position);
		keys.quaternion.copy(desk.quaternion);
	}

	// Load WASM only for the furnished room; studio reference shots stay static.
	async enablePhysics (saved: RoomState | null = null): Promise<void> {
		// Position the visible models before the first paint (also if WASM is
		// unavailable). Keep reset transforms separate from the loaded poses.
		const defaults = new Map<THREE.Object3D, {start: THREE.Vector3, orientation: THREE.Quaternion}>();
		if (saved) {
			const newMat = !saved.bodies[PANELS[0]];
			for (const object of this.models.children) {
				const pose = saved.bodies[object.name];
				if (pose && object !== this.chair) {
					defaults.set(object, {start: object.position.clone(), orientation: object.quaternion.clone()});
					const p = object.position.fromArray(pose.position);
					object.quaternion.fromArray(pose.rotation).normalize();
					if (newMat) {
						// Migrate the old factory drum position onto the mat, but keep
						// user placements and lift any resting props clear of the foam.
						const drum = object === this.drum;
						const margin = drum ? 0.12 : object.name === "tiger-sofa" ? 0.34 : 0.09;
						if (drum && Math.hypot(p.x + 0.48, p.z + 1.23, p.y) < 0.003)
							p.set(...DRUM_POSITION);
						else if (Math.abs(p.x - MAT_POSITION[0]) < MAT.width / 2 + margin
							&& Math.abs(p.z - MAT_POSITION[2]) < MAT.depth / 2 + margin && p.y < MAT.thickness) {
							p.y += MAT.thickness;
							pose.sleeping = false;
						}
					}
				}
			}
			// Older snapshots may have moved or lowered the table. Keep reset
			// on the original desk, but spawn the new toy on the restored one.
			const keys = this.models.getObjectByName("ekeyboard");
			if (keys && !saved.bodies.ekeyboard) {
				defaults.set(keys, {start: keys.position.clone(), orientation: keys.quaternion.clone()});
				this.placeKeyboard();
			}
		}
		const {RoomPhysics, initPhysics} = await import("./roomPhysics");
		await initPhysics();
		if (!this.disposed && !this.physics) {
			this.physics = new RoomPhysics(this, ROOM, defaults, saved);
			this.requestRender();
			if (this.drum?.powered)
				this.physics.power(true);
		}
	}


	snapshot (): RoomState | null {
		return this.physics?.snapshot() ?? null;
	}


	setDrumPower (on: boolean, phase = 0): void {
		this.drum?.setPower(on, phase);
		this.physics?.power(on);
		this.requestRender();
	}


	// Position the HUD next to the printed plate. Only the ray hit below
	// triggers it; an empty part of this screen rectangle is not a target.
	panelBounds (): THREE.Box2 | null {
		if (!this.chair)
			return null;
		const canvas = this.renderer.domElement;
		const panel = this.chair.controlPanel, vertices = panel.geometry.attributes.position;
		const bounds = new THREE.Box2(), p = new THREE.Vector3();
		for (let i = 0; i < vertices.count; i++) {
			p.fromBufferAttribute(vertices, i).applyMatrix4(panel.matrixWorld).project(this.camera);
			if (p.z >= -1 && p.z <= 1)
				bounds.expandByPoint(new THREE.Vector2((p.x + 1) * canvas.clientWidth / 2, (1 - p.y) * canvas.clientHeight / 2));
		}
		return bounds.isEmpty() ? null : bounds;
	}


	private cast (x: number, y: number): void {
		const {left, top, width, height} = this.renderer.domElement.getBoundingClientRect();
		this.pointer.setFromCamera(new THREE.Vector2(2 * (x - left) / width - 1, 1 - 2 * (y - top) / height), this.camera);
	}


	// The stage checks the controls before the canvas starts a physics drag.
	// Both see the same event, so share one exact, occlusion-aware hit.
	pressHit (event: PointerEvent): THREE.Intersection | null {
		const cached = this.pressHits.get(event);
		if (cached !== undefined)
			return cached;
		this.cast(event.clientX, event.clientY);
		const hit = this.firstVisibleHit();
		this.pressHits.set(event, hit);
		return hit;
	}

	private firstVisibleHit (): THREE.Intersection | null {
		return this.pointer.intersectObjects(this.models.children, true).find(h => {
			for (let parent = h.object; parent; parent = parent.parent) {
				if (!parent.visible)
					return false;
			}
			return true;
		}) ?? null;
	}

	pickControl (x: number, y: number, hover = false): RoomControl | null {
		this.cast(x, y);
		if (hover) {
			const ray = this.pointer;
			if (!(this.drum && ray.intersectObject(this.drum.powerKey).length)
				&& !(this.chair && (ray.intersectObject(this.chair.powerKey).length || ray.intersectObject(this.chair.controlPanel).length)))
				return this.bear?.overFoot(ray.ray) ? {kind: "bear-foot"} : this.bed?.overRail(ray.ray) ? {kind: "bed-rail"} : null;
		}
		return this.controlFor(this.firstVisibleHit(), hover);
	}

	controlFor (hit: THREE.Intersection | null, hover = false): RoomControl | null {
		if (!hit)
			return null;
		if (!hover && this.bear) {
			const index = this.bear.ears.findIndex(ear => hit.object === ear.outer || hit.object === ear.lining);
			if (index >= 0 || hit.object === this.bear.blanket.mesh && hit.uv) {
				const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(this.camera.getWorldDirection(new THREE.Vector3()), hit.point);
				return index >= 0 ? {kind: "bear-ear", index, point: hit.point, plane}
					: {kind: "blanket", uv: hit.uv!, point: hit.point, plane};
			}
		}
		if (this.bear?.isSwitch(hit.object, hit.point))
			return {kind: "bear-foot"};
		if (this.bed && (this.bed.parts.hinge.getObjectById(hit.object.id) || this.bed.parts.keepers.some(k => k.getObjectById(hit.object.id))))
			return {kind: "bed-rail"};
		if (!hover && this.keyboard) {
			for (let key = hit.object; key; key = key.parent) {
				if (key.userData.note !== undefined || key.userData.pad !== undefined)
					return {kind: "keyboard", key};
			}
		}
		if (hit.object === this.drum?.powerKey)
			return {kind: "drum-power"};
		if (hit.object === this.chair?.powerKey)
			return {kind: "chair-power"};
		if (hit.object === this.chair?.controlPanel)
			return {kind: "chair-panel"};
		if (hover || !this.chair || !this.chair.pivot.getObjectById(hit.object.id))
			return null;
		const index = this.chair.toyIndex(hit.object);
		if (index >= 0) {
			const normal = this.camera.getWorldDirection(new THREE.Vector3());
			const offset = this.chair.toyCentre(index).sub(hit.point);
			return {kind: "toy", index, offset, plane: new THREE.Plane().setFromNormalAndCoplanarPoint(normal, hit.point)};
		}
		const canvas = this.renderer.domElement;
		return {kind: "swing", angle: this.chair.pivot.rotation.x,
			axis: this.chair.dragAxis(hit.point, this.camera, canvas.clientWidth, canvas.clientHeight)};
	}


	dragBearCloth (e: PointerEvent, plane: THREE.Plane): void {
		const grip = this.bear?.blanket.grip ?? this.bear?.earGrip;
		if (grip) {
			this.cast(e.clientX, e.clientY);
			this.pointer.ray.intersectPlane(plane, grip.target);
		}
	}

	dragToy (e: PointerEvent, hit: Extract<RoomControl, {kind: "toy"}>): void {
		this.cast(e.clientX, e.clientY);
		const point = this.pointer.ray.intersectPlane(hit.plane, new THREE.Vector3());
		if (point && this.chair)
			this.chair.pullToy(hit.index, this.chair.pivot.parent.worldToLocal(point.add(hit.offset)));
	}


	hoverPower (control: RoomControl | null): void {
		const key = control?.kind === "chair-power" || control?.kind === "drum-power" || control?.kind === "bed-rail" || control?.kind === "bear-foot" ? control.kind : null;
		if (key === this.hovered)
			return;
		const highlight = this.hovered === "chair-power" || this.hovered === "drum-power" || key === "chair-power" || key === "drum-power";
		this.hovered = key;
		this.renderer.domElement.style.cursor = key ? "pointer" : "";
		if (highlight) {
			this.chair?.highlight(key === "chair-power");
			this.drum?.highlight(key === "drum-power");
			this.requestRender(false);
		}
	}


	placeDrumOnDesk (): boolean {
		return this.physics?.placeDrumOnDesk() ?? false;
	}


	adjustDesk (setting: DeskSetting): void {
		if (!this.desk)
			return;
		this.desk.adjust(setting);
		this.physics?.adjustDesk(this.desk.height);
		this.requestRender();
	}


	adjustKeyboard (setting: KeyboardSetting): void {
		this.keyboard?.adjust(setting);
		this.physics?.adjustKeyboard(setting);
		this.requestRender();
	}

	resetModels (): void {
		this.bear?.reset();
		this.bed?.motion.restore();
		this.bed?.sync();
		this.keyboard?.resetSound();
		this.adjustKeyboard(DEFAULT_KEYBOARD);
		this.adjustDesk(DEFAULT_DESK);
		this.chair?.pose();
		this.chair?.setRecline(BACK.neutral);
		this.setDrumPower(false);
		this.physics?.reset();
	}


	// ── camera / rendering ──────────────────────────────

	setPreset (name: string): void {
		const p = CAMERA_PRESETS.find(c => c.name === name);
		if (!p)
			return;
		this.followDrum = name === "kub-drum" && this.shell.visible;
		this.camera.fov = p.fov ?? 50;
		this.camera.updateProjectionMatrix();
		this.camera.position.set(...p.position);
		this.controls.target.set(...p.target);
		if (p.model) {
			if (this.shell.visible) {
				const model = this.models.getObjectByName(p.model);
				if (name === "mat") {
					const centre = new THREE.Vector3();
					for (const panel of PANELS) {
						const leaf = this.models.getObjectByName(panel);
						if (leaf)
							centre.addScaledVector(leaf.position, 1 / PANELS.length);
					}
					this.camera.position.add(centre);
					this.controls.target.add(centre);
				}
				else if (name === "cock-slipper") {
					// Frame both soles even after they have been thrown apart.
					const left = this.models.getObjectByName("left-slipper");
					const right = this.models.getObjectByName("right-slipper");
					if (left && right) {
						const offset = this.camera.position.sub(this.controls.target);
						const gap = left.position.distanceTo(right.position);
						const radius = 0.084 + gap / 2;
						const distance = radius / Math.sin(THREE.MathUtils.degToRad(this.camera.fov / 2));
						this.controls.target.addScaledVector(left.position, 0.5).addScaledVector(right.position, 0.5);
						offset.setLength(Math.max(offset.length(), distance)).add(this.controls.target);
					}
				}
				else if (p.alignYaw && model) {
					const front = new THREE.Vector3(0, 0, 1).applyQuaternion(model.quaternion);
					const yaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(front.x, front.z));
					this.camera.position.applyQuaternion(yaw).add(model.position);
					this.controls.target.applyQuaternion(yaw).add(model.position);
				}
				else if (model) {
					// Presets can run before the first render updates matrixWorld.
					const shift = new THREE.Vector3(0, p.target[1], 0).applyQuaternion(model.quaternion).add(model.position);
					shift.y -= p.target[1];
					this.camera.position.add(shift);
					this.controls.target.add(shift);
				}
			}
			else if (name === "sofa") {
				this.camera.position.set(0.46, 0.68, 0.93);
				this.controls.target.y = 0.245;
			}
		}
		if (p.model || name === "play") {
			// Leave room for the models on a portrait screen.
			const target = this.controls.target;
			const minAspect = p.minAspect ?? 0.76;
			this.camera.position.sub(target).multiplyScalar(Math.max(1, minAspect / this.camera.aspect)).add(target);
		}
		this.controls.update();
		this.requestRender(false);
	}


	// an exact camera for comparing with a reference photo: position, target, vertical fov (deg) and a roll (deg)
	// about the view axis (positive turns the image counter-clockwise)
	setCamera (position: [number, number, number], target: [number, number, number], fov?: number, roll = 0): void {
		if (fov) {
			this.camera.fov = fov;
			this.camera.updateProjectionMatrix();
		}
		this.followDrum = false;
		this.camera.position.set(...position);
		this.camera.lookAt(new THREE.Vector3(...target));
		this.camera.rotateZ(roll * Math.PI / 180);
		this.controls.target.set(...target);
		this.requestRender(false);
	}


	// the current view in setCamera's terms; roll is recovered relative to a plain lookAt, so
	// setCamera(position, target, fov, roll) reproduces it exactly
	getCamera (): {position: [number, number, number], target: [number, number, number], fov: number, roll: number} {
		const target = this.controls.target;
		const plain = this.camera.clone();
		plain.lookAt(target);
		const q = plain.quaternion.clone().invert().multiply(this.camera.quaternion);
		const roll = 2 * Math.atan2(q.z, q.w) * 180 / Math.PI;
		return {
			position: this.camera.position.toArray() as [number, number, number],
			target: target.toArray() as [number, number, number],
			fov: this.camera.fov,
			roll: Math.abs(roll) < 1e-6 ? 0 : roll,
		};
	}


	// a neutral review studio: the room shell hidden, a light backdrop and a floor that only takes shadows
	setStudio (on: boolean): void {
		this.shell.visible = !on;
		this.renderer.toneMappingExposure = on ? 0.85 : 1.0;
		this.scene.background = new THREE.Color(on ? 0xf4f2ef : 0xf3eee7);
		if (on && !this.studioFloor) {
			const receiver = new THREE.ShadowMaterial({opacity: 0.22});
			this.studioFloor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), receiver);
			this.ao.add(this.studioFloor);
			this.studioFloor.rotation.x = -Math.PI / 2;
			this.studioFloor.receiveShadow = true;
			this.scene.add(this.studioFloor);
		}
		if (this.studioFloor)
			this.studioFloor.visible = on;
		this.requestRender();
	}


	resize (width: number, height: number): void {
		this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
		this.renderer.setSize(Math.max(1, width), Math.max(1, height), false);
		this.camera.aspect = Math.max(1, width) / Math.max(1, height);
		this.camera.updateProjectionMatrix();
		this.requestRender(false);
	}


	// The sunlight is fixed in world space. Camera-only changes can reuse
	// its depth map. Keep invalidations even if a frame is already queued.
	requestRender (sceneChanged = true): void {
		this.shadowDirty ||= sceneChanged;
		if (this.renderPending || this.disposed)
			return;
		this.renderPending = true;
		requestAnimationFrame(now => {
			this.renderPending = false;
			if (this.disposed)
				return;
			const follow = this.followDrum && this.drum?.powered && this.controls.enabled;
			if (follow)
				this.lastDrumPosition.copy(this.drum.position);
			const rocking = this.chair?.advance(now);
			// Studio views have no Rapier world, but use the same latch sequence.
			if (!this.physics && this.bed?.motion.moving) {
				this.bed.motion.advance(this.railFrame ? Math.min((now - this.railFrame) / 1000, 0.08) : 0);
				this.railFrame = this.bed.motion.moving ? now : 0;
				this.bed.sync();
			}
			this.bear?.prepare(now, !this.physics);
			const moving = this.physics?.advance(now);
			const blanket = this.bear?.renderCloth(now);
			if (follow) {
				const delta = this.lastDrumPosition.sub(this.drum.position).setY(0);
				this.camera.position.sub(delta);
				this.controls.target.sub(delta);
			}
			if (this.drum?.powered)
				this.drum.illuminate(now);
			const animating = !!(blanket || rocking || moving || this.bed?.motion.moving);
			this.renderer.shadowMap.needsUpdate = this.shadowDirty || animating;
			// Include the last settling step. A stationary drum's emissive
			// animation alone doesn't change any shadow caster.
			this.shadowDirty = animating;
			if (animating || this.drum?.powered)
				this.requestRender(false);
			this.renderer.render(this.scene, this.camera);
			if (this.studioWarmup > 0) {
				this.studioWarmup--;
				this.requestRender(false);
			}
		});
	}


	dispose (): void {
		this.disposed = true;
		this.bear?.dispose();
		this.keyboard?.dispose();
		this.physics?.dispose();
		this.controls.dispose();
		if (this.scene.environment)
			this.scene.environment.dispose();
		this.fur.dispose();
		disposeObject(this.scene);
		this.renderer.dispose();
	}
}
