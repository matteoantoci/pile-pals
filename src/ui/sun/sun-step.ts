// The step of the sun on the sticker page (play-sessions spec, "Mapping": "Sun step"; sleepy pile prototype): it
// plays one time when the shown stage changes, from 0.5 s to 3.1 s after the page opens. The sun moves down its
// arc to the next stage and changes its face on the way, with the face times of Beat Pals (src/ui/sun/sun-step.ts).
// The small logo gets sleepier: heavy lids, yawn, and asleep, at the times of the prototype. All times are in
// seconds after the page opens.

import type { SunStage, SunStep } from '../../model';
import type { SceneSound } from '../../sound';
import type { FaceCue } from '../motion';
import type { LogoFace } from '../title/logo';

export type SunFace = 'happy' | 'blink' | 'calm' | 'yawn' | 'droopy';

export const STEP_AT = 0.5;
export const STEP_END = 3.1;

/** The face of the sun at each stage. */
export const SUN_STAGE_FACE: Readonly<Record<SunStage, SunFace>> = {
  day: 'happy',
  afternoon: 'calm',
  sunset: 'droopy',
};

/** The face of the small logo at each stage. */
export const LOGO_STAGE_FACE: Readonly<Record<SunStage, LogoFace>> = {
  day: 'open',
  afternoon: 'heavy',
  sunset: 'asleep',
};

/** The colour of the sun disc at each stage. */
export const SUN_COLORS: Readonly<Record<SunStage, string>> = {
  day: '#ffd84a',
  afternoon: '#ffbf3c',
  sunset: '#ff9a3c',
};

/** The opacity of the ray group at each stage. */
export const RAY_OPACITY: Readonly<Record<SunStage, number>> = {
  day: 1,
  afternoon: 0.7,
  sunset: 0,
};

/** The place of the sun in the sky strip: x as a share of the width, y in px below the top, disc box diameter in px. */
export type SunPlace = { readonly x: number; readonly y: number; readonly diameter: number };

/** The place of the sun at each stage, in portrait and in landscape, from the prototype (STRIP). */
export const SUN_PLACES: Readonly<Record<'portrait' | 'landscape', Readonly<Record<SunStage, SunPlace>>>> = {
  portrait: {
    day: { x: 0.78, y: 52, diameter: 60 },
    afternoon: { x: 0.82, y: 70, diameter: 64 },
    sunset: { x: 0.86, y: 108, diameter: 72 },
  },
  landscape: {
    day: { x: 0.8, y: 40, diameter: 46 },
    afternoon: { x: 0.84, y: 58, diameter: 50 },
    sunset: { x: 0.88, y: 84, diameter: 54 },
  },
};

type StepKey = 'day-afternoon' | 'afternoon-sunset' | 'day-sunset';

const SUN_FACE_PLANS: Readonly<Record<StepKey, readonly FaceCue<SunFace>[]>> = {
  'day-afternoon': [
    { face: 'happy', at: 0 },
    { face: 'blink', at: 1.5 },
    { face: 'calm', at: 1.85 },
  ],
  'afternoon-sunset': [
    { face: 'calm', at: 0 },
    { face: 'yawn', at: 1.4 },
    { face: 'droopy', at: 2.4 },
  ],
  'day-sunset': [
    { face: 'happy', at: 0 },
    { face: 'blink', at: 1.1 },
    { face: 'calm', at: 1.4 },
    { face: 'yawn', at: 1.8 },
    { face: 'droopy', at: 2.7 },
  ],
};

const LOGO_FACE_PLANS: Readonly<Record<StepKey, readonly FaceCue<LogoFace>[]>> = {
  'day-afternoon': [
    { face: 'open', at: 0 },
    { face: 'heavy', at: 1.6 },
  ],
  'afternoon-sunset': [
    { face: 'heavy', at: 0 },
    { face: 'yawn', at: 1.3 },
    { face: 'asleep', at: 2.6 },
  ],
  'day-sunset': [
    { face: 'open', at: 0 },
    { face: 'heavy', at: 1.2 },
    { face: 'yawn', at: 1.9 },
    { face: 'asleep', at: 2.7 },
  ],
};

const stepKeyOf = (step: SunStep): StepKey | undefined => {
  const key = `${step.from}-${step.to}`;
  return key === 'day-afternoon' || key === 'afternoon-sunset' || key === 'day-sunset' ? key : undefined;
};

/** The faces of the sun in the step, with the face times of Beat Pals. */
export const sunFaces = (step: SunStep): readonly FaceCue<SunFace>[] => {
  const key = stepKeyOf(step);
  return key ? SUN_FACE_PLANS[key] : [{ face: SUN_STAGE_FACE[step.to], at: 0 }];
};

/** The faces of the small logo in the step. */
export const logoFaces = (step: SunStep): readonly FaceCue<LogoFace>[] => {
  const key = stepKeyOf(step);
  return key ? LOGO_FACE_PLANS[key] : [{ face: LOGO_STAGE_FACE[step.to], at: 0 }];
};

/** The sounds of the step: the sun-step note at 0.5 s, and the yawn with the logo yawn. */
export const stepSounds = (step: SunStep): readonly SceneSound[] => {
  const yawn = logoFaces(step).find(({ face }) => face === 'yawn');
  return yawn
    ? [
        { effect: 'sun-step', at: STEP_AT },
        { effect: 'yawn', at: yawn.at },
      ]
    : [{ effect: 'sun-step', at: STEP_AT }];
};
