// The face changes of the logo and the sun (play-sessions spec): each face shows from its time until the next
// face, and the 2 faces of a change cross-fade. A face change is a 0.08 s cut, or a 0.3 s cross-fade with reduced
// motion. The elements are the face groups of the stack: each has `data-face` with its name and its own opacity.

import { playKeys } from './keys';
import type { Key } from './keys';

/** One face of a sequence, and the time in seconds after the scene start when it shows. */
export type FaceCue<F extends string = string> = { readonly face: F; readonly at: number };

/** The time of a face change in seconds: a 0.08 s cut, or a 0.3 s cross-fade with reduced motion. */
export const faceChangeSec = (reduce: boolean): number => (reduce ? 0.3 : 0.08);

/** The opacity keys of one face of a sequence. A face that is not in the sequence stays hidden. */
export const faceKeysFor = (face: string, sequence: readonly FaceCue[], fade: number): readonly Key[] => {
  const first = sequence[0]?.face;
  const keys: Key[] = [[0, face === first ? '1' : '0']];
  sequence.slice(1).forEach((cue, offset) => {
    const prev = sequence[offset]?.face;
    if (face === cue.face) {
      keys.push([cue.at - fade, '0'], [cue.at, '1']);
    }
    if (face === prev) {
      keys.push([cue.at - fade, '1'], [cue.at, '0']);
    }
  });
  return keys;
};

const setFace = (el: Element, keys: readonly Key[]): Animation | undefined => {
  for (const animation of el.getAnimations()) {
    animation.cancel();
  }
  const [only] = keys;
  if (keys.length === 1 && only) {
    el.setAttribute('style', `opacity:${only[1]}`);
    return undefined;
  }
  return playKeys(el, 'opacity', keys);
};

/** Plays a face sequence on the `selector` elements under `root` (for example `.logo-face`, `.sun-face`). */
export const playFaces = (
  root: ParentNode,
  {
    selector,
    sequence,
    reduce = false,
  }: { readonly selector: string; readonly sequence: readonly FaceCue[]; readonly reduce?: boolean }
): Animation[] => {
  if (sequence.length === 0) {
    return [];
  }
  const fade = faceChangeSec(reduce);
  return Array.from(root.querySelectorAll(selector), (el) =>
    setFace(el, faceKeysFor(el.getAttribute('data-face') ?? '', sequence, fade))
  ).filter((animation): animation is Animation => animation !== undefined);
};
