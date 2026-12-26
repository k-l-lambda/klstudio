import * as THREE from "three";
import {CASTER, DRIVE, LIFT} from "./drumWheels";
import {MAT, PANELS} from "./matDimensions";
import {DESK, legs} from "./deskDimensions";
import {KEYBOARD} from "./keyboardDimensions";
import {BED} from "./bedDimensions";
import {BEAR, pads} from "./bearMotion";
import type {PeekabooBear} from "./models/peekabooBear";
import {BedMotion, CASTERS, HINGE, TRAIL} from "./bedMotion";

// One local frame per moving volume, in metres. The cradle and backrest
// share the stand's receiver ID so the chair never shadows itself twice.
const frames = [...PANELS, "left-slipper", "right-slipper", "tiger-sofa", "kub-drum", "peanut-desk", "rocking-chair", "cradle", "backrest", "ekeyboard", "keyboard-housing", "bed", BEAR];
const id = (name: string) => frames.indexOf(name);
const visible = (object: THREE.Object3D): boolean => {
	for (let p = object; p; p = p.parent) {
		if (!p.visible)
			return false;
	}
	return true;
};
const drum = [
	[0, LIFT + 0.09, 0, 0.088], [0, LIFT + 0.039, 0, 0.039],
	[-0.063, LIFT + 0.024, 0.058, 0.028], [0.063, LIFT + 0.024, 0.058, 0.028],
	[-DRIVE.halfTrack, DRIVE.radius, DRIVE.z, 0.013], [DRIVE.halfTrack, DRIVE.radius, DRIVE.z, 0.013],
	[0, CASTER.radius, CASTER.z, CASTER.radius], [0, LIFT + 0.05, 0.098, 0.024],
];

// Each receiver samples the other objects, including off-screen contacts.
// A rounded box/capsule is a collection of balls: project to the nearest
// centre, soften the horizon over its radius, then fade with surface gap.
// Use the strongest contribution within one object, not the sum of its parts.
const occlusion = `
	varying vec3 aoPosition;
	uniform mat4 aoFrames[${frames.length}];
	uniform int aoOwner;
	uniform vec2 aoRoom;
	uniform float aoDeskHeight;
	uniform vec2 aoWheel[4];
	uniform vec2 aoRail;
	uniform vec4 aoBear[5];

	float contactAO(vec3 v, vec3 n, float r, float reach) {
		float gap = max(0.0, length(v) - r);
		float horizon = smoothstep(-r - 0.001, 0.65 * r, dot(v, n));
		float t = gap / reach;
		return horizon * (1.0 - smoothstep(0.4, 1.0, t)) / (1.0 + 7.0*t + 12.0*t*t);
	}
	float blockAO(vec3 p, vec3 n, vec3 halfSize, float r, float reach) {
		vec3 core = halfSize - r;
		return contactAO(clamp(p, -core, core) - p, n, r, reach);
	}
	float rodAO(vec3 p, vec3 n, vec3 a, vec3 b, float r) {
		vec3 axis = b - a;
		vec3 v = a - p + axis * clamp(dot(p - a, axis) / dot(axis, axis), 0.0, 1.0);
		return contactAO(v, n, r, 4.0 * r);
	}
	float ballAO(vec3 p, vec3 n, vec4 ball) {
		vec3 v = ball.xyz - p;
		float r2 = ball.w * ball.w, d2 = max(dot(v, v), r2);
		return r2 / d2 * clamp(dot(n, v) * inversesqrt(d2), 0.0, 1.0);
	}
	float sofaAO(vec3 p, vec3 n) {
		// The apron bows out at the middle. Round the footprint corners
		// more generously than the narrow turn under the zipper tape.
		vec3 q = p - vec3(0.0, 0.102, -0.009);
		vec3 core = vec3(0.191, 0.09, 0.174);
		core.z -= 0.012 * smoothstep(0.08, 0.235, abs(p.x));
		vec3 v = clamp(q, -core, core) - q;
		v.xz *= 1.0 - 0.054 / max(length(v.xz), 0.054);
		float base = contactAO(v, n, 0.012, 0.22);
		vec3 arm = vec3(p.x < 0.0 ? -0.188 : 0.188, 0.253, 0.034);
		float side = blockAO(p - arm, n, vec3(0.062, 0.081, 0.162), 0.055, 0.154);
		float back = blockAO(p - vec3(0.0, 0.315, -0.169), n, vec3(0.228, 0.118, 0.075), 0.067, 0.154);
		float crown = blockAO(p - vec3(0.0, 0.423, -0.18), n, vec3(0.155, 0.067, 0.052), 0.05, 0.125);
		return max(max(base, side), max(back, crown));
	}
	float shoeAO(vec3 p, vec3 n) {
		vec3 v = p - vec3(0.0, 0.008, 0.0);
		v.xz -= clamp(v.xz, -vec2(0.009, 0.047), vec2(0.009, 0.047));
		v.xz *= 1.0 - 0.021 / max(length(v.xz), 0.021);
		float sole = contactAO(-v, n, 0.008, 0.078);
		float toe = blockAO(p - vec3(0.0, 0.031, 0.033), n, vec3(0.034, 0.025, 0.039), 0.023, 0.074);
		return max(sole, toe);
	}
	float deskAO(vec3 p, vec3 n) {
		float h = aoDeskHeight - ${DESK.thickness};
		// Mirror into the nearest leg's quadrant, including the outward
		// shift of the foot as the telescoping tubes are extended.
		vec2 corner = vec2(${legs[3].x}, ${legs[3].z});
		vec2 foot = corner + vec2(${legs[3].dx}, ${legs[3].dz}) * (h - 0.03);
		vec2 s = step(vec2(0.0), p.xz) * 2.0 - 1.0;
		vec3 a = vec3(foot.x * s.x, 0.03, foot.y * s.y);
		vec3 b = vec3(corner.x * s.x, h, corner.y * s.y);
		float leg = rodAO(p, n, a, b, 0.026);
		float cap = ballAO(p, n, vec4(a, 0.03));
		vec3 v = p - vec3(0.0, h + 0.014, -0.027);
		v.x -= clamp(v.x, -0.14, 0.14);
		v.xz *= 1.0 - 0.244 / max(length(v.xz), 0.244);
		return max(max(leg, cap), contactAO(-v, n, 0.014, 0.19));
	}
	float frameAO(vec3 p, vec3 n) {
		float x = p.x < 0.0 ? -0.265 : 0.265;
		float runner = rodAO(p, n, vec3(x, 0.017, -0.478), vec3(x, 0.081, 0.06), 0.018);
		runner = max(runner, rodAO(p, n, vec3(x, 0.081, 0.06), vec3(x, 0.062, 0.294), 0.025));
		float front = rodAO(p, n, vec3(x, 0.029, 0.306), vec3(x, 0.125, 0.277), 0.028);
		float stand = rodAO(p, n, vec3(x, 0.11, 0.285), vec3(x, 0.86, -0.011), 0.029);
		stand = max(stand, ballAO(p, n, vec4(x, 0.86, -0.011, 0.052)));
		float bar = blockAO(p - vec3(0.0, 0.048, 0.29), n, vec3(0.265, 0.026, 0.021), 0.018, 0.105);
		bar = max(bar, blockAO(p - vec3(0.0, 0.074, -0.042), n, vec3(0.255, 0.015, 0.021), 0.014, 0.08));
		return max(max(front, runner), max(stand, bar));
	}
	float bedAO(vec3 p, vec3 n) {
		vec2 corner = (step(vec2(0.0), p.xz) * 2.0 - 1.0) * vec2(${BED.x}, ${BED.z});
		vec2 axle = p.x < 0.0 ? (p.z < 0.0 ? aoWheel[0] : aoWheel[1]) : (p.z < 0.0 ? aoWheel[2] : aoWheel[3]);
		vec3 caster = vec3(axle.x, ${BED.wheel}, axle.y);
		float wheel = ballAO(p, n, vec4(caster, ${BED.wheel}));
		float post = rodAO(p, n, caster, vec3(corner.x, ${BED.crown - BED.rise}, corner.y), 0.019);
		float end = blockAO(p - vec3(corner.x, 0.57, 0.0), n, vec3(0.012, 0.36, ${BED.panel / 2}), 0.009, 0.14);
		float base = blockAO(p - vec3(0.0, ${BED.shelf + 0.015}, 0.0), n, vec3(${BED.x}, 0.015, ${BED.z}), 0.014, 0.35);
		float pad = blockAO(p - vec3(0.0, ${BED.deck + 0.01}, 0.0), n, vec3(${BED.x}, 0.036, ${BED.z}), 0.022, 0.16);
		vec2 bar = p.z > 0.0 ? aoRail : vec2(${BED.rail - 0.015}, -${BED.z});
		float rail = blockAO(p - vec3(0.0, bar), n, vec3(${BED.x}, 0.015, 0.014), 0.012, 0.09);
		return max(max(wheel, post), max(max(base, pad), max(end, rail)));
	}
	float roomVisibility(vec3 worldNormal) {
		float visibility = 1.0;
		vec3 p, n;
		if (aoOwner >= 0) {
			// The open front isn't a wall. A surface pointing away from
			// a nearby plane (e.g. the mat top) should not be dirtied by it.
			vec3 gaps = vec3(aoRoom.x - abs(aoPosition.x), aoPosition.y, aoPosition.z + aoRoom.y);
			vec3 facing = vec3(sign(aoPosition.x) * worldNormal.x, -worldNormal.y, -worldNormal.z);
			vec3 factor = (1.0 - smoothstep(vec3(-0.7), vec3(0.95), -facing)) * exp(-max(gaps, vec3(0.0)) * 42.0);
			visibility -= 0.63 * max(factor.x, max(factor.y, factor.z));
		}
		const vec3 panelHalf = vec3(${MAT.pitch / 2}, ${MAT.thickness / 2}, ${MAT.depth / 2});
		const float panelReach = 0.12;
		float mat = 0.0;
		for (int i = 0; i < ${PANELS.length}; ++i) {
			if (aoOwner == i) continue;
			p = (aoFrames[i] * vec4(aoPosition, 1.0)).xyz;
			if (any(greaterThan(abs(p), panelHalf + panelReach))) continue;
			n = mat3(aoFrames[i]) * worldNormal;
			mat = max(mat, blockAO(p, n, panelHalf, 0.005, panelReach));
		}
		visibility *= 1.0 - 0.59 * mat;
		for (int i = ${id("left-slipper")}; i <= ${id("right-slipper")}; ++i) {
			if (aoOwner == i) continue;
			p = (aoFrames[i] * vec4(aoPosition, 1.0)).xyz;
			if (dot(p,p) < 0.04) visibility *= 1.0 - 0.74 * shoeAO(p, mat3(aoFrames[i]) * worldNormal);
		}
		p = (aoFrames[${id("tiger-sofa")}] * vec4(aoPosition, 1.0)).xyz;
		if (aoOwner != ${id("tiger-sofa")} && dot(p,p) < 0.64)
			visibility *= 1.0 - 0.83 * sofaAO(p, mat3(aoFrames[${id("tiger-sofa")}]) * worldNormal);
		p = (aoFrames[${id(BEAR)}] * vec4(aoPosition, 1.0)).xyz;
		if (aoOwner != ${id(BEAR)} && dot(p,p) < 0.2) {
			n = mat3(aoFrames[${id(BEAR)}]) * worldNormal;
			float bear = blockAO(p - vec3(0.0, 0.077, 0.0), n, vec3(0.074, 0.077, 0.074), 0.048, 0.14);
			for (int i = 0; i < 5; ++i)
				bear = max(bear, ballAO(aoPosition, worldNormal, aoBear[i]));
			visibility *= 1.0 - 0.78 * bear;
		}
		p = (aoFrames[${id("bed")}] * vec4(aoPosition, 1.0)).xyz;
		if (aoOwner != ${id("bed")} && dot(p,p) < 1.96)
			visibility *= 1.0 - 0.81 * bedAO(p, mat3(aoFrames[${id("bed")}]) * worldNormal);
		p = (aoFrames[${id("peanut-desk")}] * vec4(aoPosition, 1.0)).xyz;
		if (aoOwner != ${id("peanut-desk")} && dot(p,p) < 0.81)
			visibility *= 1.0 - 0.86 * deskAO(p, mat3(aoFrames[${id("peanut-desk")}]) * worldNormal);
		p = (aoFrames[${id("ekeyboard")}] * vec4(aoPosition, 1.0)).xyz;
		if (aoOwner != ${id("ekeyboard")} && dot(p,p) < 0.18) {
			n = mat3(aoFrames[${id("ekeyboard")}]) * worldNormal;
			vec2 feet = (step(vec2(0.0), p.xz) * 2.0 - 1.0) * vec2(${KEYBOARD.footX}, ${KEYBOARD.footZ});
			float foot = ballAO(p, n, vec4(feet.x, 0.011, feet.y, 0.011));
			p = (aoFrames[${id("keyboard-housing")}] * vec4(aoPosition, 1.0)).xyz;
			float shell = blockAO(p - vec3(0.0, 0.021, 0.0), n, vec3(0.19, 0.017, 0.076), 0.016, 0.14);
			visibility *= 1.0 - 0.72 * max(foot, shell);
		}
		p = (aoFrames[${id("kub-drum")}] * vec4(aoPosition, 1.0)).xyz;
		if (aoOwner != ${id("kub-drum")} && dot(p,p) < 0.36) {
			n = mat3(aoFrames[${id("kub-drum")}]) * worldNormal;
			float light = 1.0;
			${drum.map(s => `light *= 1.0 - 0.87 * ballAO(p, n, vec4(${s.map(v => v.toFixed(5)).join(", ")}));`).join("\n\t\t\t")}
			visibility *= mix(light, 1.0, smoothstep(0.16, 0.48, length(p)));
		}
		p = (aoFrames[${id("rocking-chair")}] * vec4(aoPosition, 1.0)).xyz;
		if (aoOwner != ${id("rocking-chair")} && dot(p,p) < 1.44) {
			float chair = frameAO(p, mat3(aoFrames[${id("rocking-chair")}]) * worldNormal);
			p = (aoFrames[${id("cradle")}] * vec4(aoPosition, 1.0)).xyz;
			n = mat3(aoFrames[${id("cradle")}]) * worldNormal;
			chair = max(chair, blockAO(p - vec3(0.0, 0.36, 0.111), n, vec3(0.18, 0.048, 0.19), 0.044, 0.13));
			p = (aoFrames[${id("backrest")}] * vec4(aoPosition, 1.0)).xyz;
			n = mat3(aoFrames[${id("backrest")}]) * worldNormal;
			chair = max(chair, blockAO(p - vec3(0.0, 0.19, -0.018), n, vec3(0.175, 0.19, 0.05), 0.049, 0.13));
			visibility *= 1.0 - 0.76 * chair;
		}
		return max(visibility, 0.12);
	}
`;

export class RoomOcclusion {
	// Three r126 flattens arrays of Matrix4 / Vector2 for each material
	// upload. Pack the shared uniforms once rather than per visible material.
	private readonly inverse = new Float32Array(frames.length * 16);
	private readonly transform = new THREE.Matrix4();
	private readonly sources = new Map<number, THREE.Object3D>();
	private readonly materials = new WeakMap<THREE.Material, Map<number, THREE.Material>>();
	private readonly deskHeight = {value: 0};
	private readonly wheels = new Float32Array(CASTERS.length * 2);
	private readonly bear = new Float32Array(5 * 4);
	private readonly centre = new THREE.Vector3();
	private readonly rail = new THREE.Vector2();
	private readonly bounds = new THREE.Vector2();
	private readonly room: THREE.Vector2;

	constructor (size: {width: number, depth: number}) {
		this.room = new THREE.Vector2(size.width / 2, size.depth / 2);
	}

	// Register the individual shoes / leaves even when a studio group holds
	// them. A cloned material gets its own owner uniform but shares its maps.
	add (root: THREE.Object3D): void {
		if (root.name === "mat" || root.name === "cock-slipper") {
			root.children.forEach(child => this.add(child));
			return;
		}
		const owner = id(root.name);
		root.traverse(o => {
			const index = id(o.name);
			if (index >= 0)
				this.sources.set(index, o);
			const mesh = o as THREE.Mesh;
			if (!mesh.isMesh)
				return;
			mesh.material = Array.isArray(mesh.material) ? mesh.material.map(m => this.apply(m, owner)) : this.apply(mesh.material, owner);
		});
	}

	remove (root: THREE.Object3D): void {
		root.traverse(o => {
			const index = id(o.name);
			if (this.sources.get(index) === o)
				this.sources.delete(index);
		});
	}

	// Three updates matrixWorld before scene.onBeforeRender. Strip internal
	// millimetre scales so every shader uses the same metre-space radii.
	update (studio: boolean, height: number, bed?: BedMotion): void {
		if (bed) {
			this.rail.set(BED.rail - 0.015, BED.z).rotateAround({x: HINGE.y, y: HINGE.z}, bed.angle);
			bed.wheels.forEach(({yaw}, i) => {
				this.wheels[2 * i] = CASTERS[i].x + TRAIL * Math.sin(yaw);
				this.wheels[2 * i + 1] = CASTERS[i].z + TRAIL * Math.cos(yaw);
			});
		}
		const toy = this.sources.get(id(BEAR)) as PeekabooBear | undefined;
		toy?.limbs.forEach((limb, i) => {
			this.centre.copy(pads[i]).applyMatrix4(limb.matrixWorld).toArray(this.bear, 4 * i);
			this.bear[4 * i + 3] = pads[i].radius;
		});
		this.deskHeight.value = height;
		if (studio)
			this.bounds.set(99, 99);
		else
			this.bounds.copy(this.room);
		for (let i = 0; i < frames.length; i++) {
			const o = this.sources.get(i);
			if (!o || !visible(o))
				this.transform.makeTranslation(99, 0, 0);
			else
				this.transform.extractRotation(o.matrixWorld).copyPosition(o.matrixWorld).invert();
			this.transform.toArray(this.inverse, 16 * i);
		}
	}

	private apply (source: THREE.Material, owner: number): THREE.Material {
		if (!source.isMeshStandardMaterial && !source.isShadowMaterial)
			return source;
		let variants = this.materials.get(source);
		if (!variants) {
			variants = new Map();
			this.materials.set(source, variants);
		}
		const cached = variants.get(owner);
		if (cached)
			return cached;
		const material = variants.size ? source.clone() : source;
		variants.set(owner, material);
		const previous = material.onBeforeCompile, key = material.customProgramCacheKey();
		material.customProgramCacheKey = () => `room-ao:${key}`;
		material.onBeforeCompile = (shader, renderer) => {
			// Preserve the membrane's emissive print and any model-specific hooks.
			previous.call(material, shader, renderer);
			shader.uniforms.aoFrames = {value: this.inverse};
			shader.uniforms.aoOwner = {value: owner};
			shader.uniforms.aoDeskHeight = this.deskHeight;
			shader.uniforms.aoWheel = {value: this.wheels};
			shader.uniforms.aoBear = {value: this.bear};
			shader.uniforms.aoRail = {value: this.rail};
			shader.uniforms.aoRoom = {value: this.bounds};
			shader.vertexShader = "varying vec3 aoPosition;\n" + shader.vertexShader.replace("#include <project_vertex>", `
				#include <project_vertex>
				aoPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;
			`);
			shader.fragmentShader = occlusion + shader.fragmentShader;
			if (material.isShadowMaterial) {
				shader.fragmentShader = shader.fragmentShader.replace("#include <tonemapping_fragment>", `
					gl_FragColor.a += (1.0 - gl_FragColor.a) * 0.65 * (1.0 - roomVisibility(vec3(0.0, 1.0, 0.0)));
					#include <tonemapping_fragment>
				`);
			}
			else {
				shader.fragmentShader = shader.fragmentShader.replace("#include <aomap_fragment>", `
					#include <aomap_fragment>
					float visibility = roomVisibility(inverseTransformDirection(geometryNormal, viewMatrix));
					reflectedLight.indirectDiffuse *= visibility;
					reflectedLight.indirectSpecular *= visibility;
					// Tight contact penumbra below the window shadow map's resolution.
					reflectedLight.directDiffuse *= mix(1.0, visibility, 0.38);
				`);
			}
		};
		return material;
	}
}
