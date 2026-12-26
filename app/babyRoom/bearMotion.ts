import * as THREE from "three";


// The toy faces +Z: its anatomical left is on the viewer's right.
export const BEAR = "peekaboo-bear";
export const joints = [
	{name: "head", x: 0, y: 0.178, z: -0.009},
	{name: "right-arm", x: -0.069, y: 0.162, z: 0.006},
	{name: "left-arm", x: 0.069, y: 0.162, z: 0.006},
	{name: "right-leg", x: -0.047, y: 0.046, z: 0.013},
	{name: "left-leg", x: 0.047, y: 0.046, z: 0.013},
];
export const hand = (sign: number) => new THREE.Vector3(sign * 0.016, 0, 0.132);
// Local contact spheres, shared by the joint bodies and room shading.
export const pads = joints.map((joint, i) => {
	if (i === 0)
		return {x: 0, y: 0.062, z: 0, radius: 0.072};
	const arm = i <= 2;
	return {x: arm ? Math.sign(joint.x) * 0.017 : 0, y: 0, z: 0.12, radius: arm ? 0.032 : 0.041};
});

// Source timestamps. The cleaned clip starts just before “Hello baby”.
const voiceStart = 4.31;
export const voiceDuration = 46.788 - voiceStart;
const cycles = [[7.69, 8.09, 12.14, 12.4], [15.68, 16.09, 20.75, 20.99],
	[22.85, 23.25, 28.46, 28.71], [31.55, 31.96, 37.43, 37.69]];
const smooth = THREE.MathUtils.smoothstep;
export const liftAt = (seconds: number) => {
	const t = seconds + voiceStart;
	for (const [start, high, drop, end] of cycles) {
		if (t >= start && t < end)
			return smooth(t, start, high) * (1 - smooth(t, drop, end));
	}
	return 0;
};

// 50 ms RMS samples of the supplied voice track, quantized to 0–9. Interpolate
// for the jaw rather than starting a second clock that can drift from audio.
const envelope =
	"778995787875760000058225045500007709910099996000000996258800018999700"
	+ "0000000000000000000000000000000000000000000000053020436099810899996136304686799976322103500299898000"
	+ "0003960463433058676766100600616766966000000000000000000000000000000000000000000000000000000000000000"
	+ "0000006100899993000500404646967000000000000000000000000000039600037534000434479800000000000000000000"
	+ "0000000000000000000000000000000000000000000000000024442000001698630340264668988864312000000000000000"
	+ "0000000000000040710540554980005415300225579604996406786000000000000000000000000000000000000000000000"
	+ "0000000000000000000000000699888400555677767667765445566777776500000000000000000000000000000000320097"
	+ "2655577500000026994002445636699900065789900000000000000000000000000000000000000000000000000000000000"
	+ "000000000000000003500689995353068998720000000027400000454100009889980000000000000";
export const mouthAt = (seconds: number) => {
	const t = seconds * 20, i = Math.floor(t);
	const a = Number(envelope[i]) || 0, b = Number(envelope[i + 1]) || 0;
	return (a + (b - a) * (t - i)) / 9;
};

export class BearPose {
	readonly rotations = joints.map(() => new THREE.Quaternion());
	private readonly angles = new THREE.Euler();
	mouth = 0;
	lift = 0;

	constructor () {
		this.set(0, false);
	}

	set (time: number, playing: boolean, covered = false): void {
		this.lift = covered ? 1 : playing ? liftAt(time) : 0;
		this.mouth = playing ? mouthAt(time) : 0;
		const talk = playing ? (0.24 + 0.76 * this.mouth) * (1 - this.lift) : 0;
		this.rotations[0].setFromEuler(this.angles.set(-0.03 - 0.115 * this.lift + talk * 0.055 * Math.sin(time * 6.4),
			talk * 0.084 * Math.sin(time * 2.2), 0.024 + talk * 0.072 * Math.sin(time * 2.85)));
		for (const s of [-1, 1]) {
			const sweep = 0.436 - 1.49 * this.lift + talk * 0.045 * Math.sin(time * 6.4 + s * 0.2);
			this.rotations[s < 0 ? 1 : 2].setFromEuler(this.angles.set(sweep, 0.035 * s, -0.01 * s));
			this.rotations[s < 0 ? 3 : 4].setFromEuler(this.angles.set(0.042, 0.126 * s, 0));
		}
	}
}
