// The step of the sky strip on the sticker page (play-sessions spec, "Mapping": "Sun step"), as Web Animations on
// the parts of ./SkyStrip.tsx, at the times of ./sun-step.ts. The old sky fades, and the sun moves down its arc,
// grows a little, warms up, and changes its face. With reduced motion, the old sun fades out and the new sun fades
// in, the logo faces cross-fade, and no part moves.

import { playFaces } from '../motion/faces';
import { playKeys } from '../motion/keys';
import { logoFaces, RAYS, STEP_AT, STEP_END, SUN_COLORS, SUN_PLACES, sunFaces } from './sun-step';
import type { SunStep } from '../../model';

const playSky = (strip: HTMLElement): void => {
  playKeys(strip.querySelector('.sky-from'), 'opacity', [
    [STEP_AT, '1'],
    [STEP_END, '0'],
  ]);
};

const playSun = (strip: HTMLElement, sun: Element, step: SunStep): void => {
  const places = SUN_PLACES[matchMedia('(orientation: landscape)').matches ? 'landscape' : 'portrait'];
  const from = places[step.from];
  const to = places[step.to];
  const dx = (to.x - from.x) * strip.offsetWidth;
  const dy = to.y - from.y;
  const scale = to.d / from.d;
  playKeys(sun, 'transform', [
    [STEP_AT, 'translate(0px, 0px) scale(1)'],
    [STEP_END, `translate(${String(dx)}px, ${String(dy)}px) scale(${String(scale)})`],
  ]);
  const rays = sun.querySelector('.sun-rays');
  playKeys(rays, 'opacity', [
    [STEP_AT, String(RAYS[step.from])],
    [STEP_END, String(RAYS[step.to])],
  ]);
  playKeys(sun.querySelector('.sun-disc'), 'fill', [
    [STEP_AT, SUN_COLORS[step.from]],
    [STEP_END, SUN_COLORS[step.to]],
  ]);
  playFaces(sun, { selector: '.sun-face', sequence: sunFaces(step) });
};

const playReduceSun = (strip: HTMLElement): void => {
  playKeys(strip.querySelector('.sky-sun-old'), 'opacity', [
    [STEP_AT, '1'],
    [STEP_AT + 1.2, '0'],
  ]);
  playKeys(strip.querySelector('.sky-sun-new'), 'opacity', [
    [STEP_AT + 0.6, '0'],
    [STEP_AT + 1.8, '1'],
  ]);
};

const playLogo = (strip: HTMLElement, step: SunStep, reduce: boolean): void => {
  const logo = strip.querySelector('.sky-logo');
  if (logo) {
    playFaces(logo, { selector: '.logo-face', sequence: logoFaces(step), reduce });
  }
};

export const playStep = (strip: HTMLElement, step: SunStep, reduce: boolean): void => {
  playSky(strip);
  playLogo(strip, step, reduce);
  if (reduce) {
    playReduceSun(strip);
    return;
  }
  const sun = strip.querySelector('.sky-sun');
  if (sun) {
    playSun(strip, sun, step);
  }
};
