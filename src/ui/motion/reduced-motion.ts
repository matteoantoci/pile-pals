// The shared reduced-motion helper (play-sessions spec, "Orientation, reduced motion, and the session demo route").
// The sticker page, the cue, and the goodbye, night, and wake scenes use it: every timed move becomes a fade, face
// changes cross-fade, and loops stop. The rest of the game does not change. A demo screen passes its reduce flag.

/** The media query of the reduced motion setting of the device. */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** True when the device asks for reduced motion. */
export const prefersReducedMotion = (): boolean => matchMedia(REDUCED_MOTION_QUERY).matches;

/** True when reduced motion is on: the override of a demo screen, or the setting of the device. */
export const isReducedMotion = (override?: boolean): boolean => override ?? prefersReducedMotion();
