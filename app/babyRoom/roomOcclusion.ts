import * as THREE from "three";
import {CASTER, DRIVE, LIFT} from "./drumWheels";
import {MAT, PANELS} from "./matDimensions";

// Model-space occluding spheres in metres. The broad shell, shoes, three
// tyres and front of the instrument all contribute at different heights.
const spheres = [
	[0, LIFT + 0.09, 0, 0.088],
	[0, LIFT + 0.039, 0, 0.039],
	[-0.063, LIFT + 0.024, 0.058, 0.028], [0.063, LIFT + 0.024, 0.058, 0.028],
	[-DRIVE.halfTrack, DRIVE.radius, DRIVE.z, 0.013], [DRIVE.halfTrack, DRIVE.radius, DRIVE.z, 0.013],
	[0, CASTER.radius, CASTER.z, CASTER.radius], [0, LIFT + 0.05, 0.098, 0.024],
];

// Cosine-weighted solid angle of a sphere above the floor: (r/d)^2 cos θ.
// Combine visibility, not darkness, to avoid black seams where proxies overlap.
const occlusion = `
	varying vec3 floorPosition;
	varying vec3 receiverNormal;
	uniform vec4 blockers[${spheres.length}];
	float drumVisibility() {
		vec3 offset = blockers[0].xyz - floorPosition;
		if (dot(offset, offset) > 0.25) return 1.0;
		vec3 n = normalize(receiverNormal);
		float visibility = 1.0;
		for (int i = 0; i < ${spheres.length}; ++i) {
			vec3 v = blockers[i].xyz - floorPosition;
			float r = blockers[i].w;
			float d2 = max(dot(v, v), r*r);
			float solidAngle = r*r / d2 * clamp(dot(n, v) * inversesqrt(d2), 0.0, 1.0);
			visibility *= 1.0 - 0.87 * solidAngle * (1.0 - smoothstep(0.12, 0.42, sqrt(d2)));
		}
		return visibility;
	}
`;

// Nearest distance to the four oriented foam cores. Take the closest
// rather than summing the leaves: stacked panels must not make black rims.
const matShadow = `
	uniform mat4 leafInverse[${PANELS.length}];
	float matVisibility() {
		float d2 = 1.0;
		for (int i = 0; i < ${PANELS.length}; ++i) {
			vec3 local = (leafInverse[i] * vec4(floorPosition, 1.0)).xyz;
			vec3 d = max(abs(local) - vec3(${MAT.pitch / 2}, ${MAT.thickness / 2}, ${MAT.depth / 2}), vec3(0.0));
			d2 = min(d2, dot(d, d));
		}
		return 1.0 - 0.31 * exp(-sqrt(d2) * 85.0) - 0.12 * exp(-sqrt(d2) * 17.0);
	}
`;

// The floor and both faces of the folding mat receive AO. No decal, extra draw call,
// screen-depth pass or object-space plane follows the drum as it tips over.
export class RoomOcclusion {
	private readonly leafInverse = PANELS.map(() => new THREE.Matrix4());
	private readonly blockers = spheres.map(() => new THREE.Vector4(0, 2, 0, 0));
	private readonly centre = new THREE.Vector3();

	update (drum: THREE.Object3D | null, models: THREE.Group): void {
		const children = models.children[0]?.name === "mat" ? models.children[0].children : models.children;
		for (const [i, name] of PANELS.entries()) {
			const leaf = children.find(o => o.name === name);
			if (leaf?.visible)
				this.leafInverse[i].copy(leaf.matrixWorld).invert();
			else
				this.leafInverse[i].makeTranslation(0, 5, 0);
		}
		if (!drum || !drum.visible) {
			this.blockers[0].y = 2;
			return;
		}
		for (const [i, [x, y, z, r]] of spheres.entries()) {
			const p = this.centre.set(x, y, z).applyMatrix4(drum.matrixWorld);
			this.blockers[i].set(p.x, p.y, p.z, r * drum.scale.x);
		}
	}

	apply (material: THREE.MeshStandardMaterial | THREE.ShadowMaterial, receiver: "floor" | "studio" | "mat"): void {
		material.customProgramCacheKey = () => `room-ao-${receiver}`;
		material.onBeforeCompile = shader => {
			if (receiver !== "mat")
				shader.uniforms.leafInverse = {value: this.leafInverse};
			shader.uniforms.blockers = {value: this.blockers};
			shader.vertexShader = "varying vec3 floorPosition;\nvarying vec3 receiverNormal;\n" + shader.vertexShader.replace("#include <project_vertex>", `
				#include <project_vertex>
				floorPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;
				receiverNormal = mat3(modelMatrix) * normal;
			`);
			shader.fragmentShader = occlusion + (receiver === "mat" ? "" : matShadow) + shader.fragmentShader;
			if (receiver === "studio") {
				shader.fragmentShader = shader.fragmentShader.replace("#include <tonemapping_fragment>", `
					gl_FragColor.a += (1.0 - gl_FragColor.a) * 0.65 * (1.0 - drumVisibility() * matVisibility());
					#include <tonemapping_fragment>
				`);
			}
			else {
				shader.fragmentShader = shader.fragmentShader.replace("#include <aomap_fragment>", `
					#include <aomap_fragment>
					float visibility = drumVisibility()${receiver === "floor" ? " * matVisibility()" : ""};
					reflectedLight.indirectDiffuse *= visibility;
					reflectedLight.indirectSpecular *= visibility;
				`);
			}
		};
	}
}
