import { describe, expect, it } from 'vitest';
import { GOODBYE_FACES, GOODBYE_SEC, GOODBYE_SOUNDS, GOODBYE_SUN_FACES, goodbyePlan } from './goodbye-motion';
import { titleGeometry } from './title-geometry';
import { firstLightPlan, nightPlan, TITLE_TO_NIGHT_SEC } from './title-motion';
import type { TitleCurve } from './title-motion';

const portrait = titleGeometry(390, 760);
const landscape = titleGeometry(760, 390);

const curveOf = (curves: readonly TitleCurve[], part: TitleCurve['part'], prop: TitleCurve['prop']): TitleCurve => {
  const found = curves.find((each) => each.part === part && each.prop === prop);
  if (!found) {
    throw new Error(`No ${prop} curve for ${part}.`);
  }
  return found;
};

const timesOf = (curve: TitleCurve): readonly number[] => curve.keys.map(([at]) => Math.round(at * 100) / 100);

const LOGO_TOP = 16;
const LOGO_HEIGHT = 131;
const EYES_FROM_TOP = 0.4;
const CHEEKS_FROM_TOP = 64 / 120;
const WAVE_FROM_TOP = 12;

const eyesY = (geometry: typeof portrait): number =>
  LOGO_TOP + geometry.bedLift + EYES_FROM_TOP * LOGO_HEIGHT * geometry.bedScale;
const cheeksY = (geometry: typeof portrait): number =>
  LOGO_TOP + geometry.bedLift + CHEEKS_FROM_TOP * LOGO_HEIGHT * geometry.bedScale;

describe('the title geometry', () => {
  it('puts the logo of the portrait night in bed with its cheeks above the blanket wave', () => {
    expect(portrait.blanketTop).toBe(562);
    expect(portrait.bedScale).toBe(1.25);
    expect(portrait.bedLift).toBeCloseTo(454.5, 6);
    expect(eyesY(portrait)).toBeCloseTo(536, 6);
    expect(cheeksY(portrait)).toBeCloseTo(557.83, 1);
    expect(portrait.blanketTop + WAVE_FROM_TOP).toBeGreaterThan(cheeksY(portrait));
  });

  it('uses the compact landscape bed with the logo not enlarged', () => {
    expect(landscape.blanketTop).toBe(294);
    expect(landscape.bedScale).toBe(1);
    expect(landscape.bedLift).toBeCloseTo(199.6, 6);
    expect(landscape.blanketTop + WAVE_FROM_TOP).toBeGreaterThan(cheeksY(landscape));
  });
});

describe('the goodbye scene', () => {
  it('lasts 7.6 s and plays the goodbye tune and the yawn through the session sounds', () => {
    expect(GOODBYE_SEC).toBe(7.6);
    expect(TITLE_TO_NIGHT_SEC).toBe(2);
    expect(GOODBYE_SOUNDS).toEqual([
      { effect: 'goodbye', at: 2.6 },
      { effect: 'yawn', at: 4.6 },
    ]);
    expect(Math.max(...GOODBYE_SOUNDS.map((sound) => sound.at))).toBeLessThan(GOODBYE_SEC);
  });

  it('changes the logo face at 4.6 s to yawn and at 5.45 s to sleep', () => {
    expect(GOODBYE_FACES).toEqual([
      { face: 'open', at: 0 },
      { face: 'yawn', at: 4.6 },
      { face: 'asleep', at: 5.45 },
    ]);
    expect(GOODBYE_SUN_FACES).toEqual([
      { face: 'happy', at: 0 },
      { face: 'yawn', at: 2.3 },
      { face: 'droopy', at: 3.2 },
    ]);
  });

  it('follows the prototype times of the book, tiles, mats, logo, sun, sky, stars, moon, and blanket', () => {
    const plan = goodbyePlan(portrait, false);
    expect(timesOf(curveOf(plan, 'book', 'opacity'))).toEqual([0.4, 1.2]);
    expect(timesOf(curveOf(plan, 'mats', 'opacity'))).toEqual([1.2, 1.8]);
    expect(timesOf(curveOf(plan, 'logo', 'transform'))).toEqual([1.6, 2.6]);
    expect(curveOf(plan, 'logo', 'transform').keys.at(-1)?.[1]).toBe('translate(0px, 454.5px) scale(1.25)');
    expect(timesOf(curveOf(plan, 'sun', 'transform'))).toEqual([2.6, 3.8, 4.6]);
    expect(timesOf(curveOf(plan, 'sky-dusk', 'opacity'))).toEqual([2.2, 3.4]);
    expect(timesOf(curveOf(plan, 'sky-night', 'opacity'))).toEqual([3.6, 5.0]);
    expect(timesOf(curveOf(plan, 'stars', 'opacity'))).toEqual([4.2, 5.4]);
    expect(timesOf(curveOf(plan, 'moon', 'opacity'))).toEqual([4.4, 5.4]);
    expect(timesOf(curveOf(plan, 'moon', 'transform'))).toEqual([4.4, 5.6]);
    expect(timesOf(curveOf(plan, 'blanket', 'transform'))).toEqual([5.2, 6.4]);
  });

  it('starts the Z shapes at 6.2 s and the breathing at 7.6 s as loops', () => {
    const plan = goodbyePlan(portrait, false);
    expect(timesOf(curveOf(plan, 'zzz-1', 'opacity'))).toEqual([6.2, 6.6, 8.0, 8.4]);
    expect(timesOf(curveOf(plan, 'zzz-2', 'opacity'))).toEqual([7.3, 7.7, 9.1, 9.5]);
    expect(curveOf(plan, 'zzz-1', 'opacity').loop).toBe(true);
    expect(curveOf(plan, 'zzz-2', 'opacity').loop).toBe(true);
    const breathe = curveOf(plan, 'logo-body', 'transform');
    expect(timesOf(breathe)).toEqual([7.6, 9.2, 10.8]);
    expect(breathe.loop).toBe(true);
  });

  it('gives only fades with reduced motion, and moves the logo to bed while it is hidden', () => {
    const plan = goodbyePlan(portrait, true);
    expect(plan.filter((each) => each.loop)).toEqual([]);
    const moving = plan
      .filter(({ prop, keys }) => prop === 'transform' && new Set(keys.map(([, value]) => value)).size > 1)
      .map(({ part }) => part);
    expect(moving).toEqual(['logo']);
    const logoOpacity = curveOf(plan, 'logo', 'opacity');
    expect(logoOpacity.keys).toContainEqual([2.0, '0']);
    expect(logoOpacity.keys).toContainEqual([2.1, '0']);
    expect(curveOf(plan, 'logo', 'transform').keys.at(-1)?.[0]).toBe(2.6);
    expect(curveOf(plan, 'sun', 'opacity').keys).toEqual([
      [2.2, '1'],
      [3.4, '0'],
    ]);
    expect(curveOf(plan, 'blanket', 'opacity').keys).toEqual([
      [5.2, '0'],
      [6.4, '1'],
    ]);
  });
});

describe('the night title', () => {
  it('keeps still with reduced motion', () => {
    expect(nightPlan(true)).toEqual([]);
  });

  it('breathes 1.01 x 1.03 at most and loops the Z shapes', () => {
    const plan = nightPlan(false);
    expect(curveOf(plan, 'zzz-1', 'opacity').loop).toBe(true);
    expect(curveOf(plan, 'zzz-2', 'opacity').loop).toBe(true);
    const breathe = curveOf(plan, 'logo-body', 'transform');
    expect(breathe.loop).toBe(true);
    expect(breathe.keys.map(([, value]) => value)).toEqual(['scale(1, 1)', 'scale(1.01, 1.03)', 'scale(1, 1)']);
  });
});

describe('the first light', () => {
  it('fades the dawn in over 2 s, lowers the moon, and keeps fewer stars', () => {
    const plan = firstLightPlan(true, false);
    expect(curveOf(plan, 'sky-night', 'opacity').keys).toEqual([
      [0, '1'],
      [2, '0'],
    ]);
    expect(curveOf(plan, 'sky-dawn', 'opacity').keys).toEqual([
      [0, '0'],
      [2, '1'],
    ]);
    expect(curveOf(plan, 'stars', 'opacity').keys).toEqual([
      [0, '1'],
      [2, '0.4'],
    ]);
    expect(curveOf(plan, 'moon', 'transform').keys).toEqual([
      [0, 'translate(0px, 0px)'],
      [2, 'translate(0px, 60px)'],
    ]);
  });

  it('moves the moon only while it is hidden with reduced motion', () => {
    const plan = firstLightPlan(true, true);
    expect(curveOf(plan, 'moon', 'opacity').keys).toEqual([
      [0, '1'],
      [0.99, '0'],
      [1.01, '0'],
      [2, '1'],
    ]);
    const moonMove = curveOf(plan, 'moon', 'transform');
    expect(timesOf(moonMove)).toEqual([0, 0.99, 1.01, 2]);
  });

  it('goes back to the night when the rest no longer holds', () => {
    const plan = firstLightPlan(false, false);
    expect(curveOf(plan, 'sky-night', 'opacity').keys).toEqual([
      [0, '0'],
      [2, '1'],
    ]);
    expect(curveOf(plan, 'stars', 'opacity').keys).toEqual([
      [0, '0.4'],
      [2, '1'],
    ]);
    expect(curveOf(plan, 'moon', 'transform').keys).toEqual([
      [0, 'translate(0px, 60px)'],
      [2, 'translate(0px, 0px)'],
    ]);
  });

  it('keeps the night Z shapes in phase after the goodbye', () => {
    const plan = nightPlan(false, -1.4);
    expect(timesOf(curveOf(plan, 'zzz-1', 'opacity'))).toEqual([-1.4, -1, 0.4, 0.8]);
    expect(timesOf(curveOf(plan, 'zzz-1', 'transform'))).toEqual([-1.4, 0.8]);
    expect(timesOf(curveOf(plan, 'zzz-2', 'opacity'))).toEqual([-0.3, 0.1, 1.5, 1.9]);
  });

  it('puts each easing on a key that has a next key', () => {
    const plans = [
      goodbyePlan(portrait, false),
      goodbyePlan(portrait, true),
      nightPlan(false),
      firstLightPlan(true, false),
      firstLightPlan(true, true),
      firstLightPlan(false, false),
      firstLightPlan(false, true),
    ];
    const late = plans.flatMap((plan) => plan.filter(({ keys }) => keys.at(-1)?.[2] !== undefined));
    expect(late).toEqual([]);
  });
});
