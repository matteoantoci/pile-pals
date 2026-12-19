// The timeline of the goodbye scene (play-sessions spec, "Mapping": goodbye scene; sleepy pile prototype:
// goodbye()): 7.6 s on the real title layout. The book fades (0.4 s), the full round jumps off the mats (0.4 s,
// top pals first, ./loop.ts), the logo goes to bed (1.6 s to 2.6 s), the sun yawns and sets and the sky turns to
// dusk and night (2.2 s to 5.6 s), the logo yawns (4.6 s) and sleeps (5.45 s), the blanket rises (5.2 s to 6.4 s),
// and the Z shapes and the breathing start. Reduced motion: every timed move becomes a fade, and the loops stop.

import { EASE } from '../motion/keys';
import { breatheAt, fade, move, zzzAt } from './title-motion';
import type { SceneSound } from '../../sound';
import type { FaceCue } from '../motion/faces';
import type { SunFace } from '../sun/sun-step';
import type { LogoFaceCue } from './logo';
import type { TitleGeometry } from './title-geometry';
import type { TitleCurve } from './title-motion';

export const GOODBYE_SEC = 7.6;
/** The time when the full round starts to jump off the mats in the goodbye scene. */
export const EXIT_AT = 0.4;

export const GOODBYE_SOUNDS: readonly SceneSound[] = [
  { effect: 'goodbye', at: 2.6 },
  { effect: 'yawn', at: 4.6 },
];

export const GOODBYE_FACES: readonly LogoFaceCue[] = [
  { face: 'open', at: 0 },
  { face: 'yawn', at: 4.6 },
  { face: 'zz', at: 5.45 },
];

export const GOODBYE_SUN_FACES: readonly FaceCue<SunFace>[] = [
  { face: 'happy', at: 0 },
  { face: 'yawn', at: 2.3 },
  { face: 'droopy', at: 3.2 },
];

const TITLE_POSE = 'translate(0px, 0px) scale(1)';

const bedPose = (geometry: TitleGeometry): string =>
  `translate(0px, ${String(geometry.bedLift)}px) scale(${String(geometry.bedScale)})`;

const goodbyeOpening = (geometry: TitleGeometry): readonly TitleCurve[] => [
  fade('book', [
    [0.4, '1'],
    [1.2, '0'],
  ]),
  fade('mats', [
    [1.2, '1'],
    [1.8, '0'],
  ]),
  move('logo', [
    [1.6, TITLE_POSE],
    [2.6, bedPose(geometry), EASE.inOut],
  ]),
];

const goodbyeSky = (): readonly TitleCurve[] => [
  move('sun', [
    [2.6, 'translate(0px, 0px)'],
    [3.8, 'translate(-130px, 150px)', EASE.sine],
    [4.6, 'translate(-150px, 300px)'],
  ]),
  fade('sky-dusk', [
    [2.2, '0'],
    [3.4, '1'],
  ]),
  fade('sky-night', [
    [3.6, '0'],
    [5.0, '1'],
  ]),
  fade('stars', [
    [4.2, '0'],
    [5.4, '1'],
  ]),
  fade('moon', [
    [4.4, '0'],
    [5.4, '1'],
  ]),
  move('moon', [
    [4.4, 'translate(0px, 60px)'],
    [5.6, 'translate(0px, 0px)', EASE.out],
  ]),
];

const goodbyeBlanket = (): readonly TitleCurve[] => [
  move('blanket', [
    [5.2, 'translateY(110%)'],
    [6.4, 'translateY(0%)', EASE.out],
  ]),
];

const goodbyeNormal = (geometry: TitleGeometry): readonly TitleCurve[] => [
  ...goodbyeOpening(geometry),
  ...goodbyeSky(),
  ...goodbyeBlanket(),
  ...zzzAt(6.2),
  breatheAt(7.6),
];

const goodbyeReducedEarly = (geometry: TitleGeometry): readonly TitleCurve[] => [
  fade('book', [
    [0.4, '1'],
    [1.2, '0'],
  ]),
  fade('tiles', [
    [0.4, '1'],
    [1.6, '0'],
  ]),
  fade('mats', [
    [1.2, '1'],
    [1.8, '0'],
  ]),
  fade('logo', [
    [0, '1'],
    [1.6, '1'],
    [2.0, '0'],
    [2.1, '0'],
    [2.6, '1'],
  ]),
  move('logo', [
    [0, TITLE_POSE],
    [2.0, TITLE_POSE],
    [2.1, bedPose(geometry)],
    [2.6, bedPose(geometry)],
  ]),
  fade('sun', [
    [2.2, '1'],
    [3.4, '0'],
  ]),
];

const goodbyeReducedNight = (): readonly TitleCurve[] => [
  fade('sky-dusk', [
    [2.2, '0'],
    [3.4, '1'],
  ]),
  fade('sky-night', [
    [3.6, '0'],
    [5.0, '1'],
  ]),
  fade('stars', [
    [4.2, '0'],
    [5.4, '1'],
  ]),
  fade('moon', [
    [4.4, '0'],
    [5.4, '1'],
  ]),
  fade('blanket', [
    [5.2, '0'],
    [6.4, '1'],
  ]),
  fade('zzz-1', [
    [6.2, '0'],
    [6.4, '0.85'],
  ]),
  fade('zzz-2', [
    [6.2, '0'],
    [6.4, '0.85'],
  ]),
];

export const goodbyePlan = (geometry: TitleGeometry, reduce: boolean): readonly TitleCurve[] =>
  reduce ? [...goodbyeReducedEarly(geometry), ...goodbyeReducedNight()] : goodbyeNormal(geometry);
