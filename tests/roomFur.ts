import {strict as assert} from "assert";
import * as THREE from "three";
import {furDetail, RoomFur} from "../app/babyRoom/roomFur";


// Interleaved shells enter gradually. A focal-length change must have the
// same effect as moving the camera, without changing the underlying mesh.
assert.equal(furDetail(0.3), 0);
assert.equal(furDetail(1), 1);
assert.equal(furDetail(2), 2);
for (let i = 1; i <= 2000; i++) {
	const change = furDetail(i / 1000) - furDetail((i - 1) / 1000);
	assert(change >= 0 && change < 0.004);
}

const fur = new RoomFur(), camera = new THREE.PerspectiveCamera(90, 1, 0.01, 20);
const pair = new THREE.Group();
const skin = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshStandardMaterial());
const count = skin.geometry.attributes.position.count;
skin.geometry.setAttribute("nap", new THREE.BufferAttribute(new Float32Array(count).fill(0.0037), 1));
const other = skin.clone(), thread = new THREE.Mesh(new THREE.PlaneGeometry(), new THREE.MeshStandardMaterial());
pair.add(skin, other, thread);
skin.position.z = -0.25;
other.position.z = -2;
other.scale.x = -1;
fur.add(pair);
pair.updateMatrixWorld(true);
fur.update(camera, 1000);
const first = skin.children[0] as THREE.InstancedMesh, second = other.children[0] as THREE.InstancedMesh;
assert.equal(thread.children.length, 0, "do not add fur to unmarked embroidery");
assert.equal(first.geometry, skin.geometry);
assert.equal(first.count, 8);
assert.equal(second.count, 0);
assert(!second.visible && first.visible && !first.castShadow);
assert.equal(first.material.uniforms.field.value, second.material.uniforms.field.value);
const ray = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, 0, -1));
assert(ray.intersectObject(skin, true).every(hit => hit.object === skin), "pick the base, not the shells");
other.position.z = -0.5;
pair.updateMatrixWorld(true);
fur.update(camera, 1000);
assert.equal(second.count, 4);
assert.equal(first.count, 8, "independent transforms despite shared geometry");
camera.fov = 48;
camera.updateProjectionMatrix();
fur.update(camera, 1000);
assert.equal(second.count, 8);

let freed = 0;
for (const resource of [first, first.material, second, second.material, first.material.uniforms.field.value])
	resource.addEventListener("dispose", () => freed++);
fur.remove(pair);
assert.equal(freed, 4);
assert(!skin.children.length && !other.children.length);
fur.dispose();
assert.equal(freed, 5);
