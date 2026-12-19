// The timeline of the wake-up scene (play-sessions spec, "Mapping": wake-up scene; sleepy pile prototype: wake()):
// 5 s on the real title layout, starting from first light. The moon sets past the right edge, the night returns to
// the green table, the sun comes in from the left and fades, the blanket slides down and the mats come back, the logo
// yawns and stretches and goes back up, the book returns, and the go button pops in and pulses. At 5 s the normal
// title loop starts. Reduced motion: every timed move becomes a fade, the face changes cross-fade, and the loops stop.

import { EASE } from '../motion/keys';
import { fade, move } from './title-motion';
import type { SceneSound } from '../../sound';
import type { FaceCue } from '../motion/faces';
import type { SunFace } from '../sun/sun-step';
import type { LogoFaceCue } from './logo';
import type { TitleGeometry } from './title-geometry';
import type { TitleCurve } from './title-motion';

export const WAKE_SEC = 5;

export const WAKE_SOUNDS: readonly SceneSound[] = [
  { effect: 'wake-up', at: 0.9 },
  { effect: 'yawn', at: 2.55 },
];

export const WAKE_FACES: readonly LogoFaceCue[] = [
  { face: 'zz', at: 0 },
  { face: 'yawn', at: 2.55 },
  { face: 'open', at: 3.4 },
];

export const WAKE_SUN_FACES: readonly FaceCue<SunFace>[] = [{ face: 'happy', at: 0 }];

const TITLE_POSE = 'translate(0px, 0px) scale(1)';

const bedPose = (geometry: TitleGeometry): string =>
  `translate(0px, ${String(geometry.bedLift)}px) scale(${String(geometry.bedScale)})`;

const nightGoes = (): readonly TitleCurve[] => [
  fade('moon', [
    [0.8, '1'],
    [1.6, '0'],
  ]),
  fade('stars', [
    [0, '0.4'],
    [1.2, '0'],
  ]),
  fade('sky-dawn', [
    [0.6, '1'],
    [2.2, '0'],
  ]),
  fade('sky-day', [
    [0.6, '0'],
    [2.2, '1'],
  ]),
];

const wakeSun = (): readonly TitleCurve[] => [
  move('sun', [
    [0.8, 'translate(-150px, 300px)'],
    [1.6, 'translate(-130px, 150px)', EASE.sine],
    [2.6, 'translate(0px, 0px)', EASE.out],
  ]),
  fade('sun', [
    [3.4, '1'],
    [4.2, '0'],
  ]),
];

const wakeTitle = (geometry: TitleGeometry): readonly TitleCurve[] => [
  move('blanket', [
    [1.2, 'translateY(0%)'],
    [2.4, 'translateY(110%)', EASE.inOut],
  ]),
  fade('mats', [
    [1.8, '0'],
    [2.4, '1'],
  ]),
  fade('book', [
    [3.4, '0'],
    [4.0, '1'],
  ]),
  move('logo', [
    [3.4, bedPose(geometry)],
    [4.2, TITLE_POSE, EASE.inOut],
  ]),
  move('logo-body', [
    [2.55, 'scale(1, 1)'],
    [2.9, 'scale(0.95, 1.06)', EASE.out],
    [3.4, 'scale(1, 1)', EASE.out],
  ]),
];

const wakeGo = (): readonly TitleCurve[] => [
  fade('go', [
    [3.8, '0'],
    [4.0, '1'],
  ]),
  move('go', [
    [3.8, 'scale(0)', EASE.out],
    [4.2, 'scale(1.08)', EASE.out],
    [4.4, 'scale(1)'],
  ]),
  {
    part: 'go',
    prop: 'transform',
    keys: [
      [4.4, 'scale(1)'],
      [5.0, 'scale(1.06)', EASE.sine],
      [5.6, 'scale(1)', EASE.sine],
    ],
    loop: true,
    fill: 'none',
  },
];

const wakeNormal = (geometry: TitleGeometry): readonly TitleCurve[] => [
  move('moon', [
    [0, 'translate(0px, 60px)'],
    [1.6, 'translate(130px, 120px)', EASE.inOut],
  ]),
  ...nightGoes(),
  ...wakeSun(),
  ...wakeTitle(geometry),
  ...wakeGo(),
];

const wakeReduced = (geometry: TitleGeometry): readonly TitleCurve[] => [
  ...nightGoes(),
  fade('sun', [
    [0.8, '0'],
    [1.6, '1'],
    [3.4, '1'],
    [4.2, '0'],
  ]),
  fade('blanket', [
    [1.2, '1'],
    [2.4, '0'],
  ]),
  fade('mats', [
    [1.8, '0'],
    [2.4, '1'],
  ]),
  fade('book', [
    [3.4, '0'],
    [4.0, '1'],
  ]),
  fade('logo', [
    [0, '1'],
    [3.4, '1'],
    [3.7, '0'],
    [3.8, '0'],
    [4.2, '1'],
  ]),
  move('logo', [
    [0, bedPose(geometry)],
    [3.4, bedPose(geometry)],
    [3.7, bedPose(geometry)],
    [3.8, TITLE_POSE],
    [4.2, TITLE_POSE],
  ]),
  fade('go', [
    [3.8, '0'],
    [4.0, '1'],
  ]),
];

export const wakePlan = (geometry: TitleGeometry, reduce: boolean): readonly TitleCurve[] =>
  reduce ? wakeReduced(geometry) : wakeNormal(geometry);
