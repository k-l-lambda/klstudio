// Review views in metres. Both shoes keep the same placement in the room
// and studio. The references pose the shoes separately in the last two shots.
interface SlipperView {
	label: string;
	aspect: number;
	position: [number, number, number];
	target: [number, number, number];
	fov: number;
	roll: number;
}

export const COCK_SLIPPER_VIEWS: SlipperView[] = [
	{
		label: "俯拍", aspect: 608 / 1080, position: [0.009, 0.423, -0.057],
		target: [0.01, 0.03, 0.016], fov: 48, roll: 4,
	},
	{
		label: "鞋口", aspect: 1080 / 810, position: [-0.156, 0.283, -0.244],
		target: [0, 0.032, -0.002], fov: 38.5, roll: -6,
	},
	{
		label: "侧前", aspect: 1, position: [0.316, 0.152, 0.161],
		target: [0, 0.032, 0], fov: 40, roll: 0,
	},
	{
		label: "刺绣", aspect: 1.45, position: [0.352, 0.115, 0.081],
		target: [0.044, 0.033, 0.001], fov: 23.5, roll: 0,
	},
];
