interface MatView {
	label: string;
	position: [number, number, number];
	target: [number, number, number];
	aspect: number;
	fov: number;
	roll: number;
	fold: number;
}

export const MAT_VIEWS: MatView[] = [
	{label: "折起", position: [1.13974, 1.35617, 1.80803], target: [0.02399, -0.11642, 0], aspect: 1, fov: 42.166, roll: -4.332, fold: 57.045},
	{label: "展开", position: [-1.48013, 1.67961, 1.34646], target: [-0.07983, -0.19625, 0], aspect: 1, fov: 51.101, roll: 0.057, fold: 0},
];
