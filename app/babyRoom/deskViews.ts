import type {DeskSetting} from "./deskDimensions";

interface DeskView extends DeskSetting {
	label: string;
	position: [number, number, number];
	target: [number, number, number];
	aspect: number;
	fov: number;
	roll: number;
}

// Fitted to the top perimeter, foot centres and sleeve collars in the four
// images. The last two compositions leave room for the pictured chairs.
export const DESK_VIEWS: DeskView[] = [
	{label: "短腿", extended: false, notch: 10, aspect: 1, position: [1.34995, 1.14585, 2.77689],
		target: [0.0002, 0.25992, 0], fov: 14.2705, roll: -0.418},
	{label: "加长", extended: true, notch: 10, aspect: 1, position: [1.40497, 1.72217, -1.94295],
		target: [-0.00051, 0.24117, 0], fov: 15.8419, roll: 3.99},
	{label: "侧前", extended: true, notch: 5, aspect: 1, position: [-2.2267, 1.30932, 2.00216],
		target: [0.19713, 0.14178, 0], fov: 21.2123, roll: 0.489},
	{label: "沙发旁", extended: true, notch: 6, aspect: 1, position: [2.86964, 1.33818, 3.88248],
		target: [-0.2639, 0.2883, 0], fov: 14.9623, roll: 1.514},
];
