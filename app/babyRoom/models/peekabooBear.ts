import * as THREE from "three";
import {BEAR, BearPose, joints} from "../bearMotion";
import {plush} from "./bearPlush";
import {BearBlanket} from "./bearBlanket";
import {batch, group, mesh, oval, surface, tube} from "./rockerParts";


const voice = new URL("../../assets/baby-room/peekaboo-voice.m4a", import.meta.url).href;

// Embroidery is mapped onto the rounded sole, not on a floating button.
const sole = (marked: boolean) => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 512;
	const ctx = canvas.getContext("2d")!;
	ctx.fillStyle = "#ffebc9";
	ctx.fillRect(0, 0, 512, 512);
	ctx.translate(256, 256);
	ctx.strokeStyle = "#d7bb96";
	ctx.lineWidth = 4;
	ctx.beginPath();
	ctx.ellipse(0, 0, 225, 229, 0, 0, Math.PI * 2);
	ctx.stroke();
	if (marked) {
		ctx.rotate(0.31);
		ctx.fillStyle = ctx.strokeStyle = "#66301e";
		ctx.fill(new Path2D("M-79 -25 Q-105 -76 -65 -78 Q-49 -78 -36 -60 Q-4 -68 37 -58 Q53 -84 72 -72 Q95 -60 72 -24 C125 75 -105 83 -79 -25Z"));
		ctx.lineWidth = 9;
		ctx.lineCap = "round";
		for (const sign of [-1, 1]) {
			ctx.save();
			ctx.scale(sign, 1);
			for (const radius of [43, 62]) {
				ctx.beginPath();
				ctx.arc(64, -1, radius, -0.88, 0.88);
				ctx.stroke();
			}
			ctx.restore();
		}
	}
	const map = new THREE.CanvasTexture(canvas);
	map.encoding = THREE.sRGBEncoding;
	map.anisotropy = 4;
	const mat = surface("#ffffff", 0.96);
	mat.map = map;
	return mat;
};

const makeBear = (root: THREE.Group, refresh: () => void) => {
	const {section, honey, ivory, cocoa} = plush(refresh);
	const body = group(root, "stuffing");
	section(body, "belly", [0, 0.092, 0], [0.078, 0.099, 0.077], honey, 10000);
	section(body, "tail", [0, 0.033, -0.074], [0.023, 0.021, 0.024], honey, 760);
	batch(body);
	const limbs = joints.map(({name, x, y, z}) => group(root, name, x, y, z));
	const head = limbs[0];
	section(head, "cheeks", [0, 0.061, 0], [0.085, 0.076, 0.072], honey, 15000);
	const eyes = surface("#3d241a", 0.14), shine = surface("#fff3db", 0.21);
	for (const sign of [-1, 1]) {
		section(head, "ear", [sign * 0.069, 0.108, -0.004], [0.029, 0.031, 0.021], honey, 1550);
		section(head, "lining", [sign * 0.072, 0.109, 0.009], [0.017, 0.019, 0.009], ivory, 300);
		oval(head, eyes, [sign * 0.028, 0.074, 0.066], [0.0058, 0.0064, 0.0056]);
		oval(head, shine, [sign * 0.028 - 0.0012, 0.0759, 0.0711], [0.00115, 0.00115, 0.00065]);
	}
	section(head, "muzzle", [0, 0.045, 0.068], [0.043, 0.031, 0.034], ivory, 2150);
	section(head, "nose", [0, 0.054, 0.098], [0.0167, 0.0122, 0.0095], cocoa, 240);
	tube(head, surface("#b58662", 0.83), [[0, 0.044, 0.102], [0, 0.033, 0.099], [0, 0.021, 0.087]], 0.00065, 10);
	oval(head, surface("#6a302b", 0.95), [0, 0.015, 0.071], [0.025, 0.011, 0.016]);
	batch(head);
	const jaw = group(head, "lower-jaw", 0, 0.013, 0.047);
	section(jaw, "chin", [0, 0, 0.023], [0.029, 0.0125, 0.023], ivory, 760);
	oval(jaw, surface("#bd6861", 0.8), [0, 0.009, 0.029], [0.019, 0.0028, 0.011]);
	for (const sign of [-1, 1]) {
		const arm = limbs[sign < 0 ? 1 : 2], leg = limbs[sign < 0 ? 3 : 4];
		section(arm, "arm", [sign * 0.015, 0, 0.062], [0.034, 0.033, 0.091], honey, 4200);
		section(arm, "paw", [sign * 0.017, -0.002, 0.12], [0.032, 0.034, 0.038], honey, 1800);
		batch(arm);
		section(leg, "thigh", [0, 0.002, 0.053], [0.039, 0.039, 0.086], honey, 4600);
		section(leg, "foot", [0, 0.002, 0.12], [0.044, 0.042, 0.041], honey, 3100);
		batch(leg);
		const inset = new THREE.SphereGeometry(1, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2);
		const {position, uv} = inset.attributes;
		for (let i = 0; i < position.count; ++i)
			uv.setXY(i, 0.5 + 0.5 * position.getX(i), 0.5 + 0.5 * position.getY(i));
		const pad = mesh(leg, sole(sign > 0), inset.scale(0.036, 0.034, 0.022), [0, 0.002, 0.141]);
		pad.material.bumpMap = ivory.bumpMap;
		pad.material.bumpScale = 0.0004;
		pad.name = sign > 0 ? "peekaboo-switch" : "right-sole";
	}
	// Pick the stitched skin underneath the non-indexed fibre batches.
	root.traverse(o => {
		if (o instanceof THREE.Mesh && !o.geometry.index)
			o.raycast = () => {};
	});
	return {limbs, jaw};
};

export class PeekabooBear extends THREE.Group {
	declare name: string;
	declare quaternion: THREE.Quaternion;
	readonly pose = new BearPose();
	readonly limbs: THREE.Group[];
	private readonly jaw: THREE.Group;
	private readonly blanket = new BearBlanket();
	private readonly audio = new Audio(voice);
	private readonly switchBounds = new THREE.Sphere(new THREE.Vector3(), 0.044);
	private lastFrame = 0;
	private fallback = 0;
	private disposed = false;
	playing = false;

	constructor (refresh: () => void) {
		super();
		this.name = BEAR;
		const root: THREE.Group = this;
		const {limbs, jaw} = makeBear(root, refresh);
		this.limbs = limbs;
		this.jaw = jaw;
		root.add(this.blanket.mesh);
		this.audio.preload = "none";
		this.audio.onended = () => this.stop();
		this.reset();
	}

	part (object: THREE.Object3D): number {
		let node = object;
		while (node.parent && node.parent !== this)
			node = node.parent;
		return this.limbs.indexOf(node);
	}

	overFoot (ray: THREE.Ray): boolean {
		this.switchBounds.center.set(0, 0.002, 0.12).applyMatrix4(this.limbs[4].matrixWorld);
		return ray.intersectsSphere(this.switchBounds);
	}

	isSwitch (object: THREE.Object3D, point: THREE.Vector3): boolean {
		if (this.part(object) !== 4)
			return false;
		return this.limbs[4].worldToLocal(point.clone()).z > 0.086;
	}

	toggle (): void {
		if (this.playing) {
			this.stop();
			return;
		}
		this.playing = true;
		this.audio.currentTime = 0;
		this.audio.play().catch(() => {
			if (this.playing && !this.disposed)
				this.fallback = performance.now();
		});
	}

	private stop (): void {
		this.audio.pause();
		this.pose.set(0, false);
		this.playing = false;
		this.fallback = 0;
	}

	reset (covered = false): void {
		this.stop();
		this.pose.set(0, false, covered);
		this.studioPose();
		this.blanket.reset();
		this.lastFrame = 0;
		this.renderCloth(0);
	}

	private studioPose (): void {
		this.limbs.forEach((limb, i) => {
			limb.position.copy(joints[i]);
			limb.quaternion.copy(this.pose.rotations[i]);
		});
	}

	// Use the media clock, so buffering or a suspended tab cannot shift the
	// reveal relative to the voice. The studio has no Rapier world.
	prepare (now: number, studio: boolean): void {
		const time = this.fallback ? (now - this.fallback) / 1000 : this.audio.currentTime;
		if (this.fallback && time > 44.03)
			this.stop();
		if (this.playing)
			this.pose.set(time, this.playing);
		if (studio)
			this.studioPose();
		this.jaw.rotation.x = this.pose.mouth * 0.42;
	}

	renderCloth (now: number): boolean {
		const dt = this.lastFrame ? (now - this.lastFrame) / 1000 : 0;
		this.lastFrame = now;
		this.blanket.update(dt, this.limbs, this.quaternion);
		return this.playing || this.blanket.active;
	}

	dispose (): void {
		this.disposed = true;
		this.stop();
		this.audio.onended = null;
		this.audio.removeAttribute("src");
		this.audio.load();
	}
}
