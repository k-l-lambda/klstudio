import type {KeyboardSetting} from "./keyboardDimensions";

interface KeyboardView extends KeyboardSetting {
	label: string;
	position: [number, number, number];
	target: [number, number, number];
	aspect: number;
	fov: number;
	roll: number;
}

export const KEYBOARD_VIEWS: KeyboardView[] = [
	{label: "正面", legs: true, stand: true, aspect: 1, position: [0.1531, 0.87943, 0.61432],
		target: [-0.00071, 0.05417, 0], fov: 23.5, roll: -4.104},
	{label: "斜俯", legs: true, stand: true, aspect: 1, position: [-0.36089, 0.44457, 0.40921],
		target: [-0.00058, 0.07093, 0], fov: 34, roll: -4.144},
	{label: "琴键", legs: false, stand: false, aspect: 16 / 9, position: [-0.07, 0.46, 0.205],
		target: [0, 0.03, -0.006], fov: 21.5, roll: 13},
	{label: "底面", legs: true, stand: false, aspect: 4 / 3, position: [0, -0.62, -0.134],
		target: [0, 0.05, 0], fov: 27, roll: 174},
];
