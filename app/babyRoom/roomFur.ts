import * as THREE from "three";


// Projected CSS pixels per millimetre. Use the camera's projection rather
// than a fixed distance: the shoe and room presets have different FOVs.
export const furDetail = (pixels: number) => THREE.MathUtils.smoothstep(pixels, 0.42, 0.86)
	+ THREE.MathUtils.smoothstep(pixels, 1.15, 1.75);

// A shared, object-locked density field avoids stretching the fibres into
// streaks at the UV poles of a paw. No per-frame random numbers or uploads.
const densityField = () => {
	const n = 64, data = new Uint8Array(n * n * n * 4);
	let seed = 2139;
	for (let i = 0; i < data.length; i++) {
		seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
		data[i] = seed >>> 24;
	}
	const field = new THREE.DataTexture3D(data, n, n, n);
	field.wrapS = field.wrapT = field.wrapR = THREE.RepeatWrapping;
	field.magFilter = field.minFilter = THREE.LinearFilter;
	field.needsUpdate = true;
	return field;
};

const vertexShader = `
	attribute float nap;
	uniform float mm;
	uniform float frequency;
	uniform float detail;
	#ifdef BEND
		attribute vec3 restPosition;
	#endif
	#ifdef EYES
		varying vec3 face;
	#endif
	varying vec3 fibre;
	varying vec3 tint;
	varying vec2 texcoord;
	varying float height;
	varying float coverage;
	void main() {
		// Every second shell of the eight-layer stack coincides exactly with
		// a four-layer shell. Grow the interleaved fibres without moving those.
		float layer = float(gl_InstanceID);
		height = 1.0 - layer / (detail > 1.0 ? 8.0 : 4.0);
		float fade = detail > 1.0 && mod(layer, 2.0) > 0.5 ? detail - 1.0 : min(detail, 1.0);
		coverage = fade * smoothstep(0.0, 0.65, nap * mm);
		#ifdef BEND
			vec3 p = restPosition * mm;
		#else
			vec3 p = position * mm;
		#endif
		vec3 bend = 0.28 * sin(p.zxy * 0.31 + p.yzx * 0.17) - vec3(0.0, 0.32, 0.0);
		bend -= normal * dot(bend, normal);
		vec3 displaced = position + nap * height * (normal + height * bend);
		vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
		#ifdef EYES
			// Project each visible tip back to the embroidery along the eye ray.
			// Trimming coarse vertices instead would leave a smooth bald ring.
			vec3 ray = normalize(mv.xyz * mat3(modelViewMatrix));
			face = displaced + ray * nap * height / max(0.35, -dot(ray, normal));
		#endif
		vec3 n = normalize(mat3(modelMatrix) * normal);
		vec3 sun = normalize(vec3(-4.4, 3.2, 0.4));
		float rim = 1.0 - abs(dot(mat3(viewMatrix) * n, normalize(-mv.xyz)));
		vec3 sky = mix(vec3(0.39, 0.36, 0.32), vec3(1.0, 0.96, 0.9), 0.5 * n.y + 0.5);
		tint = color * (sky + vec3(0.66, 0.6, 0.51) * max(0.0, dot(n, sun)) + 0.14 * rim * rim);
		texcoord = uv;
		fibre = p * frequency;
		gl_Position = projectionMatrix * mv;
	}
`;

const fragmentShader = `
	uniform highp sampler3D field;
	uniform sampler2D pile;
	uniform vec3 dye;
	#ifdef EYES
		uniform vec4 eyes;
		varying vec3 face;
	#endif
	varying vec3 fibre;
	varying vec3 tint;
	varying vec2 texcoord;
	varying float height;
	varying float coverage;
	void main() {
		// The coarse field groups the fine fibres into irregular locks. Keep
		// the roots fixed through the stack and thin only their outer tips.
		vec2 du = dFdx(texcoord), dv = dFdy(texcoord);
		vec4 grain = texture(field, fibre);
		float lock = texture(field, fibre * 0.29).a;
		if (grain.r + 0.28 * (lock - 0.5) < 0.46 + 0.37 * height || grain.b >= coverage) discard;
		#ifdef EYES
			vec2 delta = (vec2(abs(face.x), face.y) - eyes.xy) / eyes.zw;
			if (face.z > 0.0 && dot(delta, delta) < 1.0) discard;
		#endif
		vec3 napColor = textureGrad(pile, texcoord, du, dv).rgb;
		#ifdef SOLE
			// The pad's height map also carries a dilation of the embroidery.
			if (napColor.g < 0.5) discard;
			napColor = vec3(0.94);
		#endif
		vec3 light = tint * dye * napColor * (0.88 + 0.22 * height + 0.19 * grain.g);
		gl_FragColor = vec4(light, 1.0);
		#include <tonemapping_fragment>
		#include <encodings_fragment>
	}
`;

// Install after batching and AO registration. The solid skin alone receives
// the full PBR shader, casts shadows and participates in picking and physics.
export class RoomFur {
	private field: THREE.DataTexture3D | null = null;
	private readonly shells = new Map<THREE.Object3D, THREE.InstancedMesh[]>();
	private readonly centre = new THREE.Vector3();

	add (root: THREE.Object3D): void {
		const skins: THREE.Mesh[] = [];
		root.traverse(o => {
			if (o instanceof THREE.Mesh && o.geometry.attributes.nap)
				skins.push(o);
		});
		if (!skins.length)
			return;
		this.field ||= densityField();
		const layers = skins.map(skin => {
			const sole = skin.name === "peekaboo-switch" || skin.name === "right-sole";
			const mm = skin.name === "fleece" ? 1 : 1000;
			const longest = skin.geometry.attributes.nap.array.reduce((a: number, b: number) => Math.max(a, b), 0) * mm;
			const frequency = (longest > 2 ? 2.35 : 4.5) / 64;
			const eyes = skin.geometry.userData.eyes;
			const material = new THREE.ShaderMaterial({
				vertexShader, fragmentShader, vertexColors: true,
				defines: {SOLE: sole, EYES: !!eyes, BEND: !!skin.geometry.attributes.restPosition},
				uniforms: {
					eyes: {value: eyes},
					field: {value: this.field}, pile: {value: sole ? skin.material.bumpMap : skin.material.map},
					dye: {value: skin.material.color},
					mm: {value: mm}, frequency: {value: frequency}, detail: {value: 0},
				},
			});
			const shell = new THREE.InstancedMesh(skin.geometry, material, 8);
			shell.name = "fur-shells";
			// The instances grow in the shader, not via instanceMatrix. The
			// base bounds still apply, unlike arbitrary InstancedMesh transforms.
			shell.frustumCulled = true;
			shell.renderOrder = 1;
			shell.visible = false;
			shell.raycast = () => {};
			skin.add(shell);
			return shell;
		});
		this.shells.set(root, layers);
	}

	// scene.onBeforeRender runs after world transforms but before culling.
	update (camera: THREE.PerspectiveCamera, viewportHeight: number): void {
		const focal = 0.0005 * viewportHeight * camera.projectionMatrix.elements[5];
		for (const layers of this.shells.values()) {
			for (const shell of layers) {
				const geo = shell.geometry;
				if (!geo.boundingSphere)
					geo.computeBoundingSphere();
				const centre = this.centre.copy(geo.boundingSphere.center).applyMatrix4(shell.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
				const detail = furDetail(focal / Math.max(camera.near, -centre.z));
				shell.visible = detail > 0;
				shell.count = detail > 1 ? 8 : detail > 0 ? 4 : 0;
				shell.material.uniforms.detail.value = detail;
			}
		}
	}

	remove (root: THREE.Object3D): void {
		const layers = this.shells.get(root);
		if (!layers)
			return;
		for (const shell of layers) {
			shell.parent.remove(shell);
			shell.dispose();
			shell.material.dispose();
		}
		this.shells.delete(root);
	}

	dispose (): void {
		for (const root of this.shells.keys())
			this.remove(root);
		this.field?.dispose();
	}
}
