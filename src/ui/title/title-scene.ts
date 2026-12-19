// The DOM side of the night scenes (./TitleStage.tsx): it measures the real title box, sets the places of the
// blanket, the sun, the moon, and the "Z" shapes, and plays the curves and the logo faces.

import { playFaces, playKeys } from '../motion';
import { EXIT_AT, GOODBYE_FACES, GOODBYE_SUN_FACES, goodbyePlan } from './goodbye-motion';
import { playLogoFaces } from './logo';
import { placeAndExit, placeRound } from './loop';
import { titleGeometry } from './title-geometry';
import { nightPlan } from './title-motion';
import { WAKE_FACES, WAKE_SUN_FACES, wakePlan } from './wake-motion';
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
export const applyTitleGeometry = (root: HTMLElement, title: HTMLElement): TitleGeometry => {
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
  root.style.setProperty(
    '--bed-transform',
    `translate(0px, ${String(geometry.bedLift)}px) scale(${String(geometry.bedScale)})`
  );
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

type GoodbyeSetup = {
  readonly root: HTMLElement;
  readonly stage: HTMLElement | undefined;
  readonly geometry: TitleGeometry;
  readonly reduce: boolean;
};

const playGoodbye = ({ root, stage, geometry, reduce }: GoodbyeSetup): readonly (() => void)[] => {
  playLogoFaces(root, GOODBYE_FACES, reduce);
  playFaces(root, { selector: '.sun-face', sequence: GOODBYE_SUN_FACES, reduce });
  const bottom = stage ? root.getBoundingClientRect().bottom - stage.getBoundingClientRect().top : 0;
  const tiles = stage ? (reduce ? placeRound(stage) : placeAndExit(stage, EXIT_AT * 1000, bottom)) : undefined;
  const curves = playTitleCurves(root, goodbyePlan(geometry, reduce));
  return tiles ? [tiles, curves] : [curves];
};

const playWake = ({
  root,
  geometry,
  reduce,
}: Pick<GoodbyeSetup, 'root' | 'geometry' | 'reduce'>): readonly (() => void)[] => {
  playLogoFaces(root, WAKE_FACES, reduce);
  playFaces(root, { selector: '.sun-face', sequence: WAKE_SUN_FACES, reduce });
  return [playTitleCurves(root, wakePlan(geometry, reduce))];
};

export type TitleStageMode = 'goodbye' | 'night' | 'wake';

type StageStart = {
  readonly mode: TitleStageMode;
  readonly reduce: boolean;
  readonly onShown?: (() => void) | undefined;
};

/** Starts the motion of the stage after mount. Gives the function that stops it. */
export const startTitleStage = (root: HTMLElement, stage: HTMLElement | undefined, start: StageStart): (() => void) => {
  const title = root.querySelector<HTMLElement>('.title');
  if (!title) {
    return () => undefined;
  }
  const geometry = applyTitleGeometry(root, title);
  const stops =
    start.mode === 'goodbye'
      ? [...playGoodbye({ root, stage, geometry, reduce: start.reduce })]
      : start.mode === 'wake'
        ? [...playWake({ root, geometry, reduce: start.reduce })]
        : [playTitleCurves(root, nightPlan(start.reduce))];
  start.onShown?.();
  return () => {
    for (const stop of stops) {
      stop();
    }
  };
};
