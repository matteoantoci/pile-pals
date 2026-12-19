// The shared parts of the session motion: the key of a curve, the easings, and the one player that turns keys into
// a Web Animation. The sun step (src/ui/sun/sky-motion.ts), the logo faces (./faces.ts), and the session scenes
// use them. All times are in seconds from the start of the scene.

/** One key of a curve: the scene time in seconds, the value, and the easing to the next key (linear by default). */
export type Key<V = string> = readonly [at: number, value: V, easing?: string];

export const EASE = {
  out: 'cubic-bezier(0.22, 1, 0.36, 1)',
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  in: 'cubic-bezier(0.55, 0, 0.8, 0.4)',
  sine: 'cubic-bezier(0.37, 0, 0.63, 1)',
  set: 'cubic-bezier(0.45, 0, 0.75, 0.6)',
} as const;

/** A CSS property as a key of a Web Animation keyframe: `background-color` gives `backgroundColor`. A custom
 * property stays as it is. */
const keyOf = (prop: string): string =>
  prop.startsWith('--') ? prop : prop.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());

/**
 * Plays the keys of one property on an element as one Web Animation on the scene clock, and gives the animation.
 * Before the first key the first value holds, and after the last key the last value holds (fill both). Thus 2 curves
 * of one property never hide each other when they do not overlap. One key holds its value from its time on, for
 * example a pose. No element plays nothing.
 */
export const playKeys = (el: Element | null | undefined, prop: string, keys: readonly Key[]): Animation | undefined => {
  const start = keys[0]?.[0] ?? 0;
  const end = keys.at(-1)?.[0] ?? start;
  const duration = Math.max(1, (end - start) * 1000);
  const frames = keys.map(([at, value, easing]) => ({
    offset: Math.min(1, Math.max(0, ((at - start) * 1000) / duration)),
    [keyOf(prop)]: value,
    easing: easing ?? 'linear',
  }));
  // A Web Animation with one keyframe goes to the value under the animation at its end, so one key gets a second
  // keyframe with the same value.
  const [only] = frames;
  const held = frames.length === 1 && only ? [only, { ...only, offset: 1 }] : frames;
  return el?.animate(held, { delay: start * 1000, duration, fill: 'both' });
};
