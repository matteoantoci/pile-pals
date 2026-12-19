// The 5 sounds of the session scenes (play-sessions spec, "Sound effects"): the last-level cue, the sun step on
// the sticker page, the yawn, the goodbye tune, and the wake-up celesta. They are hand-kept, not generated: the
// files live in public/sounds/session/ so scripts/audio/prep.py never deletes them, and scripts/audio/writers.py
// keeps their credits entries (src/credits.json). The gains are the fixed gains of Beat Pals (src/sound/effects.ts).

import type { Clip } from './levels';

/** The file and fixed play gain of each session sound. The file is below public/ and the base URL. */
export const SESSION_SOUNDS = {
  'last-song': { file: 'sounds/session/last-song.wav', gainDb: -8.9 },
  'sun-step': { file: 'sounds/session/sun-step.wav', gainDb: -8.9 },
  yawn: { file: 'sounds/session/yawn.wav', gainDb: -13.6 },
  goodbye: { file: 'sounds/session/goodbye.wav', gainDb: -7.8 },
  'wake-up': { file: 'sounds/session/wake-up.wav', gainDb: -13.8 },
} as const satisfies Readonly<Record<string, Clip>>;

/** The name of a session sound. */
export type SessionSound = keyof typeof SESSION_SOUNDS;
