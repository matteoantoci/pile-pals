// The timing and curves of the last-level cue (play-sessions spec, "Load scene with the last-song cue"; sleepy pile
// prototype `cue()`). All times are in seconds after the cue shows:
// - 0 s: the sun settles onto the horizon until 2.6 s. The pals hop together, 0.6 s per hop, and the logo rocks from
//   its bottom edge like a wave.
// - 0.45 s: the music-box tune starts. The rays pulse on its 4 notes: 0.45, 0.75, 1.05, and 1.35 s.
// - 3.2 s: the cue ends and fades out over a short time.
// Reduced motion stops the hops, the rocking, and the pulses; only the fade in and the fade out show.

import { EASE } from '../motion';
import type { SceneSound } from '../../sound';
import type { Curve, Key } from '../motion';

/** The time that the cue covers the board before it fades out. */
export const CUE_SEC = 3.2;

/** The fade out of the cue, after `CUE_SEC`. */
export const CUE_FADE_SEC = 0.3;

/** The time when the cue has left the board. */
export const CUE_TOTAL_SEC = CUE_SEC + CUE_FADE_SEC;

const NOTES = [0.45, 0.75, 1.05, 1.35] as const;

/** The music-box tune of the cue: its 4 notes are in the file, and it starts at the first note. */
export const CUE_SOUNDS: readonly SceneSound[] = [{ effect: 'last-song', at: NOTES[0] }];

/** The scale of the rays: a short pulse on each note of the tune, and back to rest at 1.6 s. */
export const RAY_PULSE: readonly Key[] = [
  ...NOTES.flatMap((at): Key[] => [
    [at, 'scale(1)'],
    [at + 0.12, 'scale(1.18)'],
  ]),
  [1.6, 'scale(1)'],
];

/** The sun settles onto the horizon, in px of its vertical offset. */
export const SUN_SETTLE: readonly Key[] = [
  [0, 'translateY(-50px)', EASE.out],
  [2.6, 'translateY(0px)'],
];

export const HOP_SEC = 0.6;
export const HOPS = 5;

/** One hop of a pal: up and down only, 0.6 s, repeated together for `HOPS` times. */
export const HOP_KEYS: readonly Key[] = [
  [0, 'translateY(0px)'],
  [HOP_SEC / 2, 'translateY(-26px)', EASE.out],
  [HOP_SEC, 'translateY(0px)'],
];

export const ROCK_SEC = 0.9;
export const ROCKS = 3;

/** One rock of the logo from its bottom edge like a wave, repeated for `ROCKS` times. */
export const ROCK_KEYS: readonly Key[] = [
  [0, 'rotate(0deg)'],
  [ROCK_SEC / 3, 'rotate(-6deg)'],
  [(2 * ROCK_SEC) / 3, 'rotate(6deg)'],
  [ROCK_SEC, 'rotate(0deg)'],
];

/** The fade out of the cue, in opacity. */
export const FADE_OUT: readonly Key[] = [
  [CUE_SEC, '1', EASE.out],
  [CUE_TOTAL_SEC, '0'],
];

/** The opacity of the cue: with reduced motion it fades in and out; else it covers the board until the fade out. */
export const cueFadeKeys = (reduce: boolean): readonly Key[] =>
  reduce ? [[0, '0', EASE.out], [0.25, '1'], ...FADE_OUT] : FADE_OUT;

const cueMoves = (): readonly Curve[] => [
  { selector: '.cue-sun', prop: 'transform', keys: SUN_SETTLE },
  { selector: '.cue-sun .sun-rays', prop: 'transform', keys: RAY_PULSE },
  { selector: '.cue-logo', prop: 'transform', keys: ROCK_KEYS, loop: ROCKS },
  { selector: '.cue-pal', prop: 'transform', keys: HOP_KEYS, loop: HOPS },
];

/** The curves of the cue: the fade, and without reduced motion the sun, rays, rock, and hops. */
export const cueCurves = (reduce: boolean): readonly Curve[] => [
  { selector: '.last-level-cue', prop: 'opacity', keys: cueFadeKeys(reduce) },
  ...(reduce ? [] : cueMoves()),
];
