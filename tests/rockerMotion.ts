import {strict as assert} from "assert";
import * as THREE from "three";
import {HangingToy, SeatPendulum} from "../app/babyRoom/rockerMotion";


const dt = 1 / 120;
const swing = new SeatPendulum();
swing.power(true);
const peaks: number[] = [];
for (let second = 0; second < 18; second++) {
	let peak = 0;
	for (let i = 0; i < 120; i++) {
		swing.step(dt);
		peak = Math.max(peak, Math.abs(swing.angle));
	}
	peaks.push(THREE.MathUtils.radToDeg(peak));
}
assert(peaks[0] > 0 && peaks[0] < 4 && peaks[0] < peaks[2] && peaks[2] < peaks[6], "drive should build gradually");
assert(peaks[17] > 9 && peaks[17] < 11 && Math.abs(peaks[17] - peaks[13]) < 0.1, "balance before the hard stop");
const speed = swing.speed;
swing.power(false);
assert.equal(swing.speed, speed, "switching off should preserve momentum");
for (let i = 0; i < 1200; i++)
	swing.step(dt);
assert(!swing.active && swing.angle === 0, "the unpowered seat must settle");

const a = new HangingToy(0.102, 1.45), b = new HangingToy(0.113, 1.22);
a.pull(new THREE.Vector3(0.06, -0.08, 0));
for (let i = 0; i < 36; i++) {
	a.step(dt);
	b.step(dt);
}
assert(a.direction.x < -0.1 && b.direction.x === 0, "moving one toy should not move its neighbour");
a.reset();
for (let i = 0; i < 60; i++) {
	a.anchor.z = b.anchor.z = 0.03 * Math.sin(i * Math.PI / 120);
	a.step(dt);
	b.step(dt);
}
assert(Math.abs(a.direction.z) > 0.01 && Math.abs(b.direction.z) > 0.01, "moving the arch must excite both toys");
// Compare the first crossing after the bar stops, not a snapshot at a beat
// where the two displacements can be almost identical.
const crossing = (toy: HangingToy) => {
	for (let i = 0; i < 120; i++) {
		toy.step(dt);
		if (toy.direction.z < 0)
			return i;
	}
	throw new Error("toy failed to swing back through vertical");
};
assert(crossing(a) < crossing(b), "the shorter pendulum should cross first");
for (let i = 0; i < 1800; i++) {
	a.step(dt);
	b.step(dt);
}
assert(!a.step(dt) && !b.step(dt), "the toys should eventually stop requesting frames");
console.log("Seat peak angle (degrees at 1, 3, 7, 18 seconds):", [0, 2, 6, 17].map(i => peaks[i].toFixed(2)));
