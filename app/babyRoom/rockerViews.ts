// Four original poses, followed by the folded bar, rear shell and rail details.
// The rear photo uses a different mount; only the backrest guides that view.
import {BACK} from "./chairDimensions";
export const ROCKER_VIEWS = [
	{
		label: "正斜", aspect: 750 / 780, position: [1.177473, 1.099712, 1.969395],
		target: [-0.105873, 0.340754, 0.122575], fov: 29.18276, roll: -1.07102, swing: 0, recline: BACK.neutral,
	},
	{
		label: "低角度", aspect: 1, position: [1.439271, 0.933241, 2.2702],
		target: [0.002495, 0.514431, -0.011562], fov: 28.06341, roll: 0.25817, swing: 2.4, recline: 128,
	},
	{
		label: "侧前", aspect: 1, position: [1.627032, 1.370718, 2.868513],
		target: [-0.020563, 0.352383, 0.050919], fov: 19.12942, roll: 0.22366, swing: 2.1, recline: 131, attached: false,
	},
	{
		label: "实拍", aspect: 0.75, position: [-0.654748, 0.951269, 0.678576],
		target: [-0.060844, 0.443456, -0.038668], fov: 64.87262, roll: 17.74299, swing: 6, recline: 116, folded: true,
	},
	{
		label: "前侧", aspect: 844 / 1214, position: [-0.510368, 1.306085, 1.076497],
		target: [-0.013777, 0.417669, 0.029382], fov: 44.74204, roll: -2.58915, swing: 4.6, recline: 126, folded: true,
	},
	{
		label: "背壳", aspect: 1623 / 2007, position: [-0.771, 0.468, -0.821],
		target: [-0.05, 0.516, -0.176], fov: 30.5, roll: 1, swing: 0, recline: 120,
	},
	{
		label: "底架", aspect: 2226 / 1386, position: [-1.276479, 0.657138, -0.698726],
		target: [-0.133958, 0.059817, -0.159451], fov: 19.76003, roll: 10.65195, swing: 0, recline: BACK.neutral,
	},
];
