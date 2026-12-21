// Scale estimated from the underside and key spacing. The root is on the
// supporting surface, under the middle of the casing, with +Z toward the player.
export const KEYBOARD = {
	width: 0.4, depth: 0.164, deck: 0.032, sockets: 0.005, leg: 0.046,
	footX: 0.141, footZ: 0.053, rackZ: -0.072, rackHeight: 0.091, tilt: -0.24,
	deskX: -0.096, deskZ: -0.059,
};
export interface KeyboardSetting {
	legs: boolean;
	stand: boolean;
}
export const DEFAULT_KEYBOARD: KeyboardSetting = {legs: false, stand: true};
export const validKeyboard = (s: KeyboardSetting) => !!s && typeof s.legs === "boolean" && typeof s.stand === "boolean";
