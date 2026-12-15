import * as THREE from "three";

// All paths are in millimetres on the flattened cut pieces, y up. Colour and
// relief come from the same paths: dark needle holes, raised thread and welts.
const lilac = "#aa94a3", vanilla = "#f7d5b3", ivory = "#efe2d9";
const cocoa = "#67362b", gold = "#cc9957", silk = "#f8e4df";

type Pen = CanvasRenderingContext2D;
// eslint-disable-next-line no-unused-vars -- parameters in a type signature
type Pattern = (ctx: Pen, relief: boolean) => void;

const stroke = (ctx: Pen, color: string, width: number, dash: number[] = []) => {
	ctx.lineWidth = width;
	ctx.strokeStyle = color;
	ctx.setLineDash(dash);
	ctx.stroke();
	ctx.setLineDash([]);
};

const fill = (ctx: Pen, color: string) => {
	ctx.fillStyle = color;
	ctx.fill();
};

const seam = (ctx: Pen, relief: boolean) => {
	// A shallow, soft groove: the product shots show barely any colour change.
	stroke(ctx, relief ? "#787878" : "#51303e0e", 5);
	stroke(ctx, relief ? "#606060" : "#481d3226", 1.4);
	stroke(ctx, relief ? "#545454" : "#3711242a", 0.55);
};

const stitches = (ctx: Pen, relief: boolean) => {
	stroke(ctx, relief ? "#6a6a6a" : "#50243024", 1.05, [2.6, 1.5]);
	stroke(ctx, relief ? "#ddd" : silk, 0.67, [2.2, 1.9]);
};

const piping = (ctx: Pen, relief: boolean, color: string) => {
	stroke(ctx, relief ? "#666" : "#65392155", 3.2);
	stroke(ctx, relief ? "#aaa" : color, 2.1);
	stroke(ctx, relief ? "#ccc" : "#fff8dd88", 0.7);
};

const cover: Pattern = (ctx, relief) => {
	const opening = (offset: number) => {
		ctx.beginPath();
		ctx.moveTo(-1, 178 - offset);
		ctx.lineTo(90, 178 - offset);
		ctx.bezierCurveTo(131, 178 - offset, 141, 186 - offset, 185, 212 - offset);
		ctx.bezierCurveTo(234 + offset, 241, 264 + offset, 268, 264 + offset, 327);
		ctx.lineTo(264 + offset, 520);
	};
	opening(0);
	ctx.lineTo(-1, 520);
	fill(ctx, relief ? "#808080" : vanilla);
	opening(0);
	seam(ctx, relief);
	opening(3.8);
	stitches(ctx, relief);
	ctx.beginPath();
	ctx.moveTo(364.5, 0);
	ctx.lineTo(364.5, 518);
	seam(ctx, relief);
	ctx.beginPath();
	ctx.moveTo(360, 0);
	ctx.lineTo(360, 518);
	stitches(ctx, relief);
};

const face: Pattern = (ctx, relief) => {
	ctx.translate(240, -190);
	// Topstitch the curved edge of the head, inside the roll of the crown: a
	// quarter ellipse each side, like the crown's own outline.
	for (const inset of [0, 4]) {
		ctx.save();
		ctx.scale(1 - inset / 224, 1);
		ctx.beginPath();
		ctx.moveTo(-231, 311);
		ctx.bezierCurveTo(-231, 397 - inset, -128, 466 - inset, 0, 466 - inset);
		ctx.bezierCurveTo(128, 466 - inset, 231, 397 - inset, 231, 311);
		if (inset)
			stitches(ctx, relief);
		else
			seam(ctx, relief);
		ctx.restore();
	}
	// The chin and the two lower lobes are tangent to the inner arm panels.
	ctx.beginPath();
	ctx.moveTo(-128, 275);
	ctx.bezierCurveTo(-113, 250, -118, 214, -103, 211);
	ctx.quadraticCurveTo(0, 208, 103, 211);
	ctx.bezierCurveTo(118, 214, 113, 250, 128, 275);
	ctx.lineTo(0, 400);
	ctx.closePath();
	fill(ctx, relief ? "#909090" : ivory);
	seam(ctx, relief);
	stitches(ctx, relief);
	// Orange band: its top edge is a circular arc (centre y 200, r 256); its lower
	// edge, the chin arc, sags 63 mm between the arms as in the product photos.
	ctx.beginPath();
	ctx.moveTo(-213, 342);
	ctx.bezierCurveTo(-166, 338, -141, 307, -128, 275);
	ctx.bezierCurveTo(-32, 359, 32, 359, 128, 275);
	ctx.bezierCurveTo(141, 307, 166, 338, 213, 342);
	ctx.bezierCurveTo(165.5, 413, 85.6, 456, 0, 456);
	ctx.bezierCurveTo(-85.6, 456, -165.5, 413, -213, 342);
	ctx.closePath();
	fill(ctx, relief ? "#909090" : vanilla);
	piping(ctx, relief, "#d5ae74");
	embroidery(ctx, relief);
};

const embroidery: Pattern = (ctx, relief) => {
	const bar = (x: number, y: number, dx: number, dy: number, bow: number, width: number) => {
		ctx.beginPath();
		ctx.moveTo(x - dx, y - dy);
		ctx.quadraticCurveTo(x, y + bow, x + dx, y + dy);
		stroke(ctx, relief ? "#555" : "#39131490", width + 0.9);
		stroke(ctx, relief ? "#ccc" : cocoa, width);
		stroke(ctx, relief ? "#ddd" : "#994f341f", width - 2);
	};
	bar(0, 427, 0, 13, 0, 7);
	bar(0, 443, 31, 0, -2.5, 6.5);
	bar(0, 428, 15, 0, 0, 6.5);
	bar(0, 411, 28, 0, 5, 6.5);
	for (const s of [-1, 1]) {
		bar(s * 103, 405, 14, -s * 3, 0, 9);
		bar(s * 135, 379, 14, -s * 3.8, 0, 9);
		bar(s * 159, 355, 13, -s * 4, 0, 9);
	}

	// Two rounded cheeks joined by a pinched waist, with a ring of knots.
	ctx.beginPath();
	ctx.moveTo(0, 390);
	for (const s of [1, -1]) {
		const y = (d: number) => 376 + s * d;
		ctx.bezierCurveTo(s * 13, y(14), s * 20, y(22), s * 39, y(22));
		ctx.bezierCurveTo(s * 73, y(22), s * 73, y(-22), s * 39, y(-22));
		ctx.bezierCurveTo(s * 20, y(-22), s * 13, y(-14), 0, y(-14));
	}
	ctx.closePath();
	fill(ctx, relief ? "#b0b0b0" : "#e6d8da");
	piping(ctx, relief, silk);
	for (const s of [-1, 1]) {
		for (let i = 0; i < 13; i++) {
			const a = i * Math.PI / 5, r = i < 10 ? 15 : 6;
			ctx.beginPath();
			ctx.arc(s * (36 + r * 1.22 * Math.cos(a)), 376 + r * Math.sin(a + (i < 10 ? 0 : i * 1.5)), 1.85, 0, 2 * Math.PI);
			fill(ctx, relief ? "#dedede" : "#542929");
		}
	}
	// Rounded, single-thread lettering, independent of the browser's fonts.
	ctx.beginPath();
	ctx.moveTo(-31, 231);
	ctx.lineTo(-31, 236);
	ctx.bezierCurveTo(-31, 241, -24, 241, -24, 236);
	ctx.lineTo(-24, 231);
	ctx.moveTo(-24, 236);
	ctx.bezierCurveTo(-24, 241, -17, 241, -17, 236);
	ctx.lineTo(-17, 231);
	ctx.moveTo(-13, 242);
	ctx.lineTo(-13, 231);
	for (const x of [-5, 6, 27]) {
		ctx.moveTo(x + 4, 235);
		ctx.arc(x, 235, 4, 0, 2 * Math.PI);
	}
	ctx.moveTo(14, 231);
	ctx.lineTo(14, 236);
	ctx.bezierCurveTo(14, 241, 21, 241, 21, 236);
	ctx.lineTo(21, 231);
	ctx.moveTo(31, 239);
	ctx.lineTo(31, 229);
	ctx.bezierCurveTo(31, 225, 25, 225, 24, 228);
	stroke(ctx, relief ? "#ddd" : gold, 1.9);
};

// A small repeating height sample, blended into the patterns before mipmapping.
// The two scales keep the fine leather pores visible under grazing light without
// a screen-space noise shader or a large, separate normal map.
const makeGrain = () => {
	const tile = document.createElement("canvas");
	tile.width = tile.height = 256;
	const ctx = tile.getContext("2d")!;
	const image = ctx.createImageData(256, 256);
	let seed = 417;
	for (let i = 0; i < image.data.length; i += 4) {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		const shade = seed >>> 24;
		image.data.set([shade, shade, shade, 255], i);
	}
	ctx.putImageData(image, 0, 0);
	return tile;
};

// Smooth sealed leather over a fine grain, including the orange and white inserts.
const leather = {roughness: 0.37, clearcoat: 0.36, clearcoatRoughness: 0.27, envMapIntensity: 0.44};

let grain: HTMLCanvasElement;
const fabric = (w: number, h: number, pattern: Pattern, size = 1024) => {
	grain = grain || makeGrain();
	const paint = (relief: boolean) => {
		const canvas = document.createElement("canvas");
		canvas.width = size;
		canvas.height = size;
		const ctx = canvas.getContext("2d")!;
		ctx.setTransform(size / w, 0, 0, -size / h, 0, size);
		ctx.lineJoin = ctx.lineCap = "round";
		ctx.fillStyle = relief ? "#808080" : lilac;
		ctx.fillRect(0, 0, w, h);
		ctx.save();
		pattern(ctx, relief);
		ctx.restore();
		ctx.globalCompositeOperation = "overlay";
		ctx.fillStyle = ctx.createPattern(grain, "repeat")!;
		for (const scale of [0.42, 1.6]) {
			ctx.save();
			ctx.globalAlpha = scale < 1 ? (relief ? 0.065 : 0.055) : 0.021;
			ctx.scale(scale, scale);
			ctx.fillRect(0, 0, w / scale, h / scale);
			ctx.restore();
		}
		const tex = new THREE.CanvasTexture(canvas);
		if (!relief)
			tex.encoding = THREE.sRGBEncoding;
		tex.anisotropy = 4;
		return tex;
	};
	return new THREE.MeshPhysicalMaterial({
		map: paint(false), bumpMap: paint(true), bumpScale: 0.0011, vertexColors: true,
		...leather,
	});
};

// Reuse the embroidery paths as a finish mask: red controls clearcoat and
// green controls roughness. Thread should stay dark as a highlight passes by.
const faceLeather = () => {
	const material = fabric(480, 300, face, 2048);
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 1024;
	const ctx = canvas.getContext("2d")!;
	ctx.setTransform(canvas.width / 480, 0, 0, -canvas.height / 300, 0, canvas.height);
	ctx.lineJoin = ctx.lineCap = "round";
	ctx.translate(240, -190);
	embroidery(ctx, false);
	ctx.resetTransform();
	ctx.globalCompositeOperation = "source-in";
	ctx.fillStyle = "#00d000";
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	ctx.globalCompositeOperation = "destination-over";
	ctx.fillStyle = `rgb(255, ${Math.round(255 * leather.roughness)}, 0)`;
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	material.roughness = 1;
	material.clearcoatMap = material.roughnessMap = new THREE.CanvasTexture(canvas);
	return material;
};

export const upholstery = (armEdge: [number, number, number][]) => ({
	seat: fabric(365, 518, cover, 2048),
	face: faceLeather(),
	side: fabric(500, 360, (ctx, relief) => {
		for (const offset of [0, 4]) {
			ctx.beginPath();
			for (const [, y, z] of armEdge)
				ctx.lineTo(250 - z + offset, y - offset);
			if (offset)
				stitches(ctx, relief);
			else
				seam(ctx, relief);
		}
	}),
	back: fabric(330, 570, () => undefined),
	ear: fabric(136, 120, (ctx, relief) => {
		ctx.beginPath();
		ctx.ellipse(68, 61, 41, 38, 0, 0, 2 * Math.PI);
		fill(ctx, relief ? "#909090" : "#eb9d9e");
		piping(ctx, relief, "#cc7b7c");
		ctx.beginPath();
		ctx.ellipse(68, 60, 60, 53, 0, 0, 2 * Math.PI);
		stitches(ctx, relief);
	}, 512),
	foot: new THREE.MeshPhysicalMaterial({color: 0xf4ece5, ...leather}),
});
