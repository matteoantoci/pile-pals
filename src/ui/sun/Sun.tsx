import { For } from 'solid-js';
import type { SunFace } from './sun-step';
import type { JSX } from '@solidjs/web';

// The sun of the session scenes (play-sessions spec, "Mapping": "Sun step"; sleepy pile prototype): a glowing disc
// with 12 rays, cheeks, and the 5 faces of the prototype (happy, blink, calm, yawn, droopy). The root is absolute
// and takes its place and size from the CSS variables --x, --y, and --d. A scene animates the parts through their
// classes: .sun-rays and .sun-face with its data-face. The first face of `faces` shows, and the others wait at
// opacity 0.

const RAY_ANGLES = Array.from({ length: 12 }, (_, index) => ((index * 30 + 15) * Math.PI) / 180);

const Ray = (props: { readonly angle: number }): JSX.Element => (
  <line
    x1={(Math.cos(props.angle) * 44).toFixed(1)}
    y1={(Math.sin(props.angle) * 44).toFixed(1)}
    x2={(Math.cos(props.angle) * 54).toFixed(1)}
    y2={(Math.sin(props.angle) * 54).toFixed(1)}
  />
);

const FACES: Readonly<Record<SunFace, () => JSX.Element>> = {
  happy: () => (
    <>
      <ellipse class="sun-eye" cx="-11" cy="-4" rx="5.5" ry="6.5" style={{ stroke: 'none' }} />
      <circle class="sun-pupil" cx="-10.4" cy="-3.2" r="3.3" />
      <ellipse class="sun-eye" cx="11" cy="-4" rx="5.5" ry="6.5" style={{ stroke: 'none' }} />
      <circle class="sun-pupil" cx="11.6" cy="-3.2" r="3.3" />
      <path d="M-10 8 Q0 17 10 8" />
    </>
  ),
  calm: () => (
    <>
      <path d="M-17 -1 q6 -6.5 12 0 M5 -1 q6 -6.5 12 0" />
      <path d="M-6 8 Q0 15 6 8 Z" style={{ fill: '#1d1d1f' }} />
    </>
  ),
  blink: () => (
    <>
      <path d="M-17 -3 q6 6 12 0 M5 -3 q6 6 12 0" />
      <path d="M-10 8 Q0 17 10 8" />
    </>
  ),
  yawn: () => (
    <>
      <path d="M-17 -1 q6 -5 12 0 M5 -1 q6 -5 12 0" />
      <ellipse class="sun-mouth" cx="0" cy="11" rx="5" ry="7" />
    </>
  ),
  droopy: () => (
    <>
      <path d="M-17 -3 q6 6 12 0 M5 -3 q6 6 12 0" />
      <path d="M-7 9 Q0 15 7 9" />
    </>
  ),
};

export const Sun = (props: {
  readonly faces: readonly SunFace[];
  readonly color: string;
  /** The colour of the disc over `color` that a step fades out. */
  readonly fromColor?: string | undefined;
  readonly rays: number;
  readonly class?: string;
  readonly style?: string;
  readonly ref?: (el: HTMLDivElement) => void;
}): JSX.Element => (
  <div
    class={props.class ? `sun ${props.class}` : 'sun'}
    style={props.style}
    aria-hidden="true"
    ref={(el) => props.ref?.(el)}
  >
    <div class="sun-glow" />
    <svg class="sun-svg" viewBox="-64 -64 128 128">
      <g class="sun-rays" style={{ opacity: props.rays }}>
        <For each={RAY_ANGLES}>{(angle) => <Ray angle={angle} />}</For>
      </g>
      <circle class="sun-disc" r="36" fill={props.color} />
      {props.fromColor ? <circle class="sun-disc sun-disc-from" r="36" fill={props.fromColor} /> : undefined}
      <ellipse class="sun-cheek" cx="-20" cy="9" rx="5" ry="3" />
      <ellipse class="sun-cheek" cx="20" cy="9" rx="5" ry="3" />
      <For each={props.faces}>
        {(face, index) => (
          <g class="sun-face" data-face={face} style={{ opacity: index() === 0 ? 1 : 0 }}>
            {FACES[face]()}
          </g>
        )}
      </For>
    </svg>
  </div>
);
