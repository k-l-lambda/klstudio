interface BedView {
	label: string;
	position: [number, number, number];
	target: [number, number, number];
	aspect: number;
	fov: number;
	roll: number;
}

// Fit post tops, crossbars and wheel centres in the three wide views.
// The detail views isolate the end prints, latch and wheel.
export const BED_VIEWS: BedView[] = [
	{label: "斜前", position: [3.06106, 1.67556, 4.75815], target: [0.00759, 0.46331, 0], aspect: 1, fov: 16.876, roll: 0.169},
	{label: "侧栏", position: [2.23267, 1.46043, 4.81052], target: [-0.01498, 0.4534, 0], aspect: 1, fov: 18.738, roll: 0.158},
	{label: "正面", position: [-0.30616, 1.37362, -2.5322], target: [0.03341, 0.41126, 0], aspect: 857 / 643, fov: 25.331, roll: -1.119},
	{label: "床头", position: [1.74, 0.61, 0], target: [0.6, 0.596, 0], aspect: 0.91, fov: 41, roll: 0},
	{label: "床尾", position: [-1.74, 0.61, 0], target: [-0.6, 0.596, 0], aspect: 0.91, fov: 41, roll: 0},
	{label: "旋转插槽", position: [-0.405, 0.937, 0.474], target: [-0.574, 0.823, 0.335], aspect: 1, fov: 32, roll: 0},
	{label: "脚轮", position: [-0.47, 0.14, 0.61], target: [-0.6, 0.052, 0.33], aspect: 1, fov: 32, roll: 0},
];
