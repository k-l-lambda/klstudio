import * as THREE from "three";


// A single ink layer for the two *outer* end boards. The heads and striped
// leaves follow the close-up; the legs and lower bodies use the rectified
// silhouettes from both product shots. Canvas units are millimetres.
export const giraffePrint = () => {
	const canvas = document.createElement("canvas");
	canvas.width = 960;
	canvas.height = 1600;
	const ctx = canvas.getContext("2d")!;
	ctx.scale(3.2, 3.2);
	const blue = "#82a6bd", canopy = "#96b5c9", paper = "#f8f7f5";
	const path = (svg: string, color = blue, edge = 0) => {
		const p = new Path2D(svg);
		ctx.fillStyle = color;
		ctx.fill(p);
		if (edge) {
			ctx.strokeStyle = paper;
			ctx.lineWidth = edge;
			ctx.stroke(p);
		}
	};
	const dot = (x: number, y: number, radius: number, color = blue) => {
		ctx.fillStyle = color;
		ctx.beginPath();
		ctx.arc(x, y, radius, 0, 2 * Math.PI);
		ctx.fill();
	};
	const leaf = (x: number, y: number, angle: number, length: number, light = false) => {
		ctx.save();
		ctx.translate(x, y);
		ctx.rotate(angle);
		ctx.scale(length / 40, length / 40);
		const outline = new Path2D("M0 0 Q17 -19 40 0 Q20 19 0 0Z");
		ctx.fillStyle = light ? paper : canopy;
		ctx.fill(outline);
		ctx.clip(outline);
		ctx.beginPath();
		ctx.moveTo(0, 0);
		ctx.lineTo(40, 0);
		for (let i = 0; i <= 40; i += 5.5) {
			ctx.moveTo(i + 8, -10);
			ctx.lineTo(i, 0);
			ctx.lineTo(i + 8, 10);
		}
		ctx.strokeStyle = light ? canopy : paper;
		ctx.lineWidth = 1.6;
		ctx.stroke();
		ctx.restore();
	};
	path("M6 72 C7 31 43 10 83 10 C142 10 216 30 218 69 C220 110 156 137 80 140 C26 142 5 119 6 72Z", canopy);
	path("M64 475 L68 183 L52 169 L53 167 L69 178 L73 122 L52 111 L52 108 L73 118 L77 96 L66 82 L68 81 L77 91 L82 64 L84 64 L79 107 L94 95 L95 97 L79 112 L72 181 L70 475Z", "#8aaabc", 0.85);
	leaf(84, 49, -1.06, 25, true);
	leaf(94, 53, 0.02, 36, true);
	leaf(53, 168, -2.4, 34);
	leaf(55, 179, 2.97, 40);
	leaf(46, 186, 2.16, 31);
	// Adult: the pale outline separates the muzzle from the overlapping crown.
	path("M244 87 C244 168 239 265 230 294 Q217 333 126 374 L129 406 L141 396 Q165 399 182 390 L187 469 L194 469 L201 386 Q225 382 234 373 L239 470 L246 470 L250 370 L257 470 L264 470 Q270 427 267 346 L259 74 Z");
	path("M220 51 L220 39 L224 39 L226 51 M232 51 L233 40 L237 40 L238 51Z");
	dot(222, 38, 5.2);
	dot(235, 39, 5);
	path("M115 70 C115 54 166 47 211 47 L243 47 Q255 48 260 63 L258 85 Q223 108 171 103 C140 100 116 91 115 70Z", blue, 1.7);
	path("M243 48 Q261 52 264 76 L259 99 L244 97 L244 85 L224 93 L209 83 L215 53 L220 49 L225 48 L230 49 L233 48 L238 48Z");
	path("M245 46 Q264 49 277 60 C289 72 273 86 261 77 Q250 69 245 46Z", blue, 1.6);
	dot(230, 74, 2.9, paper);
	// Calf looking back at the adult. Both figures stand on one baseline.
	path("M99 177 L105 389 Q106 413 112 427 L112 473 L118 473 L120 431 L126 431 L129 473 L135 473 L137 433 L159 433 L162 472 L168 472 L172 431 L178 471 L184 471 L183 405 Q181 398 142 388 Q121 381 120 359 L112 176Z", "#89abc1", 1.1);
	path("M120 164 L120 147 L124 147 L125 164 M132 162 L132 145 L136 145 L137 162Z");
	dot(122, 147, 4.6);
	dot(134, 145, 4.8);
	path("M104 162 C130 151 203 150 207 162 C210 188 149 195 104 183Z");
	path("M105 159 Q91 160 77 176 Q69 187 82 190 Q98 192 105 159Z", blue, 1.2);
	dot(118, 177, 2.7, paper);
	// Fill behind the ink before mipmapping, to avoid dark outlines from
	// filtering transparent black texels at the oblique product angles.
	ctx.globalCompositeOperation = "destination-over";
	ctx.fillStyle = "#f6f5f2";
	ctx.fillRect(0, 0, 300, 500);
	const texture = new THREE.CanvasTexture(canvas);
	texture.encoding = THREE.sRGBEncoding;
	texture.anisotropy = 8;
	return texture;
};
