import { onCleanup, onSettled } from 'solid-js';
import { playFaces } from '../motion';
import type { FaceCue } from '../motion';
import type { JSX } from '@solidjs/web';

// The logo of the game (spec Module 10): a pile of cards with eyes, and no text. It has the 4 faces of the sleepy
// pile prototype (open, half = heavy lids, yawn, zz = asleep) plus cheeks. `face` picks the shown face (open by
// default). The faces are a stack of `.logo-face` groups with `data-face`, so a scene animates a face sequence with
// `playLogoFaces`. The title keeps its blink on the open face. A 3-second hold on the logo opens the parent check
// (spec Module 11).

export type LogoFace = 'open' | 'half' | 'yawn' | 'zz';

export const LOGO_FACES: readonly LogoFace[] = ['open', 'half', 'yawn', 'zz'];

/** One face of a logo sequence, and the time in seconds after the scene start when it shows. */
export type LogoFaceCue = FaceCue<LogoFace>;

/** Plays a face sequence on a logo element: a 0.08 s cut, or a 0.3 s cross-fade with reduced motion. */
export const playLogoFaces = (root: ParentNode, sequence: readonly LogoFaceCue[], reduce = false): Animation[] =>
  playFaces(root, { selector: '.logo-face', sequence, reduce });

const BLINK_MS = 4200;
const BLINK: readonly Keyframe[] = [
  { transform: 'scale(1, 1)', offset: 0 },
  { transform: 'scale(1, 1)', offset: 0.93 },
  { transform: 'scale(1, 0.1)', offset: 0.965 },
  { transform: 'scale(1, 1)', offset: 1 },
];

/** A hold of this time on the logo opens the parent check. */
const HOLD_MS = 3000;

type Hold = {
  readonly down: JSX.EventHandler<SVGSVGElement, PointerEvent>;
  readonly stop: () => void;
};

/** The pointer handlers of the hold. A lift, a cancel, or a lost capture before HOLD_MS stops the hold. */
const holdOf = (onHold: () => void): Hold => {
  let timer: number | undefined;
  const stop = (): void => window.clearTimeout(timer);
  onCleanup(stop);
  const down: Hold['down'] = (event) => {
    stop();
    event.currentTarget.setPointerCapture(event.pointerId);
    timer = window.setTimeout(onHold, HOLD_MS);
  };
  return { down, stop };
};

/** The three cards of the pile, back to front. */
const Cards = (): JSX.Element => (
  <>
    <rect class="logo-card logo-card-back" x="18" y="26" width="64" height="86" rx="10" transform="rotate(-16 50 69)" />
    <rect
      class="logo-card logo-card-middle"
      x="50"
      y="22"
      width="64"
      height="86"
      rx="10"
      transform="rotate(14 82 65)"
    />
    <rect class="logo-card" x="34" y="14" width="64" height="86" rx="10" />
  </>
);

const LogoFaces = (props: { readonly face: () => LogoFace; readonly eyes: (el: SVGGElement) => void }): JSX.Element => (
  <>
    <g class="logo-face" data-face="open" style={{ opacity: props.face() === 'open' ? 1 : 0 }}>
      <g class="logo-eyes" ref={props.eyes}>
        <circle class="logo-eye" cx="54" cy="48" r="11" />
        <circle class="logo-eye" cx="78" cy="48" r="11" />
        <circle class="logo-pupil" cx="56" cy="50" r="5.5" />
        <circle class="logo-pupil" cx="80" cy="50" r="5.5" />
      </g>
    </g>
    <g class="logo-face" data-face="half" style={{ opacity: props.face() === 'half' ? 1 : 0 }}>
      <circle class="logo-eye" cx="54" cy="48" r="11" />
      <circle class="logo-eye" cx="78" cy="48" r="11" />
      <circle class="logo-pupil" cx="55" cy="52" r="5" />
      <circle class="logo-pupil" cx="79" cy="52" r="5" />
      <path class="logo-lid" d="M43 48 A11 11 0 0 1 65 48 Z" />
      <path class="logo-lid" d="M67 48 A11 11 0 0 1 89 48 Z" />
    </g>
    <g class="logo-face" data-face="yawn" style={{ opacity: props.face() === 'yawn' ? 1 : 0 }}>
      <path d="M45 47 q9 -7 18 0 M69 47 q9 -7 18 0" />
      <ellipse class="logo-mouth" cx="66" cy="66" rx="6" ry="8" />
      <ellipse class="logo-tongue" cx="66" cy="70" rx="3.5" ry="2" />
    </g>
    <g class="logo-face" data-face="zz" style={{ opacity: props.face() === 'zz' ? 1 : 0 }}>
      <path d="M45 47 q9 7 18 0 M69 47 q9 7 18 0" />
      <path d="M61 64 Q66 68 71 64" />
    </g>
  </>
);

export const Logo = (props: {
  readonly onHold?: (() => void) | undefined;
  readonly face?: LogoFace;
  readonly blink?: boolean;
  readonly class?: string;
  readonly ref?: (el: SVGSVGElement) => void;
}): JSX.Element => {
  const hold = props.onHold ? holdOf(() => props.onHold?.()) : undefined;
  let eyes: SVGGElement | undefined;
  onSettled(() => {
    if (props.blink === false || !eyes) {
      return undefined;
    }
    const blink = eyes.animate([...BLINK], { duration: BLINK_MS, iterations: Infinity, easing: 'linear' });
    return () => blink.cancel();
  });
  const face = (): LogoFace => props.face ?? 'open';
  return (
    <svg
      class={props.class ? `logo ${props.class}` : 'logo'}
      viewBox="0 0 132 120"
      role="img"
      aria-label="Pile Pals"
      onPointerDown={hold?.down}
      onPointerUp={hold?.stop}
      onPointerCancel={hold?.stop}
      onLostPointerCapture={hold?.stop}
      onContextMenu={(event) => event.preventDefault()}
      ref={(el) => props.ref?.(el)}
    >
      <g class="logo-body">
        <Cards />
        <ellipse class="logo-cheek" cx="46" cy="64" rx="5" ry="3" />
        <ellipse class="logo-cheek" cx="86" cy="64" rx="5" ry="3" />
        <LogoFaces
          face={face}
          eyes={(el) => {
            eyes = el;
          }}
        />
      </g>
    </svg>
  );
};
