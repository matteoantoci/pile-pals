// The DOM side of the night scenes (./TitleStage.tsx): it measures the real title box, sets the places of the
// blanket, the sun, the moon, and the "Z" shapes, and plays the curves and the logo faces.

import { playFaces, playKeys } from '../motion';
import { EXIT_AT, GOODBYE_FACES, GOODBYE_SUN_FACES, goodbyePlan } from './goodbye-motion';
import { playLogoFaces } from './logo';
import { placeAndExit, placeRound } from './loop';
import { bedPose, titleGeometry } from './title-geometry';
import { nightPlan } from './title-motion';
import { WAKE_FACES, WAKE_SUN_FACES, wakePlan } from './wake-motion';
import type { LogoFace } from './logo';
import type { TitleGeometry } from './title-geometry';
import type { TitleCurve, TitlePart } from './title-motion';

const SELECTORS: Readonly<Record<TitlePart, string>> = {
  'sky-day': '[data-part="sky-day"]',
  'sky-dusk': '[data-part="sky-dusk"]',
  'sky-night': '[data-part="sky-night"]',
  'sky-dawn': '[data-part="sky-dawn"]',
  stars: '[data-part="stars"]',
  sun: '.sun',
  moon: '[data-part="moon"]',
  logo: '.title .logo',
  'logo-body': '.logo-body',
  book: '.book-button',
  mats: '.title-pile',
  tiles: '.title-pal',
  go: '.go-button',
  blanket: '[data-part="blanket"]',
  'zzz-1': '[data-part="zzz-1"]',
  'zzz-2': '[data-part="zzz-2"]',
};

/** Sets the px variables of the scene from the box of the real title inside the safe areas. */
const applyTitleGeometry = (root: HTMLElement, title: HTMLElement): TitleGeometry => {
  const rootBox = root.getBoundingClientRect();
  const box = title.getBoundingClientRect();
  const geometry = titleGeometry(box.width, box.height);
  const top = box.top - rootBox.top;
  const left = box.left - rootBox.left;
  const set = (name: string, value: number): void => {
    root.style.setProperty(name, `${String(value)}px`);
  };
  set('--title-top', top);
  set('--title-left', left);
  root.style.setProperty('--bed-transform', bedPose(geometry));
  set('--blanket-top', top + geometry.blanketTop);
  set('--moon-left', left + geometry.width - 92);
  set('--moon-top', top + 84);
  set('--zzz-x1', left + geometry.width / 2 + 70);
  set('--zzz-y1', top + geometry.bedLift + 12);
  set('--zzz-x2', left + geometry.width / 2 + 90);
  set('--zzz-y2', top + geometry.bedLift - 8);
  return geometry;
};

/** Plays the curves on the parts under `root`. Gives the function that cancels them. */
export const playTitleCurves = (root: Element, curves: readonly TitleCurve[]): (() => void) => {
  const animations: Animation[] = [];
  for (const curve of curves) {
    root.querySelectorAll(SELECTORS[curve.part]).forEach((el) => {
      const animation = playKeys(el, curve.prop, curve.keys);
      if (animation && curve.loop) {
        animation.effect?.updateTiming({ iterations: Infinity });
      }
      if (animation && curve.fill) {
        animation.effect?.updateTiming({ fill: curve.fill });
      }
      if (animation) {
        animations.push(animation);
      }
    });
  }
  return () => {
    for (const animation of animations) {
      animation.cancel();
    }
  };
};

type StageSetup = {
  readonly root: HTMLElement;
  readonly stage: HTMLElement | undefined;
  readonly geometry: TitleGeometry;
  readonly reduce: boolean;
  readonly zzzOffset: number;
};

const playGoodbye = ({ root, stage, geometry, reduce }: StageSetup): readonly (() => void)[] => {
  playLogoFaces(root, GOODBYE_FACES, reduce);
  playFaces(root, { selector: '.sun-face', sequence: GOODBYE_SUN_FACES, reduce });
  const bottom = stage ? root.getBoundingClientRect().bottom - stage.getBoundingClientRect().top : 0;
  const tiles = stage ? (reduce ? placeRound(stage) : placeAndExit(stage, EXIT_AT * 1000, bottom)) : undefined;
  const curves = playTitleCurves(root, goodbyePlan(geometry, reduce));
  return tiles ? [tiles, curves] : [curves];
};

const playNight = ({ root, reduce, zzzOffset }: StageSetup): readonly (() => void)[] => [
  playTitleCurves(root, nightPlan(reduce, zzzOffset)),
];

const playWake = ({
  root,
  geometry,
  reduce,
}: Pick<StageSetup, 'root' | 'geometry' | 'reduce'>): readonly (() => void)[] => {
  playLogoFaces(root, WAKE_FACES, reduce);
  playFaces(root, { selector: '.sun-face', sequence: WAKE_SUN_FACES, reduce });
  return [playTitleCurves(root, wakePlan(geometry, reduce))];
};

export type TitleStageMode = 'goodbye' | 'night' | 'wake';

type StageSpec = {
  /** The class of the root. */
  readonly class: string;
  /** The sun of the stage shows. */
  readonly sun: boolean;
  /** The face of the logo. */
  readonly face: LogoFace;
  /** The book button shows. */
  readonly book: boolean;
  /** The go button shows. */
  readonly go: boolean;
  /** The mats and the layer of the pals show. */
  readonly mats: boolean;
  /** Starts the motion of the stage. */
  readonly play: (setup: StageSetup) => readonly (() => void)[];
};

export const STAGE: Readonly<Record<TitleStageMode, StageSpec>> = {
  goodbye: {
    class: 'goodbye-title',
    sun: true,
    face: 'open',
    book: true,
    go: false,
    mats: true,
    play: playGoodbye,
  },
  night: {
    class: 'night-title',
    sun: false,
    face: 'zz',
    book: false,
    go: false,
    mats: false,
    play: playNight,
  },
  wake: {
    class: 'wake-title',
    sun: true,
    face: 'zz',
    book: true,
    go: true,
    mats: true,
    play: playWake,
  },
};

type StageStart = {
  readonly mode: TitleStageMode;
  readonly reduce: boolean;
  /** The start of the Z shapes on the night title, in seconds from the mount: negative after the goodbye. */
  readonly zzzOffset?: number | undefined;
  readonly onShown?: (() => void) | undefined;
};

/** Starts the motion of the stage after mount. Gives the function that stops it. */
export const startTitleStage = (root: HTMLElement, stage: HTMLElement | undefined, start: StageStart): (() => void) => {
  const title = root.querySelector<HTMLElement>('.title');
  if (!title) {
    return () => undefined;
  }
  const geometry = applyTitleGeometry(root, title);
  const stops = STAGE[start.mode].play({
    root,
    stage,
    geometry,
    reduce: start.reduce,
    zzzOffset: start.zzzOffset ?? 0,
  });
  start.onShown?.();
  return () => {
    for (const stop of stops) {
      stop();
    }
  };
};
