import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import type {RoomScene} from "./roomScene";
import {createBedBody, createBody, createChairBodies, createDeskBody, createKeyboardBody, createPanelBody, createSlipperBody, createWorld, linkPanels, STEP, stepWithMat} from "./roomBodies";
import type {KeyboardSetting} from "./keyboardDimensions";
import {DEFAULT_DESK, deskHeight} from "./deskDimensions";
import {PANELS} from "./matDimensions";
import {DrumDrive} from "./drumDrive";
import {BearRig} from "./bearRig";
import {EarCloth} from "./sofaEars";
import type {KubDrum} from "./models/kubDrum";
import type {RoomState} from "./roomState";


const UP = new THREE.Vector3(0, 1, 0);
const ZERO = {x: 0, y: 0, z: 0};
let ready: Promise<void>;
export const initPhysics = () => ready || (ready = RAPIER.init());

interface Item {
	object: THREE.Object3D;
	body: RAPIER.RigidBody;
	start: THREE.Vector3;
	orientation: THREE.Quaternion;
}

interface Grab {
	item: Item;
	ear?: EarCloth;
	local: THREE.Vector3;
	target: THREE.Vector3;
	plane: THREE.Plane;
	pointer: number;
}

export class RoomPhysics {
	private readonly world: RAPIER.World;
	private readonly items: Item[] = [];
	private readonly panels: RAPIER.RigidBody[] = [];
	private readonly canvas: HTMLCanvasElement;
	private readonly ray = new THREE.Raycaster();
	private readonly point = new THREE.Vector3();
	private readonly velocity = new THREE.Vector3();
	private readonly impulse = new THREE.Vector3();
	private grab: Grab | null = null;
	private sofa: {body: RAPIER.RigidBody, ears: EarCloth[]} | null = null;
	private drum: {object: KubDrum, body: RAPIER.RigidBody, drive: DrumDrive} | null = null;
	private bear: BearRig | null = null;
	private bed: ReturnType<typeof createBedBody> | null = null;
	private keyboard: ReturnType<typeof createKeyboardBody> | null = null;
	private desk: ReturnType<typeof createDeskBody> | null = null;
	private chair: ReturnType<typeof createChairBodies> | null = null;
	private readonly hingeAxis = new THREE.Vector3(1, 0, 0);
	private readonly hingeRotation = new THREE.Quaternion();
	private lastAngle = 0;
	private lastRecline = 0;
	private previous = 0;
	private remainder = 0;

	constructor (private room: RoomScene, size: {width: number, height: number, depth: number},
		defaults: Map<THREE.Object3D, {start: THREE.Vector3, orientation: THREE.Quaternion}>, saved: RoomState | null) {
		this.world = createWorld(size);
		const panels = this.panels;
		for (const object of room.models.children) {
			if (object === room.chair) {
				const axis = room.chair.pivot.position.clone().applyQuaternion(object.quaternion).add(object.position);
				this.chair = createChairBodies(this.world, object.position, object.quaternion, axis);
				this.chair.pivot.setRotation(this.hingeRotation.copy(object.quaternion).multiply(room.chair.pivot.quaternion), true);
				this.lastAngle = room.chair.pivot.rotation.x;
				this.lastRecline = room.chair.backAngle;
				this.chair.recline(this.lastRecline);
				continue;
			}
			const {position, quaternion} = object;
			const index = PANELS.indexOf(object.name);
			let body: RAPIER.RigidBody;
			if (index >= 0) {
				body = createPanelBody(this.world, position, quaternion);
				panels[index] = body;
			}
			else if (object === room.bear) {
				this.bear = new BearRig(this.world, position, quaternion, room.bear.pose);
				body = this.bear.root;
				// Only the torso is saved. A sideways toy must let its restored
				// limbs find the floor again instead of sleeping through it.
				if (saved && (Math.abs(quaternion.x) + Math.abs(quaternion.z) > 0.02 || !saved.bodies[object.name]))
					body.wakeUp();
			}
			else if (object === room.bed) {
				this.bed = createBedBody(this.world, position, quaternion);
				this.bed.restore(room.bed.motion);
				body = this.bed.body;
			}
			else if (object === room.keyboard) {
				this.keyboard = createKeyboardBody(this.world, position, quaternion, room.keyboard.snapshot());
				body = this.keyboard.body;
			}
			else if (object === room.desk) {
				this.desk = createDeskBody(this.world, position, quaternion, deskHeight(saved?.desk ?? DEFAULT_DESK));
				body = this.desk.body;
			}
			else if (object.name === "left-slipper" || object.name === "right-slipper")
				body = createSlipperBody(this.world, position, quaternion);
			else if (object.name === "tiger-sofa" || object.name === "kub-drum")
				body = createBody(this.world, object.name === "tiger-sofa", position, quaternion);
			else
				continue;
			if (object.name === "tiger-sofa")
				this.sofa = {body, ears: object.children.filter(o => o.name === "ear").map(o => new EarCloth(o))};
			if (object.name === "kub-drum")
				this.drum = {object: object as KubDrum, body, drive: new DrumDrive(this.world, body)};
			const pose = saved?.bodies[object.name];
			if (pose && !pose.sleeping) {
				body.setLinvel(new THREE.Vector3().fromArray(pose.linear), true);
				body.setAngvel(new THREE.Vector3().fromArray(pose.angular), true);
			}
			const initial = defaults.get(object) ?? {start: position.clone(), orientation: quaternion.clone()};
			this.items.push({object, body, ...initial});
		}
		linkPanels(this.world, panels);
		// Apply a camera-link height override only after the saved toys exist.
		if (room.desk)
			this.adjustDesk(room.desk.height);
		if (saved) {
			this.drum?.drive.restore(saved.drum.drive);
			this.syncModels();
		}
		this.canvas = room.renderer.domElement;
		// Capture before OrbitControls, but only claim the gesture for a model hit.
		this.canvas.addEventListener("pointerdown", this.down, true);
		this.canvas.addEventListener("pointermove", this.move, true);
		for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
			this.canvas.addEventListener(name, this.up, true);
		window.addEventListener("blur", this.release);
	}

	private cast (e: PointerEvent): void {
		const {left, top, width, height} = this.canvas.getBoundingClientRect();
		this.ray.setFromCamera(new THREE.Vector2(2 * (e.clientX - left) / width - 1, 1 - 2 * (e.clientY - top) / height), this.room.camera);
	}

	private down = (e: PointerEvent): void => {
		if (!e.isPrimary || e.button !== 0 || this.grab || !this.room.controls.enabled)
			return;
		const hit = this.room.pressHit(e);
		if (!hit)
			return;
		let root = hit.object;
		while (root.parent && root.parent !== this.room.models)
			root = root.parent;
		let item = this.items.find(i => i.object === root);
		if (!item)
			return;
		this.canvas.setPointerCapture(e.pointerId);
		this.room.controls.enabled = false;
		e.stopImmediatePropagation();
		// A plane parallel to the screen lets a side view lift an object, and
		// a top view move it over the floor without a near-parallel ray.
		const normal = this.room.camera.getWorldDirection(new THREE.Vector3());
		// A paw drag acts on its own joint body, not on the torso. Keep
		// the root as the single saved room object.
		if (this.bear && this.room.bear && root === this.room.bear) {
			const index = this.room.bear.part(hit.object);
			if (index >= 0) {
				root = this.room.bear.limbs[index];
				item = {...item, body: this.bear.limbs[index], object: root};
			}
		}
		const local = root.worldToLocal(hit.point.clone());
		const ear = this.sofa?.ears.find(e => e.mesh === hit.object);
		ear?.hold(local);
		this.grab = {
			pointer: e.pointerId, item, ear, local, target: hit.point,
			plane: new THREE.Plane().setFromNormalAndCoplanarPoint(normal, hit.point),
		};
		this.room.requestRender();
	};

	private move = (e: PointerEvent): void => {
		if (e.pointerId !== this.grab?.pointer)
			return;
		this.cast(e);
		this.ray.ray.intersectPlane(this.grab.plane, this.grab.target);
	};

	private up = (e: PointerEvent): void => {
		if (this.grab?.pointer === e.pointerId)
			this.release();
	};

	private release = (): void => {
		if (!this.grab)
			return;
		const {pointer} = this.grab;
		this.grab.ear?.release();
		this.grab = null;
		if (this.canvas.hasPointerCapture(pointer))
			this.canvas.releasePointerCapture(pointer);
		this.room.controls.enabled = true;
	};

	// Spring-damper at the actual hit, not a teleport of the object origin.
	// Include angular velocity at the grab point and cap the acceleration so
	// a jump in pointer coordinates doesn't fire the object across the room.
	private pull ({item: {body}, ear, local, target}: Grab): void {
		const tension = ear?.tension ?? 1;
		if (!tension)
			return;
		ear?.gripPoint(local);
		this.point.copy(local).applyQuaternion(body.rotation()).add(body.translation());
		this.velocity.copy(body.angvel()).cross(this.impulse.subVectors(this.point, body.worldCom())).add(body.linvel());
		if (this.bear?.limbs.includes(body))
			return this.bear.pull(STEP, body, this.point, target, this.velocity);
		this.impulse.subVectors(target, this.point).multiplyScalar(350 * tension)
			.addScaledVector(this.velocity, ear ? -38 * Math.sqrt(tension) : -23)
			.clampLength(0, 47).multiplyScalar(body.mass() * STEP);
		body.applyImpulseAtPoint(this.impulse, this.point, true);
	}

	power (on: boolean): void {
		if (on)
			this.drum?.body.wakeUp();
	}

	adjustKeyboard (setting: KeyboardSetting): void {
		if (!this.keyboard)
			return;
		this.keyboard.adjust(setting);
		this.keyboard.body.wakeUp();
	}

	adjustDesk (height: number): void {
		if (!this.desk || height === this.desk.height)
			return;
		// Carry resting toys through an abrupt leg adjustment rather than
		// teleporting the plate through their supporting feet or wheels.
		const desk = this.desk.body;
		const q = new THREE.Quaternion().copy(desk.rotation());
		const inverse = q.clone().invert();
		for (const prop of [this.drum?.body, this.keyboard?.body]) {
			if (!prop || prop === this.grab?.item.body)
				continue;
			const local = this.point.copy(prop.translation()).sub(desk.translation()).applyQuaternion(inverse);
			if (Math.abs(local.y - this.desk.height) < 0.005 && Math.abs(local.x) < 0.4 && Math.abs(local.z) < 0.3) {
				local.y += height - this.desk.height;
				prop.setTranslation(local.applyQuaternion(q).add(desk.translation()), true);
			}
		}
		this.desk.adjust(height);
		desk.wakeUp();
	}

	placeDrumOnDesk (): boolean {
		if (!this.desk || !this.drum || this.grab)
			return false;
		const {body, drive} = this.drum, desk = this.desk.body;
		const q = new THREE.Quaternion().copy(desk.rotation());
		if (1 - 2 * (q.x ** 2 + q.z ** 2) < 0.995)
			return false;
		// Start on the right lobe, facing along the long axis with the keys
		// toward the user. Drop a few millimetres to load the tyres.
		const start = new THREE.Vector3(0.255, this.desk.height + 0.004, -0.025).applyQuaternion(q).add(desk.translation());
		const centre = new THREE.Vector3(0, 0.12, 0).applyQuaternion(q).add(start);
		q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, -Math.PI / 2));
		this.world.updateSceneQueries();
		if (this.world.intersectionWithShape(centre, q, new RAPIER.Cuboid(0.115, 0.119, 0.122), undefined, undefined, undefined, body))
			return false;
		body.setTranslation(start, true);
		body.setRotation(q, true);
		body.setLinvel(ZERO, true);
		body.setAngvel(ZERO, true);
		drive.reset();
		this.syncModels();
		this.room.requestRender();
		return true;
	}

	snapshot (): RoomState | null {
		if (!this.drum || !this.room.chair)
			return null;
		const bodies: RoomState["bodies"] = {};
		for (const {object, body} of this.items) {
			const v = body.linvel(), w = body.angvel();
			bodies[object.name] = {
				position: object.position.toArray(), rotation: object.quaternion.toArray(),
				linear: [v.x, v.y, v.z], angular: [w.x, w.y, w.z], sleeping: body.isSleeping(),
			};
		}
		const {object, drive} = this.drum;
		return {bodies, bed: this.room.bed?.motion.snapshot(), keyboard: this.room.keyboard?.snapshot(), desk: this.room.desk?.snapshot(), chair: this.room.chair.snapshot(), drum: {
			powered: object.powered, lightPhase: object.lightPhase, drive: drive.snapshot(),
		}};
	}

	private syncWheels (): void {
		if (!this.drum)
			return;
		const {drive, object} = this.drum;
		object.runningGear.wheels.forEach((wheel, i) => wheel.rotation.x = drive.spin[i]);
		object.runningGear.fork.rotation.y = drive.steering;
	}

	// Called from the room's single render loop. Stop scheduling frames as
	// soon as all bodies sleep; discard elapsed time after a tab suspension.
	advance (now: number): boolean {
		const seat = this.room.chair?.pivot;
		const angle = this.room.chair?.backAngle;
		const swing = !!this.chair && seat && (seat.rotation.x !== this.lastAngle || angle !== this.lastRecline);
		const bed = this.room.bed;
		const bear = this.room.bear;
		const grip = bear?.blanket.grip, earGrip = bear?.earGrip;
		const rigid = grip || earGrip || bear?.playing || this.bear?.awake || bed?.motion.moving || swing || (this.grab && (!this.grab.ear || this.grab.ear.tension > 0)) || this.items.some(i => !i.body.isSleeping());
		if (!rigid && !this.sofa?.ears.some(e => e.active))
			return false;
		this.remainder += this.previous ? Math.min((now - this.previous) / 1000, 8 * STEP) : STEP;
		const steps = Math.floor(this.remainder / STEP);
		// Spread kinematic motion over the same fraction of time as the mat,
		// even if a fast fold calls for several contact solves within STEP.
		let outer = steps;
		const moveChair = swing ? (remaining: number, count: number) => {
			const left = (outer - 1) * count + remaining;
			if (angle !== this.lastRecline) {
				this.lastRecline += (angle - this.lastRecline) / left;
				this.chair!.recline(this.lastRecline);
			}
			this.lastAngle += (seat.rotation.x - this.lastAngle) / left;
			this.hingeRotation.setFromAxisAngle(this.hingeAxis, this.lastAngle).premultiply(seat.parent.quaternion);
			this.chair!.pivot.setNextKinematicRotation(this.hingeRotation);
		} : undefined;
		for (; outer > 0; --outer) {
			if (rigid) {
				if (this.grab)
					this.pull(this.grab);
				if (this.drum)
					this.drum.drive.step(this.drum.object.powered, this.grab?.item.body === this.drum.body);
				if (bed?.motion.moving && this.bed) {
					const before = bed.motion.angle;
					bed.motion.advance(STEP);
					if (before !== bed.motion.angle) {
						this.bed.setRail(bed.motion.angle);
						this.bed.body.wakeUp();
					}
				}
				if (bear && this.bear) {
					if (grip)
						this.bear.pullBlanket(STEP, grip);
					if (earGrip)
						this.bear.pullEar(STEP, earGrip);
					const held = earGrip ? this.bear.limbs[0] : this.grab?.item.body;
					this.bear.step(STEP, bear.pose, bear.playing, held && (held === this.bear.root || this.bear.limbs.includes(held)) ? held : undefined);
				}
				stepWithMat(this.world, this.panels, moveChair);
				if (bed)
					this.bed?.roll(bed.motion);
			}
			if (this.sofa) {
				for (const ear of this.sofa.ears) {
					const drag = ear === this.grab?.ear ? this.grab : null;
					ear.step(STEP, this.sofa.body, drag?.target, drag?.plane.normal);
				}
			}
			this.remainder -= STEP;
		}
		if (rigid)
			this.syncModels();
		this.sofa?.ears.forEach(ear => ear.render());
		const active = !!bear?.playing || !!this.bear?.awake || !!bed?.motion.moving || swing || !!this.grab || this.items.some(i => !i.body.isSleeping()) || !!this.sofa?.ears.some(e => e.active);
		this.previous = active ? now : 0;
		return active;
	}

	private syncModels (): void {
		for (const {object, body} of this.items) {
			object.position.copy(body.translation());
			object.quaternion.copy(body.rotation());
		}
		if (this.bear && this.room.bear) {
			const bear = this.room.bear, {root, limbs} = this.bear;
			const inverse = this.hingeRotation.copy(root.rotation()).invert();
			const origin = root.translation();
			limbs.forEach((body, i) => {
				const limb = bear.limbs[i];
				limb.position.copy(body.translation()).sub(origin).applyQuaternion(inverse);
				limb.quaternion.copy(body.rotation()).premultiply(inverse);
			});
		}
		this.room.bed?.sync();
		this.syncWheels();
	}

	reset (): void {
		this.release();
		for (const {object, body, start, orientation} of this.items) {
			object.position.copy(start);
			object.quaternion.copy(orientation);
			body.setTranslation(start, false);
			body.setRotation(orientation, false);
			body.setLinvel(ZERO, false);
			body.setAngvel(ZERO, false);
			body.sleep();
		}
		if (this.chair && this.room.chair) {
			this.lastAngle = 0;
			this.lastRecline = this.room.chair.backAngle;
			this.chair.recline(this.lastRecline);
			this.chair.pivot.setRotation(this.room.chair.pivot.parent.quaternion, true);
		}
		if (this.room.bear)
			this.bear?.reset(this.room.bear.pose);
		if (this.room.bed)
			this.bed?.restore(this.room.bed.motion);
		this.sofa?.ears.forEach(ear => ear.reset());
		this.drum?.drive.reset();
		this.syncWheels();
		this.previous = this.remainder = 0;
		this.room.requestRender();
	}

	remove (object: THREE.Object3D): void {
		if (this.chair && object.name === "rocking-chair") {
			this.world.removeRigidBody(this.chair.stand);
			this.world.removeRigidBody(this.chair.pivot);
			this.chair = null;
		}
		const index = this.items.findIndex(i => i.object === object);
		if (index < 0)
			return;
		const [item] = this.items.splice(index, 1);
		if (this.grab?.item === item)
			this.release();
		if (this.bear && item.body === this.bear.root) {
			if (this.grab && this.bear.limbs.includes(this.grab.item.body))
				this.release();
			this.bear.dispose(this.world);
			this.bear = null;
		}
		if (item.body === this.bed?.body)
			this.bed = null;
		if (item.body === this.sofa?.body)
			this.sofa = null;
		if (item.body === this.keyboard?.body)
			this.keyboard = null;
		if (item.body === this.desk?.body)
			this.desk = null;
		if (this.drum?.object === object)
			this.drum = null;
		const panel = this.panels.indexOf(item.body);
		if (panel >= 0)
			this.panels.splice(panel, 1);
		this.world.removeRigidBody(item.body);
	}

	dispose (): void {
		this.release();
		this.canvas.removeEventListener("pointerdown", this.down, true);
		this.canvas.removeEventListener("pointermove", this.move, true);
		for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
			this.canvas.removeEventListener(name, this.up, true);
		window.removeEventListener("blur", this.release);
		this.world.free();
	}
}
