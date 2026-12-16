// Cameras in the studio frame (metres, vertical FOV and roll in degrees).
// Numbering follows the six reference files in filename order. Views 2–5
// share a fit to both rim ellipses, printed landmarks, feet and guitar. The
// stand image is a reframing of 2; the partly hidden rear view is approximate.
interface DrumView {
	label: string;
	aspect: number;
	position: [number, number, number];
	target: [number, number, number];
	fov: number;
	roll: number;
}

export const KUB_DRUM_VIEWS: DrumView[] = [
	{
		label: "展台", aspect: 1, position: [0.42873, 0.358311, 0.916337],
		target: [-0.013983, 0.054527, 0.020291], fov: 25.3198, roll: -2.1719,
	},
	{
		label: "正斜", aspect: 1, position: [0.435244, 0.391715, 0.901794],
		target: [-0.007469, 0.08793, 0.005748], fov: 19.8089, roll: -2.1719,
	},
	{
		label: "俯拍", aspect: 450 / 600, position: [0.119547, 0.412335, 0.108691],
		target: [-0.010612, 0.092451, 0.021534], fov: 74.0652, roll: 1.7559,
	},
	{
		label: "侧前", aspect: 500 / 667, position: [0.421925, 0.463156, 0.456786],
		target: [-0.020134, 0.098206, 0.016737], fov: 31.0853, roll: -5.8711,
	},
	{
		label: "右侧", aspect: 433 / 514, position: [0.495989, 0.572201, 0.199],
		target: [0.013273, 0.077472, 0.00933], fov: 23.8097, roll: -7.4852,
	},
	{
		label: "后侧", aspect: 442 / 486, position: [-0.54833, 0.634514, -0.586562],
		target: [-0.014659, 0.086367, 0.00614], fov: 14, roll: 2,
	},
];
