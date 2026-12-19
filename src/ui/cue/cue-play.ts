// The motion of the last-level cue on its DOM parts (LastLevelCue.tsx), at the times of ./cue-motion.ts. Reduced
// motion keeps only the fade in and the fade out; the sun stays on the horizon, the rays keep their rest scale, and
// the pals and the logo stay still.

import { playKeys } from '../motion/keys';
import { cueFadeKeys, hopKeys, RAY_PULSE, rockKeys, SUN_SETTLE } from './cue-motion';
import type { Key } from './cue-motion';

/** Starts the motion of the cue, and gives the function that cancels it. */
export const playCue = (root: HTMLElement, reduce: boolean): (() => void) => {
  const animations: Animation[] = [];
  const add = (el: Element | null, prop: 'opacity' | 'transform', keys: readonly Key[]): void => {
    const animation = playKeys(el, prop, keys);
    if (animation) {
      animations.push(animation);
    }
  };
  add(root, 'opacity', cueFadeKeys(reduce));
  if (!reduce) {
    add(root.querySelector('.cue-sun'), 'transform', SUN_SETTLE);
    add(root.querySelector('.cue-sun .sun-rays'), 'transform', RAY_PULSE);
    add(root.querySelector('.cue-logo'), 'transform', rockKeys());
    const hops = hopKeys();
    root.querySelectorAll('.cue-pal').forEach((pal) => add(pal, 'transform', hops));
  }
  return () => {
    for (const animation of animations) {
      animation.cancel();
    }
  };
};
