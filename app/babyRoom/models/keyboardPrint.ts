import * as THREE from "three";
import {functionsBottom, functionsTop, lessonPads, soundPads} from "../keyboardSound";

// Only the paper score and the two printed illustrations were rectified from
// the supplied product image. The switches, buttons and grilles are meshes.
const ink = new URL("../../assets/baby-room/keyboard-ink.webp", import.meta.url).href;
const score = new URL("../../assets/baby-room/keyboard-score.webp", import.meta.url).href;

export const scoreMap = (refresh: () => void) => {
	const texture = new THREE.TextureLoader().load(score, refresh);
	texture.encoding = THREE.sRGBEncoding;
	texture.anisotropy = 8;
	return texture;
};

export const panelPrint = (refresh: () => void) => {
	const canvas = document.createElement("canvas");
	canvas.width = 2048;
	canvas.height = 512;
	const ctx = canvas.getContext("2d")!;
	// Canvas coordinates are tabletop millimetres in (x,z).
	ctx.setTransform(5.12, 0, 0, 5.12, 1024, 5.12 * 82);
	ctx.beginPath();
	ctx.moveTo(-109, -76);
	ctx.lineTo(109, -76);
	ctx.bezierCurveTo(150, -77, 174, -60, 184, -31);
	ctx.lineTo(165, -12);
	ctx.bezierCurveTo(153, -13, 141, -9, 132, -1);
	ctx.lineTo(-132, -1);
	ctx.bezierCurveTo(-141, -9, -153, -13, -165, -12);
	ctx.lineTo(-184, -31);
	ctx.bezierCurveTo(-174, -60, -150, -77, -109, -76);
	ctx.closePath();
	ctx.fillStyle = "#f9f9f9";
	ctx.fill();
	ctx.fillStyle = "#1a1821";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	const text = (s: string, x: number, z: number, size = 3.4) => {
		ctx.font = `bold ${size}px sans-serif`;
		ctx.fillText(s, x, z);
	};
	for (let i = 0; i < soundPads.length; i++) {
		text(lessonPads[i], (i - 3) * 29, -71.2);
		text(soundPads[i], (i - 3) * 29, -37);
	}
	for (let i = 0; i < 3; i++) {
		const x = 36 + 23 * i;
		text(`打击鼓${3 - i}`, -x, -31.3, 3.1);
		text(`打击鼓${6 - i}`, -x, -4.5, 3.1);
		text(functionsTop[i], x, -31.3, 3.1);
		text(functionsBottom[i], x, -4.5, 3.1);
	}
	text("学习模式", 0, -32, 3.1);
	text("演示", 0, -3.9, 3.1);
	for (const side of [-1, 1])
		["音", "量", side === 1 ? "+" : "−"].forEach((s, i) => text(s, side * 16, -21.5 + i * 3.6));
	ctx.fillStyle = "white";
	for (let i = 0; i < 14; i++) {
		const x = (i - 6.5) * 16.5;
		text("45671234567123"[i], x, 6.1, 5.5);
		if (i < 4 || i > 10) {
			ctx.beginPath();
			ctx.arc(x, i < 4 ? 10 : 2.2, 0.5, 0, Math.PI * 2);
			ctx.fill();
		}
	}
	const texture = new THREE.CanvasTexture(canvas);
	texture.encoding = THREE.sRGBEncoding;
	texture.anisotropy = 8;
	new THREE.ImageLoader().load(ink, image => {
		ctx.globalCompositeOperation = "source-atop";
		ctx.drawImage(image, 0, 0, 400, 310, -187, -76, 90, 76);
		ctx.drawImage(image, 400, 0, 400, 310, 97, -76, 90, 76);
		texture.needsUpdate = true;
		refresh();
	});
	return texture;
};

export const basePrint = () => {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = 128;
	const ctx = canvas.getContext("2d")!;
	ctx.fillStyle = "#818181";
	ctx.fillRect(0, 0, 128, 128);
	ctx.fillStyle = "#adadad";
	ctx.fillRect(0, 0, 64, 64);
	ctx.fillRect(64, 64, 64, 64);
	for (let i = 0; i < 128; i += 4) {
		ctx.fillStyle = "#909090";
		ctx.fillRect(i, 0, 1, 128);
		ctx.fillRect(0, i, 128, 1);
	}
	const map = new THREE.CanvasTexture(canvas);
	map.wrapS = map.wrapT = THREE.RepeatWrapping;
	map.repeat.set(33, 13.5);
	map.rotation = Math.PI / 4;
	map.anisotropy = 4;
	return map;
};
