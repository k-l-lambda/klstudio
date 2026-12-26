import * as THREE from "three";
import {BEAR, BearPose, joints, voiceDuration} from "../bearMotion";
import {plush} from "./bearPlush";
import {BearEar} from "../bearEar";
import {BearBlanket} from "./bearBlanket";
import {batch, group, mesh, surface, tube} from "./rockerParts";


const voice = new URL("../../assets/baby-room/peekaboo-voice.m4a", import.meta.url).href;

// Embroidery is mapped onto the rounded sole, not on a floating button.
const sole = (marked: boolean) => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 512;
	const ctx = canvas.getContext("2d")!;
	ctx.fillStyle = "#fffdf8";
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
	// Flatten the nap under the thread. Use the print itself as the mask so
	// that the two narrow sound marks and the bear outline stay registered.
	const height = document.createElement("canvas");
	height.width = height.height = 256;
	const stencil = height.getContext("2d")!;
	stencil.filter = "blur(2.5px)";
	stencil.drawImage(canvas, 0, 0, 256, 256);
	const image = stencil.getImageData(0, 0, 256, 256);
	let seed = 17;
	for (let i = 0; i < 256 * 256; ++i) {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		const stitched = image.data[i * 4] < 249;
		const value = stitched ? 128 : 90 + (seed >>> 26);
		// Three samples only red for the bump. Green stores the padded
		// stitch mask so a leaning fibre cannot cover the edge of the print.
		image.data[i * 4] = value;
		image.data[i * 4 + 1] = stitched ? 0 : 255;
		image.data[i * 4 + 2] = 0;
		image.data[i * 4 + 3] = 255;
	}
	stencil.putImageData(image, 0, 0);
	mat.bumpMap = new THREE.CanvasTexture(height);
	mat.bumpScale = 0.00024;
	return mat;
};

const eyeX = 0.028, eyeY = 0.014;

// Transfer satin stitches onto the existing face triangles, following the
// shallow sockets instead of adding protruding glass eyes.
const embroiderEyes = (head: THREE.Group, cheeks: THREE.Mesh) => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 128;
	const ctx = canvas.getContext("2d")!;
	ctx.translate(64, 64);
	ctx.lineWidth = 3;
	ctx.lineCap = "round";
	for (let y = -52; y <= 52; y += 2) {
		const x = 36 * Math.sqrt(1 - (y / 53) ** 2);
		ctx.strokeStyle = y % 4 ? "#43281d" : "#261710";
		ctx.beginPath();
		ctx.moveTo(-x, y);
		ctx.lineTo(x, y);
		ctx.stroke();
	}
	// One white stitch in each oval, flush with the dark thread.
	ctx.beginPath();
	ctx.ellipse(-11, -20, 8, 9, 0, 0, Math.PI * 2);
	ctx.fillStyle = "#ffffff";
	ctx.fill();
	const thread = surface("#ffffff", 0.84);
	thread.map = new THREE.CanvasTexture(canvas);
	thread.map.encoding = THREE.sRGBEncoding;
	thread.alphaTest = 0.45;
	const geo = cheeks.geometry.clone(), {position, normal, uv} = geo.attributes;
	geo.deleteAttribute("nap");
	cheeks.geometry.userData.eyes = new THREE.Vector4(eyeX, eyeY, 0.0048, 0.0069);
	const indices: number[] = [];
	for (let i = 0; i < geo.index!.count; i += 3) {
		const a = geo.index!.getX(i);
		// Keep the two texture projections on opposite sides of x = 0.
		// A triangle crossing that seam would repeat the eye above the nose.
		if (position.getZ(a) > 0 && Math.abs(position.getY(a) - eyeY) < 0.016 && Math.abs(Math.abs(position.getX(a)) - eyeX) < 0.015)
			indices.push(a, geo.index!.getX(i + 1), geo.index!.getX(i + 2));
	}
	geo.setIndex(indices);
	for (let i = 0; i < position.count; i++) {
		const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
		uv.setXY(i, 0.5 + (x - Math.sign(x) * eyeX) / 0.016, 0.5 + (y - eyeY) / 0.016);
		position.setXYZ(i, x + 0.00015 * normal.getX(i), y + 0.00015 * normal.getY(i), z + 0.00015 * normal.getZ(i));
	}
	mesh(head, thread, geo).position.copy(cheeks.position);
};

const makeBear = (root: THREE.Group, refresh: () => void) => {
	const {section, arm, honey, ivory, cocoa} = plush(refresh);
	const body = group(root, "stuffing");
	section(body, "belly", [0, 0.092, 0], [0.078, 0.099, 0.077], honey);
	section(body, "tail", [0, 0.033, -0.074], [0.023, 0.021, 0.024], honey);
	batch(body);
	const limbs = joints.map(({name, x, y, z}) => group(root, name, x, y, z));
	const head = limbs[0];
	const cheeks = section(head, "cheeks", [0, 0.061, 0], [0.085, 0.076, 0.072], honey);
	embroiderEyes(head, cheeks);
	// Batch the rigid head before adding the two independently folding ears.
	section(head, "muzzle", [0, 0.045, 0.068], [0.043, 0.031, 0.034], ivory);
	section(head, "nose", [0, 0.054, 0.102], [0.0167, 0.0122, 0.00145], cocoa, 0.00055);
	tube(head, surface("#b58662", 0.83), [[0, 0.044, 0.102], [0, 0.033, 0.099], [0, 0.021, 0.087]], 0.00065, 10);
	batch(head);
	const ears = [-1, 1].map(sign => {
		const outer = section(head, "ear", [sign * 0.07, 0.105, -0.004], [0.029, 0.031, 0.006], honey);
		const inset = section(head, "lining", [sign * 0.074, 0.108, 0.001], [0.016, 0.018, 0.0026], ivory);
		return new BearEar(sign, outer, inset);
	});
	const jaw = group(head, "lower-jaw", 0, 0.021, 0.052);
	section(jaw, "chin", [0, 0, 0], [0.03, 0.019, 0.04], ivory);
	const lining = surface("#fffdf8", 0.96);
	// Close the quarter ellipsoid with a white lining, shaded near the hinge.
	lining.vertexColors = true;
	for (const geo of [
		new THREE.CircleGeometry(1, 32, Math.PI, Math.PI).rotateX(-Math.PI / 2).scale(0.03, 1, 0.04),
		new THREE.CircleGeometry(1, 32, Math.PI, Math.PI).rotateY(Math.PI).scale(0.03, 0.019, 1),
	]) {
		const inner = geo.attributes.position, shade: number[] = [];
		for (let i = 0; i < inner.count; i++) {
			const light = 0.13 + 0.66 * inner.getZ(i) / 0.04;
			shade.push(light, light, light);
		}
		geo.setAttribute("color", new THREE.Float32BufferAttribute(shade, 3));
		mesh(jaw, lining, geo);
	}
	batch(jaw);
	for (const sign of [-1, 1]) {
		arm(limbs[sign < 0 ? 1 : 2], sign);
		const leg = limbs[sign < 0 ? 3 : 4];
		section(leg, "thigh", [0, 0.002, 0.053], [0.039, 0.039, 0.086], honey);
		section(leg, "foot", [0, 0.002, 0.12], [0.044, 0.042, 0.041], honey);
		batch(leg);
		const pad = section(leg, "sole", [0, 0.002, 0.141], [0.036, 0.034, 0.022], ivory);
		pad.material = sole(sign > 0);
		pad.name = sign > 0 ? "peekaboo-switch" : "right-sole";
	}
	return {limbs, jaw, ears};
};

export class PeekabooBear extends THREE.Group {
	declare name: string;
	declare quaternion: THREE.Quaternion;
	readonly pose = new BearPose();
	readonly limbs: THREE.Group[];
	readonly ears: BearEar[];

	get earGrip () {
		return this.ears.find(ear => ear.grip)?.grip;
	}
	private readonly jaw: THREE.Group;
	readonly blanket = new BearBlanket();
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
		const {limbs, jaw, ears} = makeBear(root, refresh);
		this.ears = ears;
		this.limbs = limbs;
		this.jaw = jaw;
		root.add(this.blanket.mesh);
		this.audio.preload = "auto";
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
		this.ears.forEach(ear => ear.reset());
		this.blanket.reset();
		this.lastFrame = 0;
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
		if (this.fallback && time > voiceDuration)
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
		this.blanket.render(dt, this, this.limbs);
		const head = this.limbs[0];
		head.updateWorldMatrix(true, false);
		let active = this.playing || this.blanket.active;
		for (const ear of this.ears)
			active = ear.advance(dt, head) || active;
		return active;
	}

	dispose (): void {
		this.disposed = true;
		this.stop();
		this.audio.onended = null;
		this.audio.removeAttribute("src");
		this.audio.load();
	}
}
