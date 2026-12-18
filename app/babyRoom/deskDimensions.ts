import * as THREE from "three";

// Estimated from the four product views, assuming 10 mm between the eleven
// locking holes. Dimensions here are in metres, like the physics world.
export const DESK = {thickness: 0.028, low: 0.26, extension: 0.1, step: 0.01, last: 10, sleeve: 0.16};
export const DEFAULT_DESK = {extended: true, notch: 5};
export type DeskSetting = typeof DEFAULT_DESK;
export const deskHeight = ({extended, notch}: DeskSetting) => DESK.low + (extended ? DESK.extension : 0) + notch * DESK.step;
export const validDesk = (s: DeskSetting) => s && typeof s.extended === "boolean" && Number.isInteger(s.notch) && s.notch >= 0 && s.notch <= DESK.last;

// Splay each leg along a fixed axis. The socket stays in the same place on
// the underside, so extending the table also moves each foot outwards.
export const legs = [-1, 1].flatMap(x => [-1, 1].map(z => ({
	x: x * 0.247, z: z * 0.144, dx: x * 0.097, dz: z * 0.091,
})));
export const legPoint = (leg: typeof legs[number], height: number, y: number) => {
	const drop = height - DESK.thickness - y;
	return new THREE.Vector3(leg.x + leg.dx * drop, y, leg.z + leg.dz * drop);
};

// From the convex rear edge round the right lobe to the shallow front cutout.
// The render skin and the two halves of the collision hull use the same curve.
export const deskOutline = (samples: number): THREE.Vector2[] => {
	const path = new THREE.Path();
	path.moveTo(0, -0.304);
	path.bezierCurveTo(0.205, -0.304, 0.4, -0.182, 0.4, 0);
	path.bezierCurveTo(0.4, 0.111, 0.32, 0.246, 0.183, 0.246);
	path.bezierCurveTo(0.105, 0.246, 0.092, 0.216, 0, 0.216);
	const half = path.getPoints(samples);
	return half.concat(half.slice(1, -1).reverse().map(p => new THREE.Vector2(-p.x, p.y)));
};
