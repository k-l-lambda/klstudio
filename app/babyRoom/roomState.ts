import * as THREE from "three";
import {CASTERS, type BedState} from "./bedMotion";
import {BACK} from "./chairDimensions";
import {MAT, PANELS, matAnchor} from "./matDimensions";
import {DeskSetting, validDesk} from "./deskDimensions";
import {KeyboardSetting, validKeyboard} from "./keyboardDimensions";


export const SAVE_INTERVAL = 3 * 60 * 1000;
const key = "klstudio.baby-room.objects.v1";

export interface BodyState {
	position: number[];
	rotation: number[];
	linear: number[];
	angular: number[];
	sleeping: boolean;
}

export interface DriveState {
	phase: number;
	elapsed: number;
	avoid: number;
	escape: number;
	turn: number;
	speed: number;
	yaw: number;
	spin: number[];
	steering: number;
}

export interface ChairState {
	recline: number;
	folded: boolean;
	attached: boolean;
	bar: number;
	powered: boolean;
	angle: number;
	speed: number;
	free: boolean;
	toys: {direction: number[], displacement: number[]}[];
}

export interface RoomState {
	bodies: Record<string, BodyState>;
	drum: {powered: boolean, lightPhase: number, drive: DriveState};
	chair: ChairState;
	desk?: DeskSetting;
	bed?: BedState;
	keyboard?: KeyboardSetting;
}

// Parse only finite, bounded numbers before passing a saved pose to Rapier.
// Invalid or older layouts must not prevent the viewer from opening.
const between = (n: number, low: number, high: number) => Number.isFinite(n) && n >= low && n <= high;
const vector = (v: number[], max: number, length = 3) => Array.isArray(v) && v.length === length && v.every(x => between(x, -max, max));
const unit = (v: number[], length: number) => vector(v, 1.001, length) && Math.abs(Math.hypot(...v) - 1) < 0.001;
const validBody = (b: BodyState) => b && vector(b.position, 3) && unit(b.rotation, 4)
	&& between(b.position[0], -2.1, 2.1) && between(b.position[1], -0.1, 2.8) && between(b.position[2], -1.85, 1.85)
	&& vector(b.linear, 100) && vector(b.angular, 500) && typeof b.sleeping === "boolean";

// Do not start the joint solver with a partially loaded chain or anchors
// metres apart. A snapshot predating the mat has none of the four panels.
const validMat = (bodies: RoomState["bodies"]) => {
	const panels = PANELS.map(name => bodies[name]);
	if (!panels.some(Boolean))
		return true;
	if (!panels.every(Boolean))
		return false;
	const anchor = (b: BodyState, i: number, right: boolean) => new THREE.Vector3().copy(matAnchor(i, right))
		.applyQuaternion(new THREE.Quaternion().fromArray(b.rotation)).add(new THREE.Vector3().fromArray(b.position));
	for (let i = 0; i < panels.length - 1; i++) {
		if (anchor(panels[i], i, true).distanceTo(anchor(panels[i + 1], i, false)) > MAT.thickness)
			return false;
	}
	return true;
};

export const readRoom = (): RoomState | null => {
	try {
		const text = localStorage.getItem(key);
		if (!text)
			return null;
		const state: RoomState = JSON.parse(text);
		const {bodies, drum, chair} = state;
		if (!bodies?.["tiger-sofa"] || !bodies["kub-drum"] || !drum || !chair || !Object.values(bodies).every(validBody) || !validMat(bodies))
			return null;
		if (state.bed !== undefined && (typeof state.bed?.open !== "boolean" || !vector(state.bed.yaw, 2 * Math.PI, CASTERS.length)))
			return null;
		if (state.keyboard !== undefined && !validKeyboard(state.keyboard))
			return null;
		if (state.desk !== undefined && !validDesk(state.desk))
			return null;
		const d = drum.drive;
		if (typeof drum.powered !== "boolean" || !between(drum.lightPhase, -1, 4 * Math.PI)
			|| !d || !Number.isInteger(d.phase) || !between(d.elapsed, 0, 10) || !between(d.avoid, 0, 2)
			|| ![1, -1].includes(d.escape) || ![1, -1].includes(d.turn) || !between(d.speed, -1, 1) || !between(d.yaw, -5, 5)
			|| !vector(d.spin, 2 * Math.PI) || !between(d.steering, -2 * Math.PI, 2 * Math.PI))
			return null;
		if (!between(chair.recline, BACK.min, BACK.max) || !between(chair.angle, -0.25, 0.25)
			|| !between(chair.speed, -3, 3) || !between(chair.bar, 0, 1.21)
			|| ![chair.attached, chair.folded, chair.powered, chair.free].every(b => typeof b === "boolean")
			|| !Array.isArray(chair.toys) || chair.toys.length !== 2
			|| !chair.toys.every(t => unit(t.direction, 3) && vector(t.displacement, 0.3)))
			return null;
		return state;
	}
	catch {
		return null;
	}
};

export const writeRoom = (state: RoomState): boolean => {
	try {
		localStorage.setItem(key, JSON.stringify(state));
		return true;
	}
	catch {
		return false;
	}
};
