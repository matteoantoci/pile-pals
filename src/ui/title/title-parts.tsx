import { For } from 'solid-js';
import type { JSX } from '@solidjs/web';

// The drawn overlays of the night scenes (./TitleStage.tsx), as in the sleepy pile prototype: the stars, the moon,
// and the full-width blanket with its wavy top edge and small stars. The colours are in ./title.css.

/** The stars of the night sky, in % of the screen: [x, y, size in px]. */
const STARS: readonly (readonly [number, number, number])[] = [
  [6, 10, 3],
  [16, 34, 2],
  [24, 14, 2],
  [34, 44, 3],
  [42, 8, 2],
  [55, 26, 2],
  [63, 50, 3],
  [70, 16, 2],
  [86, 36, 2],
  [92, 58, 3],
  [10, 62, 2],
  [30, 72, 2],
  [48, 64, 3],
  [78, 72, 2],
  [96, 22, 2],
];

/** The small stars on the blanket: [x, y] in the blanket picture. */
const BLANKET_STARS: readonly (readonly [number, number])[] = [
  [40, 50],
  [92, 44],
  [146, 54],
  [200, 44],
  [252, 52],
  [306, 46],
];

export const TitleStars = (): JSX.Element => (
  <div class="title-stars" data-part="stars" aria-hidden="true">
    <For each={STARS}>
      {(star) => (
        <i
          style={{
            left: `${String(star[0])}%`,
            top: `${String(star[1] * 0.5)}%`,
            width: `${String(star[2])}px`,
            height: `${String(star[2])}px`,
          }}
        />
      )}
    </For>
  </div>
);

export const TitleMoon = (): JSX.Element => (
  <div class="title-moon" data-part="moon" aria-hidden="true">
    <svg viewBox="0 0 64 64">
      <defs>
        <mask id="title-moon-mask">
          <rect x="-10" y="-10" width="84" height="84" fill="#fff" />
          <circle cx="44" cy="22" r="21" fill="#000" />
        </mask>
      </defs>
      <circle cx="32" cy="32" r="26" fill="#f6f0c2" mask="url(#title-moon-mask)" />
    </svg>
  </div>
);

export const TitleBlanket = (): JSX.Element => (
  <div class="title-blanket" data-part="blanket" aria-hidden="true">
    <svg class="title-blanket-svg" viewBox="0 0 370 70" preserveAspectRatio="none">
      <path class="title-blanket-cloth" d="M6 71 V28 Q40 12 78 24 T155 22 T232 20 T308 24 T364 22 V71 Z" />
      <path class="title-blanket-edge" d="M6 28 Q40 12 78 24 T155 22 T232 20 T308 24 T364 22" />
      <For each={BLANKET_STARS}>
        {(star, index) => <circle cx={star[0]} cy={star[1]} r="3.5" fill={index() % 2 ? '#ffd84a' : '#c9c3ff'} />}
      </For>
    </svg>
    <div class="title-blanket-tail" />
  </div>
);
