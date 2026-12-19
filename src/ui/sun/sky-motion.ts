// The step of the sky strip on the sticker page (play-sessions spec, "Mapping": "Sun step"), as curves on the parts
// of ./SkyStrip.tsx at the times of ./sun-step.ts. The old sky fades, the sun moves down its arc, grows a little,
// warms up, and changes its face. With reduced motion, the old sun fades out and the new sun fades in, the logo
// faces cross-fade, and no part moves.

import { playCurves, playFaces, stopAnimations } from '../motion';
import { logoFaces, RAY_OPACITY, STEP_AT, STEP_END, SUN_PLACES, sunFaces } from './sun-step';
import type { SunStep } from '../../model';
import type { Curve } from '../motion';

const skyCurves = (): readonly Curve[] => [
  {
    selector: '.sky-from',
    prop: 'opacity',
    keys: [
      [STEP_AT, '1'],
      [STEP_END, '0'],
    ],
  },
];

const sunCurves = (strip: HTMLElement, step: SunStep): readonly Curve[] => {
  const places = SUN_PLACES[matchMedia('(orientation: landscape)').matches ? 'landscape' : 'portrait'];
  const from = places[step.from];
  const to = places[step.to];
  const dx = (to.x - from.x) * strip.offsetWidth;
  const dy = to.y - from.y;
  const scale = to.diameter / from.diameter;
  return [
    {
      selector: '.sky-sun',
      prop: 'transform',
      keys: [
        [STEP_AT, 'translate(0px, 0px) scale(1)'],
        [STEP_END, `translate(${String(dx)}px, ${String(dy)}px) scale(${String(scale)})`],
      ],
    },
    {
      selector: '.sky-sun .sun-rays',
      prop: 'opacity',
      keys: [
        [STEP_AT, String(RAY_OPACITY[step.from])],
        [STEP_END, String(RAY_OPACITY[step.to])],
      ],
    },
    {
      selector: '.sun-disc-from',
      prop: 'opacity',
      keys: [
        [STEP_AT, '1'],
        [STEP_END, '0'],
      ],
    },
  ];
};

const reducedSunCurves = (): readonly Curve[] => [
  {
    selector: '.sky-sun-old',
    prop: 'opacity',
    keys: [
      [STEP_AT, '1'],
      [STEP_AT + 1.2, '0'],
    ],
  },
  {
    selector: '.sky-sun-new',
    prop: 'opacity',
    keys: [
      [STEP_AT + 0.6, '0'],
      [STEP_AT + 1.8, '1'],
    ],
  },
];

/** Plays the step on the strip and gives the function that cancels its motion. */
export const playStep = (strip: HTMLElement, step: SunStep, reduce: boolean): (() => void) => {
  const curves = [...skyCurves(), ...(reduce ? reducedSunCurves() : sunCurves(strip, step))];
  const stopCurves = playCurves(strip, curves);
  const faces = playFaces(strip, { selector: '.sky-logo .logo-face', sequence: logoFaces(step), reduce });
  if (!reduce) {
    faces.push(...playFaces(strip, { selector: '.sky-sun .sun-face', sequence: sunFaces(step) }));
  }
  const stopFaces = stopAnimations(faces);
  return () => {
    stopCurves();
    stopFaces();
  };
};
