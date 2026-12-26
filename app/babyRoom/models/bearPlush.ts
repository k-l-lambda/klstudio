import * as THREE from "three";


// The small seamless greyscale tile is a lighting-normalized crop of the
// plush at the back of the head. The same nap is dyed in several colours.
const pile = new URL("../../assets/baby-room/bear-pile.png", import.meta.url).href;
type Vec = [number, number, number];
const V = THREE.Vector3;

export const plush = (refresh: () => void) => {
	const map = new THREE.TextureLoader().load(pile, refresh);
	map.wrapS = map.wrapT = THREE.RepeatWrapping;
	map.anisotropy = 4;
	const dye = (hex: number, bump: number) => new THREE.MeshStandardMaterial({
		color: new THREE.Color(hex).convertSRGBToLinear(), map, bumpMap: map, bumpScale: bump,
		roughness: 0.95, envMapIntensity: 0.44, vertexColors: true,
	});
	const honey = dye(0xd7b287, 0.00094), ivory = dye(0xfffcf5, 0.00024), cocoa = dye(0x61341f, 0.00024);
	let seed = 2139;
	const random = () => {
		seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
		return seed / 4294967296;
	};

	// Dense white velour has a finer, much more even nap than the long
	// honey-coloured stuffing. Keep it separate from the photographic tile.
	const fibers = new Uint8Array(128 * 128 * 4);
	for (let i = 0; i < fibers.length; i += 4) {
		fibers[i] = fibers[i + 1] = fibers[i + 2] = 199 + random() * 56;
		fibers[i + 3] = 255;
	}
	const velour = new THREE.DataTexture(fibers, 128, 128, THREE.RGBAFormat);
	velour.wrapS = velour.wrapT = THREE.RepeatWrapping;
	velour.magFilter = THREE.LinearFilter;
	velour.minFilter = THREE.LinearMipmapLinearFilter;
	velour.generateMipmaps = velour.needsUpdate = true;
	ivory.map = ivory.bumpMap = velour;

	// Irregular stuffed sections, with shallow dart seams and darker roots.
	// Tufts use one tapered triangle each and the same lighting as the skin.
	const section = (parent: THREE.Group, name: string, centre: Vec, radii: Vec, material = honey,
		count = 1200, bare = (p: THREE.Vector3) => name === "foot" && p.z > 0.02) => {
		const geo = name === "chin" ? new THREE.SphereGeometry(1, 32, 14, 0, Math.PI, Math.PI / 2, Math.PI / 2)
			: name === "sole" ? new THREE.SphereGeometry(1, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2)
				: new THREE.SphereGeometry(1, count >= 8000 ? 56 : 32, count >= 8000 ? 36 : 22);
		// Keep the converging UVs off the broad face of the raised paws.
		if (name === "paw" || name === "arm")
			geo.rotateZ(Math.PI / 2);
		const {position, uv} = geo.attributes;
		const colors: number[] = [], p = new V();
		const [rx, ry, rz] = radii;
		const shape = (v: THREE.Vector3) => {
			const {x, y, z} = v;
			const seam = Math.exp(-Math.abs(x * rx) / 0.0022);
			if (name === "belly") {
				v.x *= 1 - 0.21 * y;
				v.z = z * (1 - 0.14 * y) - 0.065 * y;
				v.y = Math.max(y, -0.91);
			}
			if (name === "cheeks") {
				v.x *= 1 - 0.085 * y;
				v.z += 0.08 * Math.max(0, -y) - 0.044 * Math.exp(-((Math.abs(x) - 0.35) ** 2 + y * y) * 55);
				v.y = y < -0.5 ? y + 0.16 * (y + 0.5) ** 2 : y;
			}
			if (name === "arm") {
				// The shoulder seam tucks into the torso; the paw flares out.
				v.x += Math.sign(centre[0]) * (0.36 * z - 0.22);
				v.y = y * (1 + 0.09 * z) - 0.12 * (1 - z * z);
			}
			if (name === "ear" || name === "lining")
				v.z += (name === "ear" ? 0.55 : 1.4) * (x * x + 0.35 * y * y - 0.7 * x * Math.sign(centre[0]));
			if (name === "nose")
				v.x *= 1 + 0.3 * y;
			if (name === "muzzle")
				v.y += seam * Math.max(0, -y) * 0.13;
			const crease = name === "belly" || name === "muzzle" || name === "cheeks" && z < 0 ? seam : 0;
			v.set(v.x * rx, v.y * ry, v.z * rz);
			v.multiplyScalar(1 - 0.018 * crease + 0.009 * Math.sin(17 * x + y * 9) * Math.cos(16 * z + y * 6));
			return 1 - 0.18 * crease - 0.22 * Math.max(0, -y) ** 3 - (name === "arm" ? 0.18 * Math.max(0, -z) : 0);
		};
		const repeat = Math.max(2, Math.round(Math.PI * (rx + rz) / 0.078));
		for (let i = 0; i < position.count; i++) {
			p.fromBufferAttribute(position, i);
			const shade = shape(p);
			position.setXYZ(i, p.x, p.y, p.z);
			if (name === "sole")
				uv.setXY(i, 0.5 + 0.5 * p.x / rx, 0.5 + 0.5 * p.y / ry);
			else
				uv.setXY(i, uv.getX(i) * repeat, uv.getY(i) * Math.PI * ry / 0.076);
			colors.push(shade, shade, shade);
		}
		geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
		geo.computeVertexNormals();
		const skin = new THREE.Mesh(geo, material);
		skin.name = name;
		skin.position.set(...centre);
		parent.add(skin);
		if (!count)
			return skin;
		const verts: number[] = [], normals: number[] = [], shades: number[] = [], uvs: number[] = [];
		const n = new V(), across = new V(), along = new V(), v = new V();
		const length = material === honey ? 0.0037 : 0.0014;
		for (let i = 0; i < count; i++) {
			const y = random() * 2 - 1, angle = random() * Math.PI * 2, r = Math.sqrt(1 - y * y);
			p.set(r * Math.cos(angle), y, r * Math.sin(angle));
			if (name === "sole" && p.z <= 0 || name === "chin" && (p.y > -0.06 || p.z < 0))
				continue;
			n.set(p.x / rx, p.y / ry, p.z / rz).normalize();
			const shade = shape(p) * (0.78 + 0.34 * random());
			if (bare(p))
				continue;
			across.set(random() - 0.5, random() - 0.5, random() - 0.5).cross(n).normalize();
			along.crossVectors(n, across);
			const h = length * (0.43 + random() * 0.66), w = h * (0.09 + random() * 0.23);
			const u = random(), t = random();
			for (const s of [-1, 1, 0]) {
				v.copy(p).addScaledVector(n, s ? -0.00045 : h);
				if (s)
					v.addScaledVector(across, s * w);
				else {
					v.addScaledVector(along, h * (0.65 + random() * 0.6));
					v.y -= 0.45 * h;
				}
				verts.push(v.x, v.y, v.z);
				normals.push(n.x, n.y, n.z);
				uvs.push(u + s * 0.007, t + (s ? 0 : 0.04));
				const a = shade * (s ? 0.95 : 1.16);
				shades.push(a, a, a);
			}
		}
		const fur = new THREE.BufferGeometry();
		for (const [attribute, values] of [["position", verts], ["normal", normals], ["color", shades], ["uv", uvs]] as const)
			fur.setAttribute(attribute, new THREE.Float32BufferAttribute(values, attribute === "uv" ? 2 : 3));
		const tufts = new THREE.Mesh(fur, material);
		tufts.name = "pile";
		tufts.position.copy(skin.position);
		tufts.quaternion.copy(skin.quaternion);
		parent.add(tufts);
		return skin;
	};
	return {section, honey, ivory, cocoa};
};
