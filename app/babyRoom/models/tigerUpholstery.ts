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

// The seat cover, drawn in its chord-length pattern coordinates (mm; see
// seatPattern in tigerSofa.ts). `side` is the orange panel's side seam: up the
// arm's front/inner corner and back along the inner crest (coverSeam). The
// orange wraps over the front edge down to `bottom` (~40 % of the apron); the
// side seam starts there, leaning like the arm's corner, after a rounded turn.
// `edge` is the cover's outer edge, sewn to the side panel.
export interface SeatCover {
	width: number;
	height: number;
	bottom: number;
	side: [number, number][];
	edge: [number, number][];
}
const TURN = 37;
const cover = ({side, edge, bottom}: SeatCover): Pattern => (ctx, relief) => {
	// shift each point by `offset` to the purple side (right of the direction of travel)
	const shifted = (pts: [number, number][], offset: number): [number, number][] => pts.map((p, i) => {
		const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
		const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
		return [p[0] + offset * dy / l, p[1] - offset * dx / l];
	});
	const smooth = (pts: [number, number][]) => {
		for (let i = 1; i < pts.length - 1; i++)
			ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
		const last = pts[pts.length - 1];
		ctx.lineTo(last[0], last[1]);
	};
	const opening = (offset: number) => {
		// A shallow bow across the front panel, then a broad turn tangent to
		// the sloping arm seam. Keep the stitching on the same offset curve.
		const pts = shifted(side, offset), y0 = bottom - offset;
		const dx = pts[1][0] - pts[0][0], dy = pts[1][1] - pts[0][1], l = Math.hypot(dx, dy);
		const y1 = y0 + 7, x1 = pts[0][0] + (y1 - pts[0][1]) * dx / dy;
		const turn = TURN + offset, x = x1 - turn, y = y1 - turn * 0.1;
		const rest = pts.filter(p => p[1] > y1 + turn * dy / l);
		ctx.beginPath();
		ctx.moveTo(-1, y0);
		ctx.bezierCurveTo(25, y0, x - 25, y - 2.5, x, y);
		ctx.quadraticCurveTo(x1, y1, x1 + turn * dx / l, y1 + turn * dy / l);
		ctx.lineTo(rest[0][0], rest[0][1]);
		smooth(rest);
		ctx.lineTo(rest[rest.length - 1][0], 2000);
	};
	opening(0);
	ctx.lineTo(-1, 2000);
	fill(ctx, relief ? "#808080" : vanilla);
	opening(0);
	seam(ctx, relief);
	opening(3.8);
	stitches(ctx, relief);
	for (const [inset, draw] of [[0.5, seam], [4.5, stitches]] as const) {
		const pts = shifted(edge, -inset);
		ctx.beginPath();
		ctx.moveTo(pts[0][0], pts[0][1]);
		smooth(pts);
		draw(ctx, relief);
	}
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
		ctx.bezierCurveTo(-231, 412 - inset, -128, 486 - inset, 0, 486 - inset);
		ctx.bezierCurveTo(128, 486 - inset, 231, 412 - inset, 231, 311);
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
	// Round the wings over the arms without changing the chin arc or moving the
	// embroidery. The lower edge flattens out near the tip, parallel to the arm.
	ctx.beginPath();
	ctx.moveTo(-206, 347);
	ctx.bezierCurveTo(-165, 347, -139, 309, -128, 275);
	ctx.bezierCurveTo(-32, 359, 32, 359, 128, 275);
	ctx.bezierCurveTo(139, 309, 165, 347, 206, 347);
	ctx.bezierCurveTo(158, 417, 81, 456, 0, 456);
	ctx.bezierCurveTo(-81, 456, -158, 417, -206, 347);
	ctx.closePath();
	fill(ctx, relief ? "#909090" : vanilla);
	piping(ctx, relief, "#d5ae74");
	embroidery(ctx, relief);
};

// Knots on each nose lobe, mm from the lobe centre (+x outward, +y up). Traced
// from both product photos through their fitted cameras; the four mirrored lobes
// agree to 0.65 mm.
const NOSE_DOTS = [
	[-21.4, -7.3], [-2.9, -2.2], [-12.1, -11.6], [-1.6, -13.9], [8.8, -12.4], [17.2, -6.3], [20.0, 2.1],
	[7.5, 2.1], [14.5, 10.4], [5.4, 13.6], [-4.8, 13.2], [-15.5, 10.9], [-15.1, 1.3],
];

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
		for (const [dx, dy] of NOSE_DOTS) {
			ctx.beginPath();
			ctx.arc(s * (38 + dx), 376 + dy, 2.1, 0, 2 * Math.PI);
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
		canvas.height = h > 1.5 * w ? size * 2 : size;
		const ctx = canvas.getContext("2d")!;
		ctx.setTransform(canvas.width / w, 0, 0, -canvas.height / h, 0, canvas.height);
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

// A 64 mm repeat of woven tape: two rows of stitches and a fine, interlocking
// nylon coil. Only this narrow strip is cream; the bottom returns to leather.
const zipper = () => {
	const material = fabric(64, 9, (ctx, relief) => {
		ctx.fillStyle = relief ? "#808080" : "#f3e8dc";
		ctx.fillRect(0, 0, 64, 9);
		for (const y of [1.3, 7.7]) {
			ctx.beginPath();
			ctx.moveTo(0, y);
			ctx.lineTo(64, y);
			stroke(ctx, relief ? "#666" : "#cfbdae", 0.7);
			stroke(ctx, relief ? "#999" : "#fffaf2", 0.46, [2.5, 1.5]);
		}
		ctx.fillStyle = relief ? "#616161" : "#c4b4a5";
		ctx.fillRect(0, 3.4, 64, 2.2);
		for (let i = 0; i < 64; i++) {
			ctx.fillStyle = relief ? "#aaa" : "#f3eadd";
			ctx.fillRect(i + 0.08, i % 2 ? 3.35 : 3.92, 0.84, 1.73);
		}
	}, 256);
	material.map.wrapS = material.bumpMap.wrapS = THREE.RepeatWrapping;
	material.bumpScale = 0.00028;
	material.roughness = 0.76;
	material.clearcoat = 0;
	return material;
};

export const upholstery = (armEdge: [number, number, number][], seatCover: SeatCover) => ({
	seat: fabric(seatCover.width, seatCover.height, cover(seatCover), 2048),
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
	zipper: zipper(),
});
