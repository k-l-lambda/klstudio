import * as THREE from "three";


type Pen = CanvasRenderingContext2D;

const canvas = (width: number, height: number): Pen => {
	const el = document.createElement("canvas");
	el.width = width;
	el.height = height;
	return el.getContext("2d", {willReadFrequently: true})!;
};

const tile = (ctx: Pen) => {
	const tex = new THREE.CanvasTexture(ctx.canvas);
	tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
	tex.anisotropy = 4;
	return tex;
};

// A loop of yarn is a darker valley, a raised curl and a fine bright edge.
// Stamp across tile boundaries as well, so the fleece has no straight seams.
export const fleeceTile = () => {
	const n = 512, ctx = canvas(n, n);
	let seed = 67;
	const rand = () => {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		return seed / 4294967296;
	};
	ctx.fillStyle = "#505050";
	ctx.fillRect(0, 0, n, n);
	ctx.lineCap = "round";
	for (let i = 0; i < 3400; i++) {
		const x = rand() * n, y = rand() * n, angle = rand() * 6.28, r = 3 + rand() * 7;
		const w = 0.45 + 0.55 * rand(), end = rand() * 3 + 2.9;
		for (const dx of [0, x < n / 2 ? n : -n]) {
			for (const dy of [0, y < n / 2 ? n : -n]) {
				if (Math.abs(x + dx - 256) > 276 || Math.abs(y + dy - 256) > 276)
					continue;
				ctx.beginPath();
				ctx.ellipse(x + dx, y + dy, r, r * w, angle, 0, end);
				ctx.strokeStyle = "#28282898";
				ctx.lineWidth = r * 1.5;
				ctx.stroke();
				ctx.strokeStyle = "#acacace6";
				ctx.lineWidth = r * 1.1;
				ctx.stroke();
				ctx.strokeStyle = "#fefefeb0";
				ctx.lineWidth = r * 0.62;
				ctx.stroke();
			}
		}
	}
	const pixels = ctx.getImageData(0, 0, n, n);
	for (let i = 0; i < pixels.data.length; i += 4) {
		const value = 33 + pixels.data[i] * 0.94 + (rand() - 0.5) * 104;
		pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
	}
	ctx.putImageData(pixels, 0, 0);
	return tile(ctx);
};

// The sole is fluted at the toe and heel only. U runs once around the edge.
export const rubberTile = () => {
	const ctx = canvas(2048, 16);
	ctx.fillStyle = "white";
	ctx.fillRect(0, 0, 2048, 16);
	for (let x = 0; x < 2048; x += 8) {
		if (Math.abs((x % 1024) - 512) < 212)
			continue;
		ctx.fillStyle = "#b1b1b1";
		ctx.fillRect(x, 1, 2, 14);
		ctx.fillStyle = "#dddddd";
		ctx.fillRect(x + 2, 1, 2, 14);
	}
	return tile(ctx);
};

// Embroidery on the outside panel. Draw in actual panel millimetres, with the
// toe on the left. The pupils look towards the front of each shoe.
export const facePrint = () => {
	const ctx = canvas(1024, 512);
	ctx.setTransform(8, 0, 0, -8, 640, 512);
	ctx.strokeStyle = "#33211c";
	ctx.lineCap = ctx.lineJoin = "round";
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	ctx.moveTo(-60, 16);
	ctx.bezierCurveTo(-61, 27, -57, 34, -44, 34);
	ctx.bezierCurveTo(-34, 46, -18, 57, 1, 50);
	ctx.stroke();
	for (const x of [-55, -49]) {
		ctx.beginPath();
		ctx.ellipse(x, 26, 1.1, 2.1, 0, 0, Math.PI * 2);
		ctx.fillStyle = "#33221f";
		ctx.fill();
	}
	for (const x of [-29, -14]) {
		ctx.beginPath();
		ctx.ellipse(x, 33, 7.4, 10.5, 0, 0, Math.PI * 2);
		ctx.strokeStyle = "#9a8871";
		ctx.lineWidth = 1.65;
		ctx.stroke();
		ctx.fillStyle = "#fff6e6";
		ctx.fill();
		ctx.beginPath();
		ctx.ellipse(x - 2.6, 33, 3.8, 6.8, -0.04, 0, Math.PI * 2);
		ctx.fillStyle = "#30201e";
		ctx.fill();
		ctx.setLineDash([0.9, 0.4]);
		ctx.beginPath();
		ctx.ellipse(x, 33, 7.3, 10.5, 0, 0, Math.PI * 2);
		ctx.strokeStyle = "#efe2c9";
		ctx.lineWidth = 0.6;
		ctx.stroke();
		ctx.setLineDash([]);
	}
	return ctx.canvas;
};

export const badgePrint = () => {
	const ctx = canvas(512, 256);
	ctx.translate(256, 110);
	ctx.fillStyle = "#699fc1";
	ctx.strokeStyle = "#b2d9ee";
	ctx.lineWidth = 8;
	ctx.beginPath();
	ctx.ellipse(0, 0, 229, 98, 0, 0.6 * Math.PI, 2.46 * Math.PI);
	ctx.lineTo(-61, 134);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillStyle = "#f6f9f5";
	ctx.font = "bold 125px sans-serif";
	ctx.fillText("MARIO", 0, 9, 394);
	return ctx.canvas;
};
