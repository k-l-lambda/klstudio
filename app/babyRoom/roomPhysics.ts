import * as THREE from "three";
import * as RAPIER from "@dimforge/rapier3d-compat";
import type {RoomScene} from "./roomScene";
import {createBody, createWorld, STEP} from "./roomBodies";


const UP = new THREE.Vector3(0, 1, 0);
const ZERO = {x: 0, y: 0, z: 0};
let ready: Promise<void>;
export const initPhysics = () => ready || (ready = RAPIER.init());

interface Item {
	object: THREE.Object3D;
	body: RAPIER.RigidBody;
	start: THREE.Vector3;
	orientation: THREE.Quaternion;
	shadow?: THREE.Object3D;
}

interface Grab {
	item: Item;
	local: THREE.Vector3;
	target: THREE.Vector3;
	plane: THREE.Plane;
	pointer: number;
}

export class RoomPhysics {
	private readonly world: RAPIER.World;
	private readonly items: Item[] = [];
	private readonly canvas: HTMLCanvasElement;
	private readonly ray = new THREE.Raycaster();
	private readonly point = new THREE.Vector3();
	private readonly velocity = new THREE.Vector3();
	private readonly impulse = new THREE.Vector3();
	private grab: Grab | null = null;
	private previous = 0;
	private remainder = 0;

	constructor (private room: RoomScene, size: {width: number, height: number, depth: number}) {
		this.world = createWorld(size);
		for (const object of room.models.children) {
			const sofa = object.name === "tiger-sofa";
			if (!sofa && object.name !== "kub-drum")
				continue;
			const start = object.position.clone(), orientation = object.quaternion.clone();
			const body = createBody(this.world, sofa, start, orientation);
			this.items.push({object, body, start, orientation, shadow: object.getObjectByName("contact-shadow")});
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
		this.cast(e);
		const hit = this.ray.intersectObjects(this.items.map(i => i.object), true)
			.find(h => h.object.name !== "contact-shadow");
		if (!hit)
			return;
		let root = hit.object;
		while (root.parent && root.parent !== this.room.models)
			root = root.parent;
		const item = this.items.find(i => i.object === root);
		if (!item)
			return;
		this.canvas.setPointerCapture(e.pointerId);
		this.room.controls.enabled = false;
		e.stopImmediatePropagation();
		// A plane parallel to the screen lets a side view lift an object, and
		// a top view move it over the floor without a near-parallel ray.
		const normal = this.room.camera.getWorldDirection(new THREE.Vector3());
		this.grab = {
			pointer: e.pointerId, item, local: root.worldToLocal(hit.point.clone()), target: hit.point,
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
		this.grab = null;
		if (this.canvas.hasPointerCapture(pointer))
			this.canvas.releasePointerCapture(pointer);
		this.room.controls.enabled = true;
	};

	// Spring-damper at the actual hit, not a teleport of the object origin.
	// Include angular velocity at the grab point and cap the acceleration so
	// a jump in pointer coordinates doesn't fire the object across the room.
	private pull ({item: {body}, local, target}: Grab): void {
		this.point.copy(local).applyQuaternion(body.rotation()).add(body.translation());
		this.velocity.copy(body.angvel()).cross(this.impulse.subVectors(this.point, body.worldCom())).add(body.linvel());
		this.impulse.subVectors(target, this.point).multiplyScalar(350).addScaledVector(this.velocity, -23)
			.clampLength(0, 47).multiplyScalar(body.mass() * STEP);
		body.applyImpulseAtPoint(this.impulse, this.point, true);
	}

	// Called from the room's single render loop. Stop scheduling frames as
	// soon as both objects sleep; discard elapsed time after a tab suspension.
	advance (now: number): boolean {
		if (!this.grab && this.items.every(i => i.body.isSleeping()))
			return false;
		this.remainder += this.previous ? Math.min((now - this.previous) / 1000, 8 * STEP) : STEP;
		while (this.remainder >= STEP) {
			if (this.grab)
				this.pull(this.grab);
			this.world.step();
			this.remainder -= STEP;
		}
		for (const {object, body, shadow} of this.items) {
			object.position.copy(body.translation());
			object.quaternion.copy(body.rotation());
			// The baked footprint must not tilt with a tumbling toy or float in air.
			if (shadow)
				shadow.visible = Math.abs(object.position.y) < 0.004 && this.point.copy(UP).applyQuaternion(object.quaternion).y > 0.999;
		}
		const active = !!this.grab || this.items.some(i => !i.body.isSleeping());
		this.previous = active ? now : 0;
		return active;
	}

	reset (): void {
		this.release();
		for (const {object, body, start, orientation, shadow} of this.items) {
			object.position.copy(start);
			object.quaternion.copy(orientation);
			if (shadow)
				shadow.visible = true;
			body.setTranslation(start, false);
			body.setRotation(orientation, false);
			body.setLinvel(ZERO, false);
			body.setAngvel(ZERO, false);
			body.sleep();
		}
		this.previous = this.remainder = 0;
		this.room.requestRender();
	}

	remove (object: THREE.Object3D): void {
		const index = this.items.findIndex(i => i.object === object);
		if (index < 0)
			return;
		const [item] = this.items.splice(index, 1);
		if (this.grab?.item === item)
			this.release();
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
