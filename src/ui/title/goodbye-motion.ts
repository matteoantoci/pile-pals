// The timeline of the goodbye scene (play-sessions spec, "Mapping": goodbye scene; sleepy pile prototype:
// goodbye()): 7.6 s on the real title layout. The book fades (0.4 s), the full round jumps off the mats (0.4 s,
// top pals first, ./loop.ts), the logo goes to bed (1.6 s to 2.6 s), the sun yawns and sets and the sky turns to
// dusk and night (2.2 s to 5.6 s), the logo yawns (4.6 s) and sleeps (5.45 s), the blanket rises (5.2 s to 6.4 s),
// and the Z shapes and the breathing start. Reduced motion: every timed move becomes a fade, and the loops stop.

import { EASE } from '../motion';
import { bedPose, TITLE_POSE } from './title-geometry';
import { breatheAt, fade, jumpFade, move, zzzAt } from './title-motion';
import type { SceneSound } from '../../sound';
import type { FaceCue } from '../motion';
import type { SunFace } from '../sun/sun-step';
import type { LogoFaceCue } from './logo';
import type { TitleGeometry } from './title-geometry';
import type { TitleCurve } from './title-motion';

export const GOODBYE_SEC = 7.6;
/** The time when the full round starts to jump off the mats in the goodbye scene. */
export const EXIT_AT = 0.4;
/** The time the Z shapes start in the goodbye scene, and their phase on the night title after it. */
export const GOODBYE_ZZZ_AT = 6.2;
export const NIGHT_ZZZ_OFFSET = GOODBYE_ZZZ_AT - GOODBYE_SEC;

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

const goodbyeFades = (): readonly TitleCurve[] => [
  fade('book', [
    [0.4, '1'],
    [1.2, '0'],
  ]),
  fade('mats', [
    [1.2, '1'],
    [1.8, '0'],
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
];

const goodbyeMoves = (geometry: TitleGeometry): readonly TitleCurve[] => [
  move('logo', [
    [1.6, TITLE_POSE, EASE.inOut],
    [2.6, bedPose(geometry)],
  ]),
  move('sun', [
    [2.6, 'translate(0px, 0px)', EASE.sine],
    [3.8, 'translate(-130px, 150px)'],
    [4.6, 'translate(-150px, 300px)'],
  ]),
  move('moon', [
    [4.4, 'translate(0px, 60px)', EASE.out],
    [5.6, 'translate(0px, 0px)'],
  ]),
  move('blanket', [
    [5.2, 'translateY(110%)', EASE.out],
    [6.4, 'translateY(0%)'],
  ]),
];

const goodbyeNormal = (geometry: TitleGeometry): readonly TitleCurve[] => [
  ...goodbyeFades(),
  ...goodbyeMoves(geometry),
  ...zzzAt(GOODBYE_ZZZ_AT),
  breatheAt(GOODBYE_SEC),
];

const goodbyeReduced = (geometry: TitleGeometry): readonly TitleCurve[] => [
  ...goodbyeFades(),
  fade('tiles', [
    [0.4, '1'],
    [1.6, '0'],
  ]),
  ...jumpFade('logo', { from: TITLE_POSE, to: bedPose(geometry) }, { out: [1.6, 2.0], back: [2.1, 2.6] }),
  fade('sun', [
    [2.2, '1'],
    [3.4, '0'],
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
  reduce ? goodbyeReduced(geometry) : goodbyeNormal(geometry);
