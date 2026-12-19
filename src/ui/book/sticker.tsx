import { untrack } from 'solid-js';
import { palSize } from '../../model';
import { playPal } from '../../sound';
import { animationLimiter, wait } from '../celebration';
import { canceled, facePose, settle, stop } from '../motion';
import { animationUrl, stillUrl } from '../pictures';
import type { PlacedSticker, Sticker } from '../../model';
import type { JSX } from '@solidjs/web';

/** How long a sticker plays its animation loop after a tap. */
const PLAY_MS = 3000;

/** The small hop of a sticker at the start of its play: up, then back to rest. */
const HOP = [facePose({}), facePose({ y: -14, scale: 1.08 }), facePose({})].map((transform) => ({ transform }));

/** The picture of a sticker, and the play of its animation and its sound one time. */
export type Playable = {
  readonly picture: () => JSX.Element;
  /** `host` is the element that holds the picture. */
  readonly play: (host: HTMLElement) => void;
};

/**
 * Makes the picture of a sticker and its play. The play takes one slot of the app animation limit
 * (celebration/limits.ts) while the loop shows, so many taps never play more loops than the limit.
 */
export const playable = (sticker: Sticker): Playable => {
  const still = stillUrl(sticker.pal);
  const animated = animationUrl(sticker.pal) ?? still;
  let playing = false;
  const play = (host: HTMLElement): void => {
    if (playing) {
      return;
    }
    animationLimiter
      .run(async () => {
        playing = true;
        const img = host.querySelector<HTMLImageElement>('.sticker-img');
        // A new `src` starts the loop at frame 0, which is the still: the swap shows no jump.
        if (img) {
          img.src = animated;
        }
        playPal(sticker.pal, palSize(sticker.pal));
        if (img) {
          stop(img);
          settle(img, HOP, { duration: 400, easing: 'ease-out' });
        }
        await wait(PLAY_MS);
      })
      .finally(() => {
        playing = false;
        const img = host.querySelector<HTMLImageElement>('.sticker-img');
        if (img) {
          img.src = still;
        }
      })
      .catch(canceled);
  };
  const picture = (): JSX.Element => <img class="sticker-img" src={still} alt="" />;
  return { picture, play };
};

/** A sticker on a page, at its place. A tap plays its animation and its sound. With a `delay`, it plays by itself. */
export const PlacedView = (props: {
  readonly sticker: PlacedSticker;
  readonly delay?: number | undefined;
}): JSX.Element => {
  const sticker = untrack(() => props.sticker);
  const delay = untrack(() => props.delay);
  const { picture, play } = playable(sticker);
  return (
    <div
      class={['sticker', { gold: sticker.gold }]}
      style={{ left: `${String(sticker.at.x * 100)}%`, top: `${String(sticker.at.y * 100)}%` }}
      ref={(el) => {
        if (delay !== undefined) {
          wait(delay).then(() => play(el), canceled);
        }
      }}
      onPointerDown={(event) => play(event.currentTarget)}
    >
      {picture()}
    </div>
  );
};
