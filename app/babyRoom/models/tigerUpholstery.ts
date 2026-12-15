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
	stroke(ctx, relief ? "#707070" : "#51303e24", 5);
	stroke(ctx, relief ? "#323232" : "#481d3270", 1.4);
	stroke(ctx, relief ? "#151515" : "#37112480", 0.55);
};

const stitches = (ctx: Pen, relief: boolean) => {
	stroke(ctx, relief ? "#555" : "#50243066", 1.05, [2.6, 1.5]);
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
	// Topstitch the curved edge of the head, inside the roll of the crown.
	for (const inset of [0, 4]) {
		ctx.save();
		ctx.scale(1 - inset / 224, 1);
		ctx.beginPath();
		ctx.moveTo(-231, 311);
		ctx.bezierCurveTo(-211, 424 - inset, -151, 475 - inset, 0, 475 - inset);
		ctx.bezierCurveTo(151, 475 - inset, 211, 424 - inset, 231, 311);
		if (inset)
			stitches(ctx, relief);
		else
			seam(ctx, relief);
		ctx.restore();
	}
	// The chin and the two lower lobes are tangent to the inner arm panels.
	ctx.beginPath();
	ctx.moveTo(-130, 295);
	ctx.bezierCurveTo(-110, 267, -118, 214, -103, 211);
	ctx.quadraticCurveTo(0, 208, 103, 211);
	ctx.bezierCurveTo(118, 214, 110, 267, 130, 295);
	ctx.lineTo(0, 368);
	ctx.closePath();
	fill(ctx, relief ? "#909090" : ivory);
	seam(ctx, relief);
	stitches(ctx, relief);
	ctx.beginPath();
	ctx.moveTo(-213, 342);
	ctx.bezierCurveTo(-168, 340, -146, 322, -130, 295);
	ctx.bezierCurveTo(-48, 352, 48, 352, 130, 295);
	ctx.bezierCurveTo(146, 322, 168, 340, 213, 342);
	ctx.bezierCurveTo(177, 423, 103, 456, 0, 456);
	ctx.bezierCurveTo(-103, 456, -177, 423, -213, 342);
	ctx.closePath();
	fill(ctx, relief ? "#909090" : vanilla);
	piping(ctx, relief, "#d5ae74");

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

let grain: HTMLCanvasElement;
const fabric = (w: number, h: number, pattern: Pattern, size = 1024, roughness = 0.52) => {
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
			ctx.globalAlpha = scale < 1 ? (relief ? 0.13 : 0.11) : 0.04;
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
		roughness, clearcoat: 0.14, clearcoatRoughness: 0.38, envMapIntensity: 0.34,
	});
};

export const upholstery = (armEdge: [number, number, number][]) => ({
	seat: fabric(365, 518, cover, 2048),
	face: fabric(480, 300, face, 2048, 0.68),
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
	foot: new THREE.MeshStandardMaterial({color: 0xf4ece5, roughness: 0.65, envMapIntensity: 0.24}),
});
