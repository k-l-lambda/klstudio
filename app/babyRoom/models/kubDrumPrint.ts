import * as THREE from "three";


// The art is printed on the bowed drum skin. Coordinates are millimetres in
// the plane of the rim, with the centre of the ivory disc at (0, 0).
const blue = "#004880", red = "#bf1521", frame = "#67bdd0";

const texture = (canvas: HTMLCanvasElement) => {
	const map = new THREE.CanvasTexture(canvas);
	map.encoding = THREE.sRGBEncoding;
	map.anisotropy = 4;
	return map;
};

export const drumPrint = (radius: number): THREE.CanvasTexture => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 1024;
	const ctx = canvas.getContext("2d")!;
	const scale = canvas.width / (2 * radius);
	ctx.setTransform(scale, 0, 0, -scale, 512, 512);
	ctx.lineJoin = ctx.lineCap = "round";
	ctx.fillStyle = "#ffdeb1";
	ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);
	const stroke = (color: string, width: number) => {
		ctx.strokeStyle = color;
		ctx.lineWidth = width;
		ctx.stroke();
	};
	const dot = (x: number, y: number, rx: number, ry: number, color: string) => {
		ctx.beginPath();
		ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
		ctx.fillStyle = color;
		ctx.fill();
	};
	for (const sign of [-1, 1]) {
		dot(26 * sign, 14, 11, 14, "#fffefa");
		dot(24 * sign, 13.5, 7, 8.5, blue);
	}
	ctx.beginPath();
	ctx.moveTo(-20, 32);
	ctx.quadraticCurveTo(-18, 37, -15, 32);
	ctx.moveTo(11, 36);
	ctx.bezierCurveTo(18, 42, 24, 42, 20, 36);
	stroke(blue, 1.35);

	// Both lenses have the same diagonal print, not a mirrored pair.
	ctx.beginPath();
	ctx.moveTo(-12, -3);
	ctx.bezierCurveTo(-10, 12, 10, 12, 12, -3);
	stroke(frame, 2.6);
	for (const x of [-32, 32]) {
		ctx.save();
		ctx.translate(x, -1);
		ctx.fillStyle = "#cb1415";
		ctx.fillRect(-19, -12, 38, 24);
		ctx.beginPath();
		ctx.moveTo(-12, -12);
		ctx.quadraticCurveTo(-6, 0, 5, 12);
		ctx.lineTo(12, 12);
		ctx.quadraticCurveTo(2, 0, -4.5, -12);
		ctx.fillStyle = blue;
		ctx.fill();
		ctx.beginPath();
		ctx.moveTo(-2, -12);
		ctx.quadraticCurveTo(3, 0, 16, 12);
		ctx.lineTo(19, 12);
		ctx.lineTo(19, -12);
		ctx.fillStyle = "#ffac00";
		ctx.fill();
		ctx.beginPath();
		ctx.moveTo(-2, -12);
		ctx.quadraticCurveTo(3, 0, 16, 12);
		stroke("#fff8de", 1.25);
		ctx.beginPath();
		ctx.rect(-19, -12, 38, 24);
		stroke(frame, 2.25);
		ctx.restore();
	}
	ctx.beginPath();
	ctx.moveTo(-26, -21);
	ctx.quadraticCurveTo(-3, -43, 21, -21);
	ctx.moveTo(18, -18);
	ctx.quadraticCurveTo(20, -22, 26, -24);
	stroke(blue, 2.05);

	ctx.beginPath();
	for (let i = 0; i < 10; i++) {
		const a = (0.5 + i / 5) * Math.PI, r = i % 2 ? 3.6 : 8;
		ctx.lineTo(-53 + r * Math.cos(a), -17 + r * Math.sin(a));
	}
	ctx.fillStyle = red;
	ctx.fill();
	dot(-53, -17, 2, 2, blue);
	ctx.beginPath();
	ctx.moveTo(53, -22);
	ctx.lineTo(53, -12);
	ctx.lineTo(59, -16);
	ctx.lineTo(58, -19);
	ctx.lineTo(53, -16);
	stroke(blue, 1.8);
	dot(51.5, -22, 2.5, 1.7, blue);
	ctx.beginPath();
	ctx.moveTo(43, -33);
	ctx.lineTo(41, -23);
	ctx.lineTo(47, -21);
	ctx.lineTo(49, -30);
	ctx.moveTo(41.5, -26);
	ctx.lineTo(47.5, -24);
	stroke(red, 1.4);
	dot(41.8, -33, 2, 1.7, red);
	dot(48, -30, 1.8, 1.5, red);
	return texture(canvas);
};

// Small white legends on the moulded switches, in a local tangent frame.
export const buttonPrint = (index: number, color: string): THREE.CanvasTexture => {
	const canvas = document.createElement("canvas");
	canvas.width = 128;
	canvas.height = 64;
	const ctx = canvas.getContext("2d")!;
	ctx.fillStyle = color;
	ctx.fillRect(0, 0, 128, 64);
	ctx.strokeStyle = ctx.fillStyle = "white";
	ctx.lineWidth = 4;
	ctx.lineCap = "round";
	if (index === 0) {
		ctx.beginPath();
		ctx.arc(64, 33, 17, -1, 4.15);
		ctx.moveTo(64, 12);
		ctx.lineTo(64, 31);
		ctx.stroke();
	}
	else if (index === 1) {
		ctx.fillRect(36, 26, 10, 14);
		ctx.beginPath();
		ctx.moveTo(45, 26);
		ctx.lineTo(60, 15);
		ctx.lineTo(60, 51);
		ctx.lineTo(45, 40);
		ctx.fill();
		for (const r of [13, 22]) {
			ctx.beginPath();
			ctx.arc(61, 33, r, -0.8, 0.8);
			ctx.stroke();
		}
	}
	else {
		ctx.beginPath();
		ctx.moveTo(53, 44);
		ctx.lineTo(53, 19);
		ctx.lineTo(81, 13);
		ctx.lineTo(81, 38);
		ctx.stroke();
		for (const x of [46, 74]) {
			ctx.beginPath();
			ctx.ellipse(x, x === 46 ? 44 : 38, 9, 7, -0.3, 0, 2 * Math.PI);
			ctx.fill();
		}
	}
	return texture(canvas);
};
