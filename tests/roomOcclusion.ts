import {strict as assert} from "assert";
import * as THREE from "three";
import {RoomOcclusion} from "../app/babyRoom/roomOcclusion";


// Exercise material registration without a DOM or WebGL context. The room
// and the studio group the same leaves differently and reuse materials.
const ao = new RoomOcclusion({width: 4, depth: 3.5});
const model = new THREE.Group();
model.name = "mat";
const shared = new THREE.MeshStandardMaterial({map: new THREE.Texture()});
const geometry = new THREE.BoxGeometry();
const leaves = [1, 2, 3, 4].map(i => {
	const leaf = new THREE.Mesh(geometry, shared);
	leaf.name = `mat-${i}`;
	leaf.position.x = 0.38 * i;
	model.add(leaf);
	return leaf;
});
const compile = (mesh: THREE.Mesh) => {
	const shader = {uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader};
	mesh.material.onBeforeCompile(shader);
	return shader.uniforms as Record<string, {value: any}>;
};

ao.add(model);
const uniforms = leaves.map(compile);
assert.equal(new Set(uniforms.map(u => u.aoOwner.value)).size, 4, "each fold must skip only its own foam");
assert(leaves.every(leaf => leaf.material.map === shared.map), "keep textures shared");
const inverse = uniforms[0].aoFrames.value;
const local = (i: number) => new THREE.Vector3().setFromMatrixPosition(leaves[i].matrixWorld)
	.applyMatrix4(new THREE.Matrix4().fromArray(inverse, 16 * uniforms[i].aoOwner.value));
model.position.set(0.6, 0.1, 0.8);
model.rotation.y = 0.71;
leaves[0].rotation.z = -1.8;
model.updateMatrixWorld(true);
ao.update(false, 0.31);
assert(leaves.every((_, i) => local(i).length() < 1e-6));
assert.equal(uniforms[0].aoDeskHeight.value, 0.31);
leaves[1].visible = false;
ao.update(false, 0.41);
assert(local(1).length() > 5 && local(0).length() < 1e-6, "hidden leaves do not occlude");
assert.equal(uniforms[0].aoDeskHeight.value, 0.41);
ao.remove(model);
ao.update(true, 0);
assert(leaves.every((_, i) => local(i).length() > 5), "switching models must clear old poses");

const drum = new THREE.Mesh(geometry, new THREE.MeshPhysicalMaterial());
drum.name = "kub-drum";
drum.material.onBeforeCompile = shader => {
	shader.uniforms.drumPhase = {value: 2};
};
ao.add(drum);
const lit = compile(drum);
assert.equal(lit.drumPhase.value, 2, "preserve the drum light hook");
assert.equal(lit.aoFrames.value, inverse, "all receivers see the same frame updates");
