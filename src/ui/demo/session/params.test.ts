import { describe, expect, it } from 'vitest';
import { readSessionDemo } from './params';

// The screen names here are a fixed list of the test. The demo gives the names of its screen registry.
const SCREENS = ['step-1', 'sticker-day', 'logo-faces'];

describe('readSessionDemo', () => {
  it('reads the screen, the time, and the 2 flags', () => {
    expect(readSessionDemo('?session=step-1&t=1.8&sim&reduce', SCREENS)).toEqual({
      ok: true,
      demo: { screen: 'step-1', t: 1.8, sim: true, reduce: true },
    });
  });

  it('starts at scene time 0 with no flags when only the screen is given', () => {
    expect(readSessionDemo('?session=sticker-day', SCREENS)).toEqual({
      ok: true,
      demo: { screen: 'sticker-day', t: 0, sim: false, reduce: false },
    });
  });

  it('accepts each screen of the list that it gets', () => {
    expect(readSessionDemo('?session=sticker-day', [...SCREENS, 'day']).ok).toBe(true);
    expect(readSessionDemo('?session=day', [...SCREENS, 'day']).ok).toBe(true);
  });

  it('names the screens of the list when the screen is unknown', () => {
    const read = readSessionDemo('?session=moon', SCREENS);
    expect(read.ok).toBe(false);
    expect(!read.ok && read.reason).toContain('logo-faces, step-1, sticker-day');
  });

  it.each([
    ['no session value', '?session'],
    ['an unknown screen', '?session=moon'],
    ['a negative time', '?session=sticker-day&t=-1'],
    ['a time that is not a number', '?session=sticker-day&t=soon'],
  ])('refuses %s', (_, search) => {
    expect(readSessionDemo(search, SCREENS).ok).toBe(false);
  });
});
