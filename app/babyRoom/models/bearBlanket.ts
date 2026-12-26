import * as THREE from "three";
import {BlanketCloth, cols, rows, width, height} from "../blanketCloth";


// Cream fleece, satin binding with mitred corners, and the embroidered mark
// on the front. All three follow the same moving surface, including the hem.
const cloth = () => {
	const canvas = document.createElement("canvas");
	canvas.width = 768;
	canvas.height = 576;
	const ctx = canvas.getContext("2d")!;
	ctx.fillStyle = "#fffaf0";
	ctx.fillRect(0, 0, 768, 576);
	ctx.fillStyle = "#f6ebd4";
	ctx.fillRect(51, 44, 666, 484);
	ctx.strokeStyle = "#d8c9b0";
	ctx.lineWidth = 2;
	ctx.strokeRect(51, 44, 666, 484);
	ctx.setLineDash([3, 3]);
	ctx.strokeRect(56, 49, 656, 474);
	for (const x of [0, 768]) {
		for (const y of [0, 576]) {
			ctx.beginPath();
			ctx.moveTo(x, y);
			ctx.lineTo(x ? 717 : 51, y ? 528 : 44);
			ctx.stroke();
		}
	}
	ctx.setLineDash([]);
	ctx.translate(619, 435);
	ctx.rotate(-0.12);
	ctx.strokeStyle = ctx.fillStyle = "#ba936a";
	ctx.lineWidth = 4;
	ctx.stroke(new Path2D("M-42 0 Q-66 -18 -50 -34 Q-38 -46 -23 -35 Q-4 -42 18 -34 Q31 -48 46 -37 Q62 -25 45 -7 Q55 30 2 32 Q-40 32 -42 0Z"));
	for (const x of [-12, 12]) {
		ctx.beginPath();
		ctx.ellipse(x, -6, 4, 2.8, 0, 0, 2 * Math.PI);
		ctx.fill();
	}
	ctx.beginPath();
	ctx.ellipse(0, 4, 8, 5, 0, 0, 2 * Math.PI);
	ctx.stroke();
	ctx.rotate(0.12);
	ctx.textAlign = "center";
	ctx.font = "900 46px sans-serif";
	ctx.fillText("GUND", 0, 78);
	const map = new THREE.CanvasTexture(canvas);
	map.encoding = THREE.sRGBEncoding;
	map.anisotropy = 8;
	const rough = document.createElement("canvas");
	rough.width = 768;
	rough.height = 576;
	const r = rough.getContext("2d")!;
	r.fillStyle = "#666";
	r.fillRect(0, 0, 768, 576);
	r.fillStyle = "white";
	r.fillRect(51, 44, 666, 484);
	return new THREE.MeshStandardMaterial({map, roughness: 0.92, roughnessMap: new THREE.CanvasTexture(rough),
		vertexColors: true, envMapIntensity: 0.39, side: THREE.DoubleSide});
};

export class BearBlanket extends BlanketCloth {
	readonly mesh: THREE.Mesh;
	private readonly inverse = new THREE.Quaternion();
	private readonly local = new THREE.Vector3();

	constructor () {
		super();
		const geo = new THREE.PlaneGeometry(width, height, cols - 1, rows - 1);
		const color: number[] = [];
		for (let i = 0; i < this.nodes.length; i++) {
			const x = i % cols, y = Math.floor(i / cols);
			const edge = Math.min(x, cols - 1 - x, y, rows - 1 - y);
			const shade = edge < 2 ? 0.91 + 0.09 * Math.sin(i * 5.5) : 1;
			color.push(shade, shade, shade);
		}
		geo.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
		this.mesh = new THREE.Mesh(geo, cloth());
		this.mesh.name = "satin-blanket";
	}

	render (dt: number, root: THREE.Object3D, limbs: THREE.Group[]): void {
		if (!this.update(dt, root, limbs))
			return;
		const geometry = this.mesh.geometry, position = geometry.attributes.position;
		this.inverse.copy(root.quaternion).invert();
		for (let i = 0; i < this.nodes.length; i++) {
			const p = this.local.subVectors(this.nodes[i], root.position).applyQuaternion(this.inverse);
			position.setXYZ(i, p.x, p.y, p.z);
		}
		position.needsUpdate = true;
		geometry.computeVertexNormals();
		geometry.computeBoundingSphere();
	}
}
