import type { SiteSettings } from "@/types/cms";

/** Easings measured/approximated from the reference recordings. */
export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT: [number, number, number, number] = [0.76, 0, 0.24, 1];

/** Admin-controlled switches: `animations_enabled` + `animation_preset`. */
export function isMotionEnabled(
  settings: Pick<SiteSettings, "animations_enabled" | "animation_preset">
): boolean {
  return settings.animations_enabled && settings.animation_preset !== "none";
}

/** "subtle" shortens travel/durations; "standard" reproduces the reference. */
export function motionScale(
  settings: Pick<SiteSettings, "animation_preset">
): number {
  return settings.animation_preset === "subtle" ? 0.6 : 1;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
