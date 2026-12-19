import { describe, expect, it } from 'vitest';
import skyCss from './sky.css?raw';
import {
  LOGO_STAGE_FACE,
  logoFaces,
  RAY_OPACITY,
  stepSounds,
  STEP_AT,
  STEP_END,
  SUN_PLACES,
  SUN_STAGE_FACE,
  sunFaces,
} from './sun-step';
import type { SunStage, SunStep } from '../../model';

const STEPS: readonly SunStep[] = [
  { from: 'day', to: 'afternoon' },
  { from: 'afternoon', to: 'sunset' },
  { from: 'day', to: 'sunset' },
];

const facesOf = <F extends string>(faces: readonly { readonly face: F; readonly at: number }[]): readonly F[] =>
  faces.map(({ face }) => face);

describe('the step of the sticker page sun', () => {
  it.each(STEPS)('starts on the old stage face and ends on the new stage face (%o)', (step) => {
    expect(facesOf(sunFaces(step))[0]).toBe(SUN_STAGE_FACE[step.from]);
    expect(facesOf(sunFaces(step)).at(-1)).toBe(SUN_STAGE_FACE[step.to]);
    expect(facesOf(logoFaces(step))[0]).toBe(LOGO_STAGE_FACE[step.from]);
    expect(facesOf(logoFaces(step)).at(-1)).toBe(LOGO_STAGE_FACE[step.to]);
  });

  it.each(STEPS)('changes each face inside 0.5 s to 3.1 s, in order (%o)', (step) => {
    const transitions = [...sunFaces(step).slice(1), ...logoFaces(step).slice(1)];
    expect(transitions.every(({ at }) => at > STEP_AT && at < STEP_END)).toBe(true);
    for (const faces of [sunFaces(step), logoFaces(step)]) {
      expect(faces.map(({ at }) => at)).toEqual(faces.map(({ at }) => at).toSorted((a, b) => a - b));
    }
  });

  it('uses the sun face times of Beat Pals for each step', () => {
    expect(facesOf(sunFaces(STEPS[0]!))).toEqual(['happy', 'blink', 'calm']);
    expect(sunFaces(STEPS[0]!).map(({ at }) => at)).toEqual([0, 1.5, 1.85]);
    expect(facesOf(sunFaces(STEPS[1]!))).toEqual(['calm', 'yawn', 'droopy']);
    expect(sunFaces(STEPS[1]!).map(({ at }) => at)).toEqual([0, 1.4, 2.4]);
    expect(facesOf(sunFaces(STEPS[2]!))).toEqual(['happy', 'blink', 'calm', 'yawn', 'droopy']);
    expect(sunFaces(STEPS[2]!).map(({ at }) => at)).toEqual([0, 1.1, 1.4, 1.8, 2.7]);
  });

  it('gives the logo its heavy lids, yawn, and asleep faces at the times of the prototype', () => {
    expect(logoFaces(STEPS[0]!).map(({ face, at }) => [face, at])).toEqual([
      ['open', 0],
      ['heavy', 1.6],
    ]);
    expect(logoFaces(STEPS[1]!).map(({ face, at }) => [face, at])).toEqual([
      ['heavy', 0],
      ['yawn', 1.3],
      ['asleep', 2.6],
    ]);
    expect(logoFaces(STEPS[2]!).map(({ face, at }) => [face, at])).toEqual([
      ['open', 0],
      ['heavy', 1.2],
      ['yawn', 1.9],
      ['asleep', 2.7],
    ]);
  });

  it('plays the sun-step sound at 0.5 s, and the yawn with the logo yawn', () => {
    expect(stepSounds(STEPS[0]!)).toEqual([{ effect: 'sun-step', at: 0.5 }]);
    expect(stepSounds(STEPS[1]!)).toEqual([
      { effect: 'sun-step', at: 0.5 },
      { effect: 'yawn', at: 1.3 },
    ]);
    expect(stepSounds(STEPS[2]!)).toEqual([
      { effect: 'sun-step', at: 0.5 },
      { effect: 'yawn', at: 1.9 },
    ]);
  });

  it('weakens the rays at afternoon and turns them off at sunset', () => {
    expect(RAY_OPACITY.day).toBe(1);
    expect(RAY_OPACITY.afternoon).toBeGreaterThan(0);
    expect(RAY_OPACITY.afternoon).toBeLessThan(RAY_OPACITY.day);
    expect(RAY_OPACITY.sunset).toBe(0);
  });
});

// The sky strip clips the sun (./sky.css). The sun box is the disc diameter (./sun.css), and its top and bottom must
// stay inside the strip height. The test reads the two strip heights of sky.css.
const STRIP_HEIGHTS = [...skyCss.matchAll(/--sky-strip-h: (\d+)px/g)].map((match) => Number(match[1]));
const STAGES: readonly SunStage[] = ['day', 'afternoon', 'sunset'];
const PLACES = (['portrait', 'landscape'] as const).flatMap((orientation) =>
  STAGES.map((stage) => ({ orientation, stage, place: SUN_PLACES[orientation][stage] }))
);
const stripHeight = (orientation: 'portrait' | 'landscape'): number =>
  STRIP_HEIGHTS[orientation === 'portrait' ? 0 : 1]!;
// The ray line ends at radius 54 of the 64 half-viewBox and has a round cap of half stroke 3, so its box reaches
// 57 / 64 of the half svg. The svg box is 190% of the disc diameter and centred on the sun place.
const rayReach = (diameter: number): number => 0.5 * 1.9 * diameter * (57 / 64);

describe('the sun in the sky strip', () => {
  it('reads one strip height for portrait and one for landscape', () => {
    expect(STRIP_HEIGHTS).toHaveLength(2);
  });

  it.each(PLACES)('keeps the sun disc box in the strip ($orientation, $stage)', (sun) => {
    expect(sun.place.y - sun.place.diameter / 2).toBeGreaterThanOrEqual(0);
    expect(sun.place.y + sun.place.diameter / 2).toBeLessThanOrEqual(stripHeight(sun.orientation));
  });

  const rayed = PLACES.filter(({ stage }) => RAY_OPACITY[stage] > 0);
  it.each(rayed)('keeps the sun rays in the strip ($orientation, $stage)', (sun) => {
    const reach = rayReach(sun.place.diameter);
    expect(sun.place.y - reach).toBeGreaterThanOrEqual(0);
    expect(sun.place.y + reach).toBeLessThanOrEqual(stripHeight(sun.orientation));
  });
});
