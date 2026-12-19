import { describe, expect, it } from 'vitest';
import {
  CUE_FADE_SEC,
  CUE_SEC,
  CUE_SOUNDS,
  CUE_TOTAL_SEC,
  FADE_OUT,
  HOP_KEYS,
  HOP_SEC,
  HOPS,
  RAY_PULSE,
  ROCK_KEYS,
  ROCK_SEC,
  ROCKS,
  SUN_SETTLE,
  cueCurves,
  cueFadeKeys,
} from './cue-motion';
import type { Key } from '../motion';

const scaleOf = (value: string): number => Number(/scale\(([\d.]+)\)/u.exec(value)?.[1] ?? Number.NaN);

/** The times where a pulse starts: a key that the next key goes above. */
const pulseStarts = (keys: readonly Key[]): readonly number[] =>
  keys.flatMap(([at, value], at2) => {
    const next = keys[at2 + 1];
    return next && scaleOf(next[1]) > scaleOf(value) ? [at] : [];
  });

describe('the last-level cue timing', () => {
  it('covers the board for 3.2 s and then fades out over a short time', () => {
    expect(CUE_SEC).toBe(3.2);
    expect(CUE_TOTAL_SEC).toBe(CUE_SEC + CUE_FADE_SEC);
    expect(CUE_FADE_SEC).toBeGreaterThan(0);
    expect(CUE_FADE_SEC).toBeLessThanOrEqual(0.5);
    expect(FADE_OUT[0]?.[0]).toBe(CUE_SEC);
    expect(FADE_OUT.at(-1)?.[0]).toBe(CUE_TOTAL_SEC);
    expect(FADE_OUT.at(-1)?.[1]).toBe('0');
  });

  it('plays the music-box tune at 0.45 s', () => {
    expect(CUE_SOUNDS).toEqual([{ effect: 'last-song', at: 0.45 }]);
  });

  it('pulses the rays on the 4 notes at 0.45, 0.75, 1.05, and 1.35 s', () => {
    expect(pulseStarts(RAY_PULSE)).toEqual([0.45, 0.75, 1.05, 1.35]);
  });

  it('settles the sun on the horizon from 0 s to 2.6 s', () => {
    expect(SUN_SETTLE[0]?.[0]).toBe(0);
    expect(SUN_SETTLE[0]?.[1]).toBe('translateY(-50px)');
    expect(SUN_SETTLE.at(-1)?.[0]).toBe(2.6);
    expect(SUN_SETTLE.at(-1)?.[1]).toBe('translateY(0px)');
  });

  it('hops the pals together on one hop curve that repeats 5 times', () => {
    const ends = HOP_KEYS.filter(([, value]) => value === 'translateY(0px)').map(([at]) => at);
    expect(HOP_SEC).toBe(0.6);
    expect(HOP_KEYS.filter(([, value]) => value.startsWith('translateY(-'))).toHaveLength(1);
    expect(HOP_KEYS.every(([, value]) => value.startsWith('translateY('))).toBe(true);
    expect(ends).toEqual([0, 0.6]);
    expect(HOP_SEC * HOPS).toBeLessThan(CUE_SEC);
    const hop = cueCurves(false).find(({ selector }) => selector === '.cue-pal');
    expect(hop).toMatchObject({ prop: 'transform', keys: HOP_KEYS, loop: HOPS });
  });

  it('rocks the logo on one rock curve that repeats 3 times', () => {
    expect(ROCK_SEC).toBe(0.9);
    expect(ROCK_KEYS.filter(([, value]) => value === 'rotate(-6deg)')).toHaveLength(1);
    expect(ROCK_KEYS.filter(([, value]) => value === 'rotate(6deg)')).toHaveLength(1);
    expect(ROCK_KEYS.at(-1)?.[1]).toBe('rotate(0deg)');
    expect(ROCK_KEYS.at(-1)?.[0]).toBeCloseTo(ROCK_SEC);
    expect(ROCK_SEC * ROCKS).toBeLessThan(CUE_SEC);
    const rock = cueCurves(false).find(({ selector }) => selector === '.cue-logo');
    expect(rock).toMatchObject({ prop: 'transform', keys: ROCK_KEYS, loop: ROCKS });
  });

  it('fades the cue in and out with reduced motion, and does not fade in without it', () => {
    const reduce = cueFadeKeys(true);
    expect(reduce[0]?.[0]).toBe(0);
    expect(reduce[0]?.[1]).toBe('0');
    expect(reduce.some(([at, value]) => at === 0.25 && value === '1')).toBe(true);
    expect(reduce.some(([at, value]) => at === CUE_SEC && value === '1')).toBe(true);
    expect(reduce.at(-1)?.[1]).toBe('0');
    expect(cueFadeKeys(false)[0]?.[0]).toBe(CUE_SEC);
    expect(cueFadeKeys(false).at(-1)?.[0]).toBe(CUE_TOTAL_SEC);
    expect(cueCurves(true).filter(({ prop }) => prop !== 'opacity')).toEqual([]);
  });
});
