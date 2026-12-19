// The shared timeline of the night scenes (play-sessions spec, "Mapping": night title, first light; sleepy pile
// prototype: night(), setNight(), zzzLoop(), breathe()): the curve and part types, the Z shapes and breathing loops,
// and the first light. The goodbye timeline is in ./goodbye-motion.ts and the wake-up timeline in ./wake-motion.ts.
// Each curve is on the scene clock in seconds. Reduced motion: every timed move becomes a fade, the faces cross-fade,
// and the loops stop.

import { EASE } from '../motion';
import type { Key } from '../motion';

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

/** The moon low over the sky, and at its place on the title. */
export const MOON_LOW = 'translate(0px, 60px)';
export const MOON_HOME = 'translate(0px, 0px)';

/** The stars of the first light, and the sun path off the left edge of the title. */
export const STARS_DIM = '0.4';
export const SUN_SET_PATH = {
  place: 'translate(0px, 0px)',
  bend: 'translate(-130px, 150px)',
  out: 'translate(-150px, 300px)',
} as const;

export type JumpWindow = {
  /** The fade-out of the part: the start and the end, where the move starts. */
  readonly out: readonly [number, number];
  /** The fade-in of the part: the start, where the move ends, and the end. */
  readonly back: readonly [number, number];
};

/** Fades a part out, moves it while it is hidden, and fades it back in with one key list per property. */
export const jumpFade = (
  part: TitlePart,
  { from, to }: { readonly from: string; readonly to: string },
  { out, back }: JumpWindow
): readonly TitleCurve[] => [
  fade(part, [
    [out[0], '1'],
    [out[1], '0'],
    [back[0], '0'],
    [back[1], '1'],
  ]),
  move(part, [
    [out[0], from],
    [out[1], from],
    [back[0], to],
    [back[1], to],
  ]),
];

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
    [t0, 'scale(1, 1)', EASE.sine],
    [t0 + 1.6, 'scale(1.01, 1.03)', EASE.sine],
    [t0 + 3.2, 'scale(1, 1)'],
  ],
  loop: true,
});

export const nightPlan = (reduce: boolean, zzzOffset = 0): readonly TitleCurve[] =>
  reduce ? [] : [...zzzAt(zzzOffset), breatheAt(0)];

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
  return [...common, ...jumpFade('moon', { from: moonFrom, to: moonTo }, { out: [0, 0.99], back: [1.01, 2] })];
};
