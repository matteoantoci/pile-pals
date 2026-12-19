import { For, onSettled, untrack } from 'solid-js';
import { playSessionSounds } from '../../sound';
import { isReducedMotion } from '../motion';
import { stillUrl } from '../pictures';
import { Sun } from '../sun/Sun';
import { SUN_COLORS } from '../sun/sun-step';
import { Logo } from '../title/logo';
import { CUE_SOUNDS, CUE_TOTAL_SEC } from './cue-motion';
import { playCue } from './cue-play';
import type { PictureId } from '../../model';
import type { JSX } from '@solidjs/web';

// The last-level cue (play-sessions spec, "Load scene with the last-song cue"; sleepy pile prototype `cue()`): a
// full-screen sunset with the big sun on the horizon behind a green hill, the big logo with heavy lids that rocks
// above it, and 3 emoji pals that hop on the hill. The cue covers the board and takes every touch until it leaves
// (./cue.css). The tune plays through the session sound helper, and is cancelled when the cue ends early
// (./cue-motion.ts). Reduced motion: the cue fades in and out, and the rest stays still. The demo route uses the
// same component, with no `onDone`.

export const LastLevelCue = (props: {
  /** The 3 pictures on the hill (./cue-pals.ts). */
  readonly pals: readonly PictureId[];
  readonly reduce?: boolean;
  /** Runs when the cue has covered the board and faded out; omitted in the demo route. */
  readonly onDone?: () => void;
}): JSX.Element => {
  const pals = untrack(() => props.pals);
  const reduce = untrack(() => props.reduce ?? isReducedMotion());
  const onDone = untrack(() => props.onDone);
  let root: HTMLDivElement | undefined;
  onSettled(() => {
    if (!root) {
      return undefined;
    }
    const stopMotion = playCue(root, reduce);
    const stopSound = playSessionSounds(CUE_SOUNDS);
    const timer = onDone === undefined ? undefined : window.setTimeout(onDone, CUE_TOTAL_SEC * 1000);
    return () => {
      window.clearTimeout(timer);
      stopSound('cut');
      stopMotion();
    };
  });
  return (
    <div
      class={reduce ? 'last-level-cue cue-reduce' : 'last-level-cue'}
      aria-hidden="true"
      ref={(el) => {
        root = el;
      }}
    >
      <div class="cue-sky" />
      <Sun class="cue-sun" faces={['droopy']} color={SUN_COLORS.sunset} rays={1} />
      <svg class="cue-hills" viewBox="0 0 390 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 100 V40 C90 20 300 20 390 40 V100Z" fill="#0a6a31" />
      </svg>
      <Logo class="cue-logo" face="half" blink={false} />
      <For each={pals}>{(pal, at) => <img class={`cue-pal cue-pal-${String(at())}`} src={stillUrl(pal)} alt="" />}</For>
    </div>
  );
};
