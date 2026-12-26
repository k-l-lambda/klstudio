interface BearView {
	label: string;
	position: [number, number, number];
	target: [number, number, number];
	aspect: number;
	fov: number;
	roll: number;
	covered?: boolean;
}

export const BEAR_VIEWS: BearView[] = [
	{label: "正面", position: [0.025, 0.255, 0.698], target: [0, 0.139, 0.026], aspect: 0.8, fov: 35, roll: 0},
	{label: "躲起来", position: [0.025, 0.198, 0.681], target: [0, 0.142, 0.03], aspect: 0.8, fov: 35, roll: 0, covered: true},
	{label: "侧面", position: [-0.633, 0.242, 0.114], target: [0, 0.151, 0.044], aspect: 0.9, fov: 34, roll: 0},
	{label: "背面", position: [0.31, 0.302, -0.534], target: [0, 0.156, 0.013], aspect: 0.86, fov: 34, roll: 0},
	{label: "左脚", position: [0.164, 0.061, 0.412], target: [0.061, 0.044, 0.149], aspect: 1, fov: 32, roll: 0},
];
