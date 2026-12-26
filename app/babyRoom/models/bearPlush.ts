import * as THREE from "three";


// The small seamless greyscale tile is a lighting-normalized crop of the
// plush at the back of the head. The same nap is dyed in several colours.
const pile = new URL("../../assets/baby-room/bear-pile.png", import.meta.url).href;
type Vec = [number, number, number];
const V = THREE.Vector3;
const longPile = 0.008;

// Axial position and cross-section radii in mm. Narrow shoulder, soft
// crook, then one broad, flattened mitten rather than a ball at the wrist.
const armProfile = new THREE.CatmullRomCurve3([
	new V(-24, 0, 0), new V(-19, 14, 15), new V(-7, 22, 22), new V(12, 24, 23),
	new V(39, 22, 21), new V(66, 24, 23), new V(93, 28, 28), new V(117, 32, 32),
	new V(134, 31, 31), new V(147, 24, 23), new V(157, 13, 11), new V(161, 0, 0),
]);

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

	const arm = (parent: THREE.Group, sign: number) => {
		const geo = new THREE.SphereGeometry(1, 36, 44);
		const {position, uv} = geo.attributes;
		const colors: number[] = [], profile = new V();
		for (let i = 0; i < position.count; ++i) {
			const u = uv.getX(i), angle = u * 2 * Math.PI;
			const {x: z, y: rx, z: ry} = armProfile.getPoint(uv.getY(i), profile);
			const palm = THREE.MathUtils.smoothstep(z, 54, 143);
			const axis = 17 * THREE.MathUtils.smoothstep(z, -17, 122) - 6 * (1 - THREE.MathUtils.smoothstep(z, -24, 32));
			const bow = 6 * palm - 5 * Math.sin(Math.PI * (z + 24) / 185) - 6 * THREE.MathUtils.smoothstep(z, 130, 161);
			const y = -Math.sin(angle);
			position.setXYZ(i, (sign * axis - rx * Math.cos(angle)) / 1000, (bow + ry * y) / 1000, z / 1000);
			uv.setXY(i, u * 2, (z + 24) / 76);
			const shade = 0.8 + 0.2 * THREE.MathUtils.smoothstep(z, -15, 44) - 0.16 * Math.max(0, -y) ** 3;
			colors.push(shade, shade, shade);
		}
		geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
		geo.setAttribute("nap", new THREE.BufferAttribute(new Float32Array(position.count).fill(longPile), 1));
		geo.computeVertexNormals();
		const sleeve = new THREE.Mesh(geo, honey);
		sleeve.name = "arm";
		parent.add(sleeve);
	};

	// Irregular stuffed sections, with shallow dart seams and darker roots.
	// The shell length in local units survives batching with the skin.
	const section = (parent: THREE.Group, name: string, centre: Vec, radii: Vec, material = honey,
		length = material === honey ? longPile : 0.0014) => {
		const dense = name === "belly" || name === "cheeks";
		const geo = name === "chin" ? new THREE.SphereGeometry(1, 32, 14, 0, Math.PI, Math.PI / 2, Math.PI / 2)
			: name === "sole" ? new THREE.SphereGeometry(1, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2)
				: new THREE.SphereGeometry(1, dense ? 56 : 32, dense ? 36 : 22);
		const {position, uv} = geo.attributes;
		const colors: number[] = [], p = new V();
		const nap = new Float32Array(position.count);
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
			if (name === "ear" || name === "lining")
				v.z += (name === "ear" ? 0.55 : 1.4) * (x * x + 0.35 * y * y - 0.7 * x * Math.sign(centre[0]));
			if (name === "nose")
				v.x *= 1 + 0.3 * y;
			if (name === "muzzle")
				v.y += seam * Math.max(0, -y) * 0.13;
			const crease = name === "belly" || name === "muzzle" || name === "cheeks" && z < 0 ? seam : 0;
			v.set(v.x * rx, v.y * ry, v.z * rz);
			v.multiplyScalar(1 - 0.018 * crease + 0.009 * Math.sin(17 * x + y * 9) * Math.cos(16 * z + y * 6));
			// A thin patch hugging the ellipsoidal muzzle, not a projecting button.
			if (name === "nose") {
				const r2 = (v.x / 0.043) ** 2 + ((v.y + 0.009) / 0.031) ** 2;
				v.z += 0.034 * (Math.sqrt(Math.max(0, 1 - r2)) - 1);
			}
			return 1 - 0.18 * crease - 0.22 * Math.max(0, -y) ** 3;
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
			// Blend the cuff into the white sole, and keep the inner face of
			// the white ear insert from growing through the fabric backing.
			let scale = 1;
			if (name === "foot")
				scale = 1 - THREE.MathUtils.smoothstep(p.z, 0.012, 0.022);
			if (name === "ear" && geo.attributes.normal.getZ(i) > 0)
				scale = THREE.MathUtils.smoothstep(Math.hypot((p.x - Math.sign(centre[0]) * 0.004) / 0.016, (p.y - 0.003) / 0.018), 0.88, 1.32);
			if (name === "muzzle" && p.z > 0)
				scale = THREE.MathUtils.smoothstep(Math.hypot(p.x / 0.017, (p.y - 0.009) / 0.012), 0.95, 1.25);
			if (name === "lining")
				scale = Math.max(0, geo.attributes.normal.getZ(i));
			nap[i] = length * scale;
		}
		geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
		if (length)
			geo.setAttribute("nap", new THREE.BufferAttribute(nap, 1));
		geo.computeVertexNormals();
		const skin = new THREE.Mesh(geo, material);
		skin.name = name;
		skin.position.set(...centre);
		parent.add(skin);
		return skin;
	};
	return {section, arm, honey, ivory, cocoa};
};
