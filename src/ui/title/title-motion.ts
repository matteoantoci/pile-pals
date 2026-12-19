// The shared timeline of the night scenes (play-sessions spec, "Mapping": night title, first light; sleepy pile
// prototype: night(), setNight(), zzzLoop(), breathe()): the curve and part types, the Z shapes and breathing loops,
// and the first light. The goodbye timeline is in ./goodbye-motion.ts. Each curve is on the scene clock in seconds.
// Reduced motion: every timed move becomes a fade, the faces cross-fade, and the loops stop.

import { EASE } from '../motion/keys';
import type { Key } from '../motion/keys';

export const TITLE_TO_NIGHT_SEC = 2;

export type TitlePart =
  | 'sky-day'
  | 'sky-dusk'
  | 'sky-night'
  | 'sky-dawn'
  | 'stars'
  | 'sun'
  | 'moon'
  | 'logo'
  | 'logo-body'
  | 'book'
  | 'mats'
  | 'tiles'
  | 'go'
  | 'blanket'
  | 'zzz-1'
  | 'zzz-2';

export type TitleCurve = {
  readonly part: TitlePart;
  readonly prop: 'opacity' | 'transform';
  readonly keys: readonly Key[];
  readonly loop?: boolean;
  /** The fill of a loop that starts later: 'none' keeps the element free before its delay. */
  readonly fill?: 'none';
};

export const fade = (part: TitlePart, keys: readonly Key[]): TitleCurve => ({ part, prop: 'opacity', keys });
export const move = (part: TitlePart, keys: readonly Key[]): TitleCurve => ({ part, prop: 'transform', keys });

export const zzzAt = (t0: number): readonly TitleCurve[] => [
  {
    part: 'zzz-1',
    prop: 'transform',
    keys: [
      [t0, 'translate(0px, 10px)'],
      [t0 + 2.2, 'translate(14px, -22px)'],
    ],
    loop: true,
  },
  {
    part: 'zzz-1',
    prop: 'opacity',
    keys: [
      [t0, '0'],
      [t0 + 0.4, '1'],
      [t0 + 1.8, '1'],
      [t0 + 2.2, '0'],
    ],
    loop: true,
  },
  {
    part: 'zzz-2',
    prop: 'transform',
    keys: [
      [t0 + 1.1, 'translate(0px, 10px)'],
      [t0 + 3.3, 'translate(14px, -22px)'],
    ],
    loop: true,
  },
  {
    part: 'zzz-2',
    prop: 'opacity',
    keys: [
      [t0 + 1.1, '0'],
      [t0 + 1.5, '1'],
      [t0 + 2.9, '1'],
      [t0 + 3.3, '0'],
    ],
    loop: true,
  },
];

export const breatheAt = (t0: number): TitleCurve => ({
  part: 'logo-body',
  prop: 'transform',
  keys: [
    [t0, 'scale(1, 1)'],
    [t0 + 1.6, 'scale(1.01, 1.03)', EASE.sine],
    [t0 + 3.2, 'scale(1, 1)', EASE.sine],
  ],
  loop: true,
});

export const nightPlan = (reduce: boolean): readonly TitleCurve[] => (reduce ? [] : [...zzzAt(0), breatheAt(0)]);

export const firstLightPlan = (over: boolean, reduce: boolean): readonly TitleCurve[] => {
  const from = over ? '1' : '0';
  const to = over ? '0' : '1';
  const starsFrom = over ? '1' : '0.4';
  const starsTo = over ? '0.4' : '1';
  const moonFrom = over ? 'translate(0px, 0px)' : 'translate(0px, 60px)';
  const moonTo = over ? 'translate(0px, 60px)' : 'translate(0px, 0px)';
  const common: TitleCurve[] = [
    fade('sky-night', [
      [0, from],
      [2, to],
    ]),
    fade('sky-dawn', [
      [0, to],
      [2, from],
    ]),
    fade('stars', [
      [0, starsFrom],
      [2, starsTo],
    ]),
  ];
  if (!reduce) {
    return [
      ...common,
      move('moon', [
        [0, moonFrom],
        [2, moonTo],
      ]),
    ];
  }
  return [
    ...common,
    fade('moon', [
      [0, '1'],
      [1, '0'],
      [2, '1'],
    ]),
    move('moon', [
      [0, moonFrom],
      [0.99, moonFrom],
      [1.01, moonTo],
      [2, moonTo],
    ]),
  ];
};
