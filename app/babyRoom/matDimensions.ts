// CF-014EM4: the 151 cm side is divided into four panels, the 145 cm
// seams run along local Z. Panel origins are at the foam centres.
export const MAT = {width: 1.51, depth: 1.45, thickness: 0.04, pitch: 1.51 / 4};
export const PANELS = ["mat-1", "mat-2", "mat-3", "mat-4"];
export const hingeSide = (i: number) => i % 2 ? -1 : 1;
export const matAnchor = (i: number, right: boolean) => ({
	x: (right ? 1 : -1) * MAT.pitch / 2, y: hingeSide(i) * MAT.thickness / 2, z: 0,
});
