import { describe, expect, it } from 'vitest';
import { SESSION_SOUNDS } from './session-sounds';

// The paths below public/, as the engine fetches them. Without `eager`, Vite only lists the files.
const shipped = new Set(
  Object.keys(import.meta.glob('/public/sounds/session/*')).map((path) => path.slice('/public/'.length))
);

describe('the session sounds', () => {
  it('gives each of the 5 sounds its file and fixed gain', () => {
    expect(SESSION_SOUNDS).toEqual({
      'last-song': { file: 'sounds/session/last-song.wav', gainDb: -8.9 },
      'sun-step': { file: 'sounds/session/sun-step.wav', gainDb: -8.9 },
      yawn: { file: 'sounds/session/yawn.wav', gainDb: -13.6 },
      goodbye: { file: 'sounds/session/goodbye.wav', gainDb: -7.8 },
      'wake-up': { file: 'sounds/session/wake-up.wav', gainDb: -13.8 },
    });
  });

  it('ships all 5 files in public/sounds/session/', () => {
    const files = Object.values(SESSION_SOUNDS).map(({ file }) => file);

    expect(files).toHaveLength(5);
    expect(files.filter((file) => !shipped.has(file))).toEqual([]);
  });
});
