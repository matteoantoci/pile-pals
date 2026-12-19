import { canceled, translate3d } from '../motion';
import { enter, EXIT_STAGGER_MS, HOLD_MS, leave, palsOf } from './round';
import type { Pal } from './round';

// The loop of the title scene (spec Module 10). In each round, 9 pals hop in from the left edge and fall into 3
// small piles; after a pause they jump off the bottom edge, and the next round starts. The round mechanics and the
// exit motion are in ./round.ts. The goodbye scene places a full round at once and exits it with the same motion.

const finished = (animations: readonly Animation[]): Promise<unknown> =>
  Promise.all(animations.map((animation) => animation.finished));

/** Plays one round. Resolves true when the round played to its end. */
const playRound = async (stage: HTMLElement, layer: HTMLElement): Promise<boolean> => {
  const pals = palsOf(stage, layer);
  if (pals.length === 0) {
    return false;
  }
  await finished(pals.map(enter));
  const bottom = stage.clientHeight;
  await finished(pals.map((pal) => leave(pal, bottom, HOLD_MS + pal.order * EXIT_STAGGER_MS)));
  layer.replaceChildren();
  return true;
};

/** Places a full round on the mats at once, with no hop-in and no tap sound. */
const mountRound = (stage: HTMLElement): { readonly layer: HTMLElement; readonly pals: readonly Pal[] } | undefined => {
  const layer = stage.querySelector<HTMLElement>('.title-pals');
  if (!layer) {
    return undefined;
  }
  const pals = palsOf(stage, layer, false);
  for (const pal of pals) {
    pal.el.style.setProperty('transform', translate3d(pal.place));
  }
  return { layer, pals };
};

/** Places a full round on the mats at once. Gives the function that removes it. */
export const placeRound = (stage: HTMLElement): (() => void) => {
  const round = mountRound(stage);
  return () => {
    round?.layer.replaceChildren();
  };
};

/** Jumps a full round off the bottom edge after `startDelayMs`, top pals first. Gives the stop function. */
export const placeAndExit = (stage: HTMLElement, startDelayMs: number, bottom: number): (() => void) => {
  const round = mountRound(stage);
  if (!round) {
    return () => undefined;
  }
  const last = round.pals.length - 1;
  const animations = round.pals.map((pal) => {
    const animation = leave(pal, bottom, startDelayMs + (last - pal.order) * EXIT_STAGGER_MS);
    animation.finished.then(() => pal.el.remove(), canceled);
    return animation;
  });
  return () => {
    for (const animation of animations) {
      animation.cancel();
    }
    round.layer.replaceChildren();
  };
};

/**
 * Starts the loop of the title scene in `stage`. The stage holds the `.title-pile` mats and the `.title-pals`
 * layer. Returns the function that stops the loop and removes the pals.
 */
export const runTitleLoop = (stage: HTMLElement): (() => void) => {
  const layer = stage.querySelector<HTMLElement>('.title-pals');
  let running = true;
  const next = (played: boolean): void => {
    if (running && played && layer) {
      playRound(stage, layer).then(next, canceled);
    }
  };
  next(true);
  return () => {
    running = false;
    for (const animation of stage.getAnimations({ subtree: true })) {
      animation.cancel();
    }
    layer?.replaceChildren();
  };
};
