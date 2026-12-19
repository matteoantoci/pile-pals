import { describe, expect, it } from 'vitest';
import { titleGeometry } from './title-geometry';
import { WAKE_FACES, WAKE_SEC, WAKE_SOUNDS, WAKE_SUN_FACES, wakePlan } from './wake-motion';
import type { TitleCurve, TitlePart } from './title-motion';

const portrait = titleGeometry(390, 760);
const landscape = titleGeometry(760, 390);

const curvesOf = (curves: readonly TitleCurve[], part: TitlePart, prop: TitleCurve['prop']): readonly TitleCurve[] =>
  curves.filter((each) => each.part === part && each.prop === prop);

const curveOf = (curves: readonly TitleCurve[], part: TitlePart, prop: TitleCurve['prop']): TitleCurve => {
  const found = curvesOf(curves, part, prop)[0];
  if (!found) {
    throw new Error(`No ${prop} curve for ${part}.`);
  }
  return found;
};

const timesOf = (curve: TitleCurve): readonly number[] => curve.keys.map(([at]) => Math.round(at * 100) / 100);
const valuesOf = (curve: TitleCurve): readonly string[] => curve.keys.map(([, value]) => value);

describe('the wake-up scene', () => {
  it('lasts 5 s and plays the wake-up celesta at 0.9 s and the yawn at 2.55 s', () => {
    expect(WAKE_SEC).toBe(5);
    expect(WAKE_SOUNDS).toEqual([
      { effect: 'wake-up', at: 0.9 },
      { effect: 'yawn', at: 2.55 },
    ]);
    expect(Math.max(...WAKE_SOUNDS.map((sound) => sound.at))).toBeLessThan(WAKE_SEC);
  });

  it('keeps the eyes closed at first, yawns at 2.55 s, and opens them at 3.4 s', () => {
    expect(WAKE_FACES).toEqual([
      { face: 'asleep', at: 0 },
      { face: 'yawn', at: 2.55 },
      { face: 'open', at: 3.4 },
    ]);
    expect(WAKE_SUN_FACES).toEqual([{ face: 'happy', at: 0 }]);
  });

  it('follows the prototype times of the moon, stars, sky, sun, blanket, mats, book, logo, and go button', () => {
    const plan = wakePlan(portrait, false);
    const moonMove = curveOf(plan, 'moon', 'transform');
    expect(timesOf(moonMove)).toEqual([0, 1.6]);
    expect(valuesOf(moonMove)).toEqual(['translate(0px, 60px)', 'translate(130px, 120px)']);
    expect(timesOf(curveOf(plan, 'moon', 'opacity'))).toEqual([0.8, 1.6]);
    expect(timesOf(curveOf(plan, 'stars', 'opacity'))).toEqual([0, 1.2]);
    expect(timesOf(curveOf(plan, 'sky-dawn', 'opacity'))).toEqual([0.6, 2.2]);
    expect(valuesOf(curveOf(plan, 'sky-dawn', 'opacity'))).toEqual(['1', '0']);
    expect(timesOf(curveOf(plan, 'sky-day', 'opacity'))).toEqual([0.6, 2.2]);
    expect(valuesOf(curveOf(plan, 'sky-day', 'opacity'))).toEqual(['0', '1']);
    const sunMove = curveOf(plan, 'sun', 'transform');
    expect(timesOf(sunMove)).toEqual([0.8, 1.6, 2.6]);
    expect(valuesOf(sunMove)).toEqual(['translate(-150px, 300px)', 'translate(-130px, 150px)', 'translate(0px, 0px)']);
    expect(timesOf(curveOf(plan, 'sun', 'opacity'))).toEqual([3.4, 4.2]);
    expect(timesOf(curveOf(plan, 'blanket', 'transform'))).toEqual([1.2, 2.4]);
    expect(valuesOf(curveOf(plan, 'blanket', 'transform'))).toEqual(['translateY(0%)', 'translateY(110%)']);
    expect(timesOf(curveOf(plan, 'mats', 'opacity'))).toEqual([1.8, 2.4]);
    expect(timesOf(curveOf(plan, 'book', 'opacity'))).toEqual([3.4, 4.0]);
    const logoMove = curveOf(plan, 'logo', 'transform');
    expect(timesOf(logoMove)).toEqual([3.4, 4.2]);
    expect(valuesOf(logoMove)).toEqual(['translate(0px, 454.5px) scale(1.25)', 'translate(0px, 0px) scale(1)']);
    const logoBody = curveOf(plan, 'logo-body', 'transform');
    expect(timesOf(logoBody)).toEqual([2.55, 2.9, 3.4]);
    expect(valuesOf(logoBody)).toEqual(['scale(1, 1)', 'scale(0.95, 1.06)', 'scale(1, 1)']);
    expect(timesOf(curveOf(plan, 'go', 'opacity'))).toEqual([3.8, 4.0]);
  });

  it('keeps the stretch at most 6% each way and pulses the go button from 4.4 s as a loop', () => {
    const plan = wakePlan(portrait, false);
    const logoBody = curveOf(plan, 'logo-body', 'transform');
    for (const [, value] of logoBody.keys) {
      const [x = 0, y = 0] = (value.match(/scale\(([\d.]+), ([\d.]+)\)/u) ?? []).slice(1).map(Number);
      expect(x).toBeGreaterThanOrEqual(0.95);
      expect(x).toBeLessThanOrEqual(1.06);
      expect(y).toBeGreaterThanOrEqual(0.95);
      expect(y).toBeLessThanOrEqual(1.06);
    }
    const goTransforms = curvesOf(plan, 'go', 'transform');
    const pop = goTransforms.find((curve) => !curve.loop);
    const pulse = goTransforms.find((curve) => curve.loop);
    expect(pop && timesOf(pop)).toEqual([3.8, 4.2, 4.4]);
    expect(pop && valuesOf(pop)).toEqual(['scale(0)', 'scale(1.08)', 'scale(1)']);
    expect(pulse && timesOf(pulse)).toEqual([4.4, 4.7, 5.0]);
    expect(pulse && valuesOf(pulse)).toEqual(['scale(1)', 'scale(1.06)', 'scale(1)']);
    expect(pulse?.fill).toBe('none');
    expect(curvesOf(plan, 'zzz-1', 'opacity')).toEqual([]);
    expect(curvesOf(plan, 'zzz-2', 'opacity')).toEqual([]);
  });

  it('has the same bed pose in landscape', () => {
    const plan = wakePlan(landscape, false);
    const logoMove = curveOf(plan, 'logo', 'transform');
    expect(valuesOf(logoMove)[0]).toBe('translate(0px, 199.6px) scale(1)');
  });

  it('puts each easing on a key that has a next key', () => {
    const plans = [wakePlan(portrait, false), wakePlan(portrait, true)];
    const late = plans.flatMap((plan) => plan.filter(({ keys }) => keys.at(-1)?.[2] !== undefined));
    expect(late).toEqual([]);
  });
});

describe('the wake-up scene with reduced motion', () => {
  it('gives only fades, no loops, and moves the logo only while it is hidden', () => {
    const plan = wakePlan(portrait, true);
    expect(plan.filter((each) => each.loop)).toEqual([]);
    const moving = plan
      .filter(({ prop, keys }) => prop === 'transform' && new Set(keys.map(([, value]) => value)).size > 1)
      .map(({ part }) => part);
    expect(moving).toEqual(['logo']);
    const logoFade = curveOf(plan, 'logo', 'opacity');
    expect(logoFade.keys).toContainEqual([3.7, '0']);
    expect(logoFade.keys).toContainEqual([3.8, '0']);
    const logoMove = curveOf(plan, 'logo', 'transform');
    expect(valuesOf(logoMove)[0]).toBe('translate(0px, 454.5px) scale(1.25)');
    expect(valuesOf(logoMove).at(-1)).toBe('translate(0px, 0px) scale(1)');
    expect(curveOf(plan, 'sun', 'opacity').keys).toEqual([
      [0.8, '0'],
      [1.6, '1'],
      [3.4, '1'],
      [4.2, '0'],
    ]);
    expect(curveOf(plan, 'blanket', 'opacity').keys).toEqual([
      [1.2, '1'],
      [2.4, '0'],
    ]);
    expect(curveOf(plan, 'moon', 'opacity').keys).toEqual([
      [0.8, '1'],
      [1.6, '0'],
    ]);
    expect(curvesOf(plan, 'go', 'transform')).toEqual([]);
    expect(curvesOf(plan, 'logo-body', 'transform')).toEqual([]);
  });
});
