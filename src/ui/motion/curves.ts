import { playKeys } from './keys';
import type { Key } from './keys';

/** One curve of a scene: the parts under the root, the property, the keys, and the loop and fill of the animation. */
export type Curve = {
  readonly selector: string;
  readonly prop: 'opacity' | 'transform';
  readonly keys: readonly Key[];
  /** Repeat the keys forever (true) or this many times. */
  readonly loop?: boolean | number | undefined;
  /** The fill of a loop that starts later: 'none' keeps the element free before its delay. */
  readonly fill?: 'none' | undefined;
};

/** Gives the function that cancels every animation of `animations`. */
export const stopAnimations =
  (animations: readonly Animation[]): (() => void) =>
  () => {
    for (const animation of animations) {
      animation.cancel();
    }
  };

const animatePart = (el: Element, curve: Curve, animations: Animation[]): void => {
  const animation = playKeys(el, curve.prop, curve.keys);
  if (!animation) {
    return;
  }
  if (curve.loop !== undefined && curve.loop !== false) {
    animation.effect?.updateTiming({ iterations: curve.loop === true ? Infinity : curve.loop });
  }
  if (curve.fill) {
    animation.effect?.updateTiming({ fill: curve.fill });
  }
  animations.push(animation);
};

/**
 * Plays the curves on the parts under `root`: a part that `root` itself matches, and its matching descendants.
 * A curve with `loop` repeats forever or for the given count of times. Gives the function that cancels the
 * animations.
 */
export const playCurves = (root: Element, curves: readonly Curve[]): (() => void) => {
  const animations: Animation[] = [];
  curves.forEach((curve) => {
    const parts = root.matches(curve.selector)
      ? [root, ...root.querySelectorAll(curve.selector)]
      : root.querySelectorAll(curve.selector);
    parts.forEach((el) => animatePart(el, curve, animations));
  });
  return stopAnimations(animations);
};
