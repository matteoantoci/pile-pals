// The motion module: the spring sampler, the motion primitives, the card effects, the faces, the curve player,
// the keys, and the reduced-motion helper.
// Drag, flip, parade, hint hop, the demo hand, and the session scenes use only this module to animate.

export { land, lift, LIFTED, restPose, RESTING, shake } from './card';
export type { CardParts } from './card';
export { playCurves, stopAnimations } from './curves';
export type { Curve } from './curves';
export { playFaces } from './faces';
export type { FaceCue } from './faces';
export { EASE, playKeys } from './keys';
export type { Key } from './keys';
export { canceled, facePose, freeze, ORIGIN, REST_SCALE, settle, stop, translate3d } from './primitives';
export type { Frame, Pose, Vec } from './primitives';
export { isReducedMotion } from './reduced-motion';
export { FRAME_MS, LANDING, releaseVelocity, RETURN, sampleSpring, springTo } from './spring';
export type { Move, Sample, SampledSpring, Spring } from './spring';
