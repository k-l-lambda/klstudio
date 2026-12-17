// KUB guitarist drum. Dimensions in mm (+y up, +z forward); the fitted camera
// poses constrain proportions, not absolute size. Work in three frames: floor,
// tilted drum head, and guitar. The latter two have their front normal along +z.
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry";
import {MarchingCubes} from "three/examples/jsm/objects/MarchingCubes";
import {buttonPrint, drumPrint} from "./kubDrumPrint";
import {CASTER, DRIVE, LIFT} from "../drumWheels";


type Point = [number, number, number];
type Profile = [number, number][];
const radians = THREE.MathUtils.degToRad;
const tilt = radians(39.4);
const centreY = 94;
const skinRadius = 69;

const plastic = (color: string, roughness = 0.29) => new THREE.MeshPhysicalMaterial({
	color: new THREE.Color(color).convertSRGBToLinear(), roughness, clearcoat: 0.32,
	clearcoatRoughness: 0.21, envMapIntensity: 0.42,
});

const paints = () => ({
	white: plastic("#f4f5f2"), red: plastic("#c92d1b"), navy: plastic("#083c66"),
	blue: plastic("#005892"), cyan: plastic("#009dbb"), yellow: plastic("#ffc030"),
	gold: plastic("#da8013"), strings: plastic("#ffdf71"), gap: plastic("#133045", 0.54),
});
type Paints = ReturnType<typeof paints>;

const part = (parent: THREE.Object3D, name: string, geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
	const mesh = new THREE.Mesh(geometry, material);
	mesh.name = name;
	mesh.position.set(x, y, z);
	parent.add(mesh);
	return mesh;
};

const group = (parent: THREE.Object3D, name: string, x: number, y: number, z: number) => {
	const g = new THREE.Group();
	g.name = name;
	g.position.set(x, y, z);
	parent.add(g);
	return g;
};

// The order of a profile is from the bottom out, then up and back to the axis.
const turn = (profile: Profile, segments = 96) => new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), segments);
const disc = (profile: Profile, segments = 96) => turn(profile, segments).rotateX(Math.PI / 2);
const ball = (x: number, y: number, z: number) => new THREE.SphereGeometry(1, 32, 20).scale(x, y, z);

// One continuous skin, with a colour change at the widest ring. The rim is
// tilted but the foot is level. Views 4 and 5 constrain the rear half of the
// waist; the front tucks in under the low side of the collar behind the guitar.
const waist = 54, waistRadius = 84, shellRadius = 91.5, collarBottom = 17;
const shell = (body: THREE.Group, paint: Paints) => {
	const slices = 96, rows = 20;
	const wall = new THREE.PlaneGeometry(1, 1, slices, rows);
	const base = wall.clone();
	const a = Math.sin(tilt), b = Math.cos(tilt);
	const socket = collarBottom + 2.5, blend = 0.4;
	for (let i = 0; i <= slices; i++) {
		const theta = i * Math.PI * 2 / slices, s = Math.sin(theta), c = Math.cos(theta);
		const front = Math.max(0, c) ** 4;
		const x = waistRadius * s, y = waist - 10 * front, z = 92 * c - 1 - 9 * front;
		const topX = shellRadius * s;
		const topY = centreY + socket * b - shellRadius * a * c;
		const topZ = socket * a + shellRadius * b * c;
		for (let j = 0; j <= rows; j++) {
			const k = j * (slices + 1) + i, t = 1 - j / rows;
			// A straight generator above the fillet. Its horizontal derivative
			// goes to zero at the waist, matching the ellipse below it.
			const f = (t < blend ? t * t / (2 * blend) : t - blend / 2) / (1 - blend / 2);
			wall.attributes.position.setXYZ(k, x + (topX - x) * f, y + (topY - y) * t, z + (topZ - z) * f);
			const angle = j * Math.PI / (2 * rows), r = Math.cos(angle);
			base.attributes.position.setXYZ(k, 36 * s + (x - 36 * s) * r, y * (1 - Math.sin(angle)), 36 * c + (z - 36 * c) * r);
		}
	}
	// Average the normals at both joins, including the duplicated meridian.
	const n = new THREE.Vector3(), m = new THREE.Vector3();
	const join = (g: THREE.BufferGeometry, i: number, h: THREE.BufferGeometry, j: number) => {
		n.fromBufferAttribute(g.attributes.normal, i);
		m.fromBufferAttribute(h.attributes.normal, j);
		n.add(m).normalize();
		g.attributes.normal.setXYZ(i, n.x, n.y, n.z);
		h.attributes.normal.setXYZ(j, n.x, n.y, n.z);
	};
	for (const geo of [wall, base]) {
		geo.computeVertexNormals();
		for (let j = 0; j <= rows; j++)
			join(geo, j * (slices + 1), geo, j * (slices + 1) + slices);
	}
	for (let i = 0; i <= slices; i++)
		join(wall, rows * (slices + 1) + i, base, i);
	part(body, "body", wall, paint.red);
	part(body, "base", base, paint.navy);
	part(body, "underside", new THREE.CircleGeometry(36, slices).rotateX(Math.PI / 2), paint.navy);
};

// The buttons follow both the circumference and the slope of the blue bezel.
const keyCap = (angle: number, width: number, lift: number) => {
	const geo = new RoundedBoxGeometry(width, 10, 3.6, 4, 1.7);
	const pos = geo.getAttribute("position"), uv = geo.getAttribute("uv");
	for (let i = 0; i < pos.count; i++) {
		const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i) + lift;
		const t = radians(angle) - x / 76;
		const r = 75.5 + y * 0.72 + z * 0.7;
		uv.setXY(i, x / width + 0.5, y / 10 + 0.5);
		pos.setXYZ(i, r * Math.cos(t), r * Math.sin(t), 66.7 - y * 0.7 + z * 0.72);
	}
	geo.computeVertexNormals();
	return geo;
};

const makeHead = (body: THREE.Group, paint: Paints) => {
	const head = group(body, "drum-head", 0, centreY, 0);
	head.rotation.x = tilt - Math.PI / 2;
	part(head, "rim", disc([
		[0, collarBottom], [88, collarBottom], [91, 18], [93, 20], [93.5, 23], [93.5, 31], [93, 33], [91.5, 34],
		[93, 35], [93.5, 37], [93.5, 43], [93, 46], [91.5, 47], [92, 48], [92, 51], [91, 54], [89, 57], [85, 59.5], [81, 60], [0, 60],
	]), paint.white);
	part(head, "bezel", disc([
		[0, 58], [81, 58], [81.7, 59], [81.5, 61], [80.3, 63], [78, 66], [75, 69], [72, 70.5], [69, 71], [68, 70], [0, 69],
	]), paint.blue);
	const skin: Profile = [[skinRadius, 69]];
	for (let r = skinRadius; r >= 0; r -= 3)
		skin.push([r, 84.5 - 14 * (r / skinRadius) ** 2]);
	const dome = disc(skin, 128);
	const pos = dome.getAttribute("position"), uv = dome.getAttribute("uv");
	for (let i = 0; i < pos.count; i++)
		uv.setXY(i, 0.5 + pos.getX(i) / (2 * skinRadius), 0.5 + pos.getY(i) / (2 * skinRadius));
	const face = plastic("#ffffff", 0.52);
	face.map = drumPrint(skinRadius);
	face.envMapIntensity = 0.23;
	face.reflectivity = 0.23;
	face.clearcoat = 0.045;
	face.clearcoatRoughness = 0.46;
	part(head, "printed-skin", dome, face);
	part(head, "nose", ball(8.3, 8.3, 6), plastic("#ffe4bb", 0.37), 0, -16, 82.6);
	part(head, "key-bed", keyCap(49, 51, 0.3), paint.gap);
	["#16497f", "#009bd5", "#ffcf4b"].forEach((color, i) => {
		const key = plastic("#ffffff");
		key.map = buttonPrint(i, color);
		part(head, i === 0 ? "power-key" : "key", keyCap(36.8 + i * 12.2, 15.4, 1.55), key);
	});
	// White latch on the opposite side of the rim.
	const latch = group(head, "latch", -87, -12, 37);
	latch.rotation.z = 0.14;
	part(latch, "hinge", ball(12, 35, 19), paint.white);
	part(latch, "clip", new RoundedBoxGeometry(10, 32, 35, 4, 4), paint.white, -7, 0, 0);
	for (const y of [-22, 22])
		part(latch, "hinge-knuckle", new RoundedBoxGeometry(9, 20, 27, 4, 4), paint.white, -4, y, 1);
	return face;
};

// The rear photograph shows a shallow yellow grille with concentric recesses.
const makeSpeaker = (body: THREE.Group, paint: Paints) => {
	const speaker = group(body, "speaker", 0, 124, -76);
	speaker.rotation.set(-0.36, Math.PI, 0, "YXZ");
	// Wrap the grille around the drum rather than letting its flat outer lips
	// project beyond the back contour in the side view.
	const wrap = (geo: THREE.BufferGeometry) => {
		const pos = geo.attributes.position;
		for (let i = 0; i < pos.count; i++)
			pos.setZ(i, pos.getZ(i) - pos.getX(i) ** 2 / 200);
		geo.computeVertexNormals();
		return geo;
	};
	const profile: Profile = [[0, -15], [33, -15], [36, -10], [36, -3], [35, -1], [33, 0]];
	for (const r of [27, 18, 9])
		profile.push([r + 2, 1], [r + 1, 0.6], [r + 0.8, -1], [r - 0.8, -1], [r - 1, 0.6], [r - 2, 1]);
	profile.push([0, 1]);
	part(speaker, "grille", wrap(disc(profile, 64)), paint.yellow);
	for (const r of [27, 18, 9]) {
		const slot = new THREE.TorusGeometry(r, 0.95, 6, 64);
		part(speaker, "recess", wrap(slot), paint.gold, 0, 0, -0.4);
	}
	part(speaker, "centre", ball(3.5, 3.5, 1.4), paint.gold, 0, 0, 1);
};

const footX = 63, footZ = 58, splay = 0.36;

// Soft grounding under the two soles and the flat bottom, independent of sun direction.
const makeContact = (body: THREE.Group) => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 512;
	const ctx = canvas.getContext("2d")!;
	ctx.setTransform(1.6, 0, 0, 1.6, 256, 256);
	for (const s of [-1, 0, 1]) {
		ctx.save();
		if (s) {
			ctx.translate(s * footX, footZ);
			ctx.rotate(-s * splay);
			ctx.scale(1, 1.21);
		}
		const r = s ? 30 : 54;
		const fade = ctx.createRadialGradient(0, 0, r - 2, 0, 0, r + 32);
		fade.addColorStop(0, "rgba(255,255,255,0.8)");
		fade.addColorStop(0.24, "rgba(255,255,255,0.32)");
		fade.addColorStop(1, "rgba(255,255,255,0)");
		ctx.fillStyle = fade;
		ctx.fillRect(-90, -90, 180, 180);
		ctx.restore();
	}
	const shadow = new THREE.MeshBasicMaterial({
		map: new THREE.CanvasTexture(canvas), color: 0x211515, opacity: 0.75, transparent: true, depthWrite: false, toneMapped: false,
	});
	part(body, "contact-shadow", new THREE.PlaneGeometry(320, 320).rotateX(-Math.PI / 2), shadow, 0, 0.3).renderOrder = 1;
};

const makeFeet = (body: THREE.Group, paint: Paints) => {
	const sole = turn([[0, 0], [29, 0], [31.5, 0.5], [33, 2], [33, 6.7], [32, 8.4], [30, 9], [0, 9]], 64);
	const shoe = turn([[0, 8], [31, 8], [31.2, 10], [30.3, 15], [28, 20], [24, 24.5], [19, 28], [13, 30], [7, 31], [0, 31.3]], 64);
	for (const s of [-1, 1]) {
		const foot = group(body, "shoe", footX * s, 0, footZ);
		foot.rotation.y = s * splay;
		foot.scale.z = 1.21;
		part(foot, "sole", sole, paint.cyan);
		part(foot, "toe", s < 0 ? shoe : shoe.clone(), paint.white);
	}
};

// Rounded, injection-moulded silhouette, extruded about the guitar's midplane.
const mould = (shape: THREE.Shape, depth: number, bevel: number) => {
	const geo = new THREE.ExtrudeGeometry(shape, {depth, curveSegments: 12, bevelSegments: 5, bevelSize: bevel, bevelThickness: bevel});
	return geo.translate(0, 0, -depth / 2);
};

const makeGuitar = (body: THREE.Group, paint: Paints) => {
	const guitar = group(body, "guitar", 12, 51, 96);
	guitar.rotation.set(radians(10), radians(23), radians(18), "YXZ");
	const outline = new THREE.Shape();
	outline.moveTo(-38, 0);
	outline.bezierCurveTo(-38, 33, -22, 32, -12, 25);
	outline.bezierCurveTo(-1, 16, 4, 31, 16, 24);
	outline.bezierCurveTo(28, 19, 28, -17, 16, -22);
	outline.bezierCurveTo(4, -29, -3, -15, -13, -23);
	outline.bezierCurveTo(-26, -34, -38, -25, -38, 0);
	part(guitar, "sound-box", mould(outline, 8, 3), paint.yellow);
	part(guitar, "sound-board", mould(outline, 1.4, 1.3), paint.yellow, 0, 0, 6.5);
	part(guitar, "neck", new RoundedBoxGeometry(77, 14, 11, 3, 2.5), paint.yellow, 45, 0, 3);
	for (const y of [-4, 0, 4])
		part(guitar, "string", new RoundedBoxGeometry(80, 1.5, 1.8, 2, 0.7), paint.strings, 43, y, 8.6);
	const peg = new THREE.Shape();
	peg.moveTo(77, 6);
	peg.lineTo(84, 12);
	peg.quadraticCurveTo(88, 14, 92, 11);
	peg.lineTo(112, 3);
	peg.quadraticCurveTo(120, -2, 112, -6);
	peg.lineTo(87, -10);
	peg.lineTo(77, -6);
	peg.closePath();
	part(guitar, "headstock", mould(peg, 13, 2.3), paint.yellow, 0, 0, 3);
	for (let i = 0; i < 3; ++i) {
		const x = 87 + i * 10;
		part(guitar, "tuning-peg", new RoundedBoxGeometry(7.5, 8, 9, 3, 2.5), paint.yellow, x, 13 - i * 3.6, 5.8);
		part(guitar, "pin", ball(2.2, 2.2, 1.3), paint.yellow, x, 3 - i * 2, 11.4);
	}
	const button = disc([[0, 0], [6, 0], [8, 2], [8, 5], [6, 7], [0, 7]], 32);
	for (let i = -1; i <= 1; i++)
		part(guitar, "chord-button", i === 0 ? button : button.clone(), paint.yellow, -2, i * 15, 8.4);
	part(guitar, "bridge", new RoundedBoxGeometry(4, 22, 2, 2, 1), paint.gold, -22, 0, 9);
	for (const x of [-16, 15])
		part(guitar, "fastener", ball(2.6, 2.6, 1), paint.gold, x, -15, 8.6);
};

// Soft unions of short capsules form a single glove, including the webs
// between fingers. Only these two small parts need an implicit surface.
const glove = (left: boolean, paint: Paints) => {
	const n = 42, half = 36;
	const field = new MarchingCubes(n, paint.cyan, false, false);
	field.isolation = 0;
	field.field.fill(-100);
	const capsule = (from: Point, to: Point, radius: number) => {
		const [ax, ay, az] = from, dx = to[0] - ax, dy = to[1] - ay, dz = to[2] - az;
		const length2 = dx * dx + dy * dy + dz * dz;
		const step = 2 * half / n;
		const range = from.map((p, i) => [Math.max(0, Math.floor((Math.min(p, to[i]) - radius - 5 + half) / step)),
			Math.min(n, Math.ceil((Math.max(p, to[i]) + radius + 5 + half) / step))]);
		for (let k = range[2][0]; k < range[2][1]; k++) {
			for (let j = range[1][0]; j < range[1][1]; j++) {
				for (let i = range[0][0]; i < range[0][1]; i++) {
					const x = i * step - half - ax, y = j * step - half - ay, z = k * step - half - az;
					const t = Math.min(1, Math.max(0, (x * dx + y * dy + z * dz) / length2));
					const d = radius - Math.sqrt((x - t * dx) ** 2 + (y - t * dy) ** 2 + (z - t * dz) ** 2);
					const index = (k * n + j) * n + i, prev = field.field[index];
					field.field[index] = Math.max(d, prev) + Math.max(0, 5 - Math.abs(d - prev)) ** 2 / 20;
				}
			}
		}
	};
	if (left) {
		capsule([-10, 2, -8], [-5, -1, 4], 10.5);
		capsule([-9, 4, 4], [6, 11, 6], 7.4);
		capsule([6, 11, 6], [9, 17, 1], 6.8);
		capsule([-5, 0, 6], [21, 3, 5], 5.2);
		capsule([-4, -6, 4], [18, -7, 4], 4.8);
		capsule([-6, -10, 0], [12, -15, 3], 4.3);
	}
	else {
		capsule([14, 0, -8], [4, -6, 3], 11);
		capsule([4, -6, 3], [-11, -5, 5], 9);
		capsule([12, 0, 0], [18, 10, 3], 8);
		capsule([18, 10, 3], [20, 12, -5], 7);
		capsule([-5, -3, 5], [-5, 15, 5], 6.2);
		capsule([-5, 15, 5], [-5, 18, -1], 5.8);
		capsule([-13, -4, 4], [-17, 11, 7], 5.1);
		capsule([-16, -7, 4], [-24, 2, 6], 4.5);
	}
	return field.generateBufferGeometry().scale(half, half, half);
};

const makeArms = (body: THREE.Group, paint: Paints) => {
	const sleeves: Point[][] = [
		[[-54, 74, 45], [-63, 62, 60], [-55, 50, 76], [-38, 46, 96]],
		[[70, 85, 21], [80, 70, 46], [76, 58, 72], [68, 51, 89]],
	];
	for (const points of sleeves) {
		const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
		part(body, "sleeve", new THREE.TubeGeometry(path, 24, 12, 20), paint.red);
		part(body, "cuff", ball(12, 12, 12), paint.cyan, ...points[3]);
	}
	part(body, "strumming-hand", glove(true, paint), paint.cyan, -19, 48, 113);
	part(body, "fretting-hand", glove(false, paint), paint.cyan, 58, 55, 93);
};

// Bake short-range occlusion from the rounded body, rim and two palms into
// vertex colours. These contacts are smaller than the room shadow map texels.
const shadeContacts = (body: THREE.Group) => {
	const p = new THREE.Vector3();
	const falloff = (distance: number, range: number) => Math.exp(-Math.max(0, distance) / range);
	body.updateMatrixWorld(true);
	body.traverse(obj => {
		const mesh = obj as THREE.Mesh;
		if (!mesh.isMesh || mesh.geometry.getAttribute("color"))
			return;
		const position = mesh.geometry.getAttribute("position");
		const colors = new Float32Array(position.count * 3);
		for (let i = 0; i < position.count; i++) {
			p.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).multiplyScalar(1000);
			const {x, y, z} = p;
			const r = Math.hypot(x, z), height = (y - centreY) * Math.cos(tilt) + z * Math.sin(tilt);
			let shade = 1 - 0.36 * falloff(y, 16);
			if (mesh.name === "body")
				shade *= 1 - 0.4 * falloff(collarBottom - height, 7);
			if (mesh.name === "toe" || mesh.name === "sole" || mesh.name === "sleeve")
				shade *= 1 - 0.55 * falloff(r - (y < waist ? waistRadius : shellRadius), 9);
			if (mesh.parent?.name === "guitar" || mesh.name === "toe" || mesh.name === "base") {
				const left = Math.hypot(x + 28, y - 47, z - 116);
				const right = Math.hypot(x - 57, y - 57, z - 98);
				shade *= 1 - 0.52 * falloff(Math.min(left, right) - 18, 13);
			}
			if (mesh.name === "printed-skin")
				shade *= 1 - 0.35 * falloff(Math.hypot(position.getX(i), position.getY(i) + 16) - 7, 2);
			colors.fill(shade, i * 3, i * 3 + 3);
		}
		mesh.geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
		(mesh.material as THREE.MeshPhysicalMaterial).vertexColors = true;
	});
};

// Tyres rotate about local X. The rear fork swivels independently about Y.
const makeWheels = (chassis: THREE.Group, paint: Paints) => {
	const rubber = plastic("#243042", 0.72);
	const fork = group(chassis, "caster-fork", 0, 0, CASTER.z * 1000);
	part(fork, "pivot", new THREE.CylinderGeometry(7, 7, 14, 20), paint.navy, 0, 26);
	for (const side of [-1, 1])
		part(fork, "fork", new RoundedBoxGeometry(3, 17, 9, 2, 1.5), paint.navy, side * 7, 18);
	const wheels = [-1, 1, 0].map(side => {
		const mount = side ? chassis : fork;
		const r = 1000 * (side ? DRIVE.radius : CASTER.radius), w = side ? 7 : 5;
		const wheel = group(mount, side ? "drive-wheel" : "caster-wheel", side * DRIVE.halfTrack * 1000, r, side ? DRIVE.z * 1000 : 0);
		const tyre = turn([[0, -w], [r - 2, -w], [r, 2 - w], [r, w - 2], [r - 2, w], [0, w]], 40);
		part(wheel, "tyre", tyre.rotateZ(Math.PI / 2), rubber);
		part(wheel, "hub", new THREE.CylinderGeometry(r * 0.57, r * 0.57, 2 * w + 1, 24).rotateZ(Math.PI / 2), paint.cyan);
		part(wheel, "hub-mark", new THREE.CylinderGeometry(1.7, 1.7, 2 * w + 1.5, 12).rotateZ(Math.PI / 2), paint.white, 0, r * 0.32);
		return wheel;
	});
	return {wheels, fork};
};

// Three diffused lamps below the translucent skin. The light follows the
// dome UVs; dark printed ink masks transmission, including the smile and eyes.
const backlight = (material: THREE.MeshPhysicalMaterial) => {
	const phase = {value: -1};
	material.onBeforeCompile = shader => {
		shader.uniforms.drumPhase = phase;
		shader.fragmentShader = "uniform float drumPhase;\n" + shader.fragmentShader.replace("#include <emissivemap_fragment>", `
			#include <emissivemap_fragment>
			if (drumPhase >= 0.0) {
				vec2 p = 2.0 * vUv - 1.0;
				vec3 glow = vec3(0.0);
				for (int i = 0; i < 3; ++i) {
					float angle = 2.0943951 * float(i);
					vec2 d = p - 0.56 * vec2(sin(angle), cos(angle));
					float beat = drumPhase + angle;
					vec3 rgb = 0.5 + 0.5 * cos(0.5 * drumPhase + angle + vec3(0.0, 4.18879, 2.0944));
					glow += rgb * rgb * (0.53 + 0.47 * sin(2.0 * beat)) * exp(-4.8 * dot(d, d));
				}
				float transmissionMask = smoothstep(0.15, 0.58, diffuseColor.r * diffuseColor.g);
				diffuseColor.rgb *= 1.0 - transmissionMask * min(0.9, 1.8 * length(glow));
				totalEmissiveRadiance += transmissionMask * glow * 3.4;
			}`);
	};
	return phase;
};

export class KubDrum extends THREE.Group {
	declare name: string;
	declare readonly position: THREE.Vector3;
	readonly powerKey: THREE.Mesh;
	readonly runningGear: ReturnType<typeof makeWheels>;
	private phase: {value: number};
	private started = 0;
	private hovered = false;
	powered = false;

	constructor () {
		super();
		this.name = "kub-drum";
		const chassis = group(this, "chassis", 0, 0, 0);
		chassis.scale.setScalar(0.001);
		const body = group(chassis, "musician", 0, LIFT * 1000, 0);
		const paint = paints();
		shell(body, paint);
		this.phase = backlight(makeHead(body, paint));
		this.powerKey = body.getObjectByName("power-key") as THREE.Mesh;
		makeFeet(body, paint);
		makeGuitar(body, paint);
		makeArms(body, paint);
		makeSpeaker(body, paint);
		this.runningGear = makeWheels(chassis, paint);
		shadeContacts(chassis);
		makeContact(chassis);
	}

	setPower (on: boolean): void {
		this.powered = on;
		this.started = performance.now();
		this.phase.value = on ? 0 : -1;
		this.highlight(this.hovered);
	}

	highlight (hover: boolean): void {
		this.hovered = hover;
		const material = this.powerKey.material as THREE.MeshPhysicalMaterial;
		material.emissive.setHex(this.powered ? 0x007b63 : 0);
		if (hover)
			material.emissive.addScalar(0.085);
	}

	illuminate (now: number): void {
		this.phase.value = Math.max(0, now - this.started) * Math.PI / 1500;
	}
}

export const createKubDrum = () => new KubDrum();
