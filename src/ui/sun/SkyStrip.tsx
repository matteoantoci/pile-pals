import { onSettled, untrack } from 'solid-js';
import { playSessionSounds } from '../../sound';
import { Logo } from '../title/logo';
import { playStep } from './sky-motion';
import { Sun } from './Sun';
import {
  LOGO_STAGE_FACE,
  logoFaces,
  RAYS,
  stepSounds,
  SUN_COLORS,
  SUN_PLACES,
  SUN_STAGE_FACE,
  sunFaces,
} from './sun-step';
import type { SunStage, SunStep } from '../../model';
import type { SunFace, SunPlace } from './sun-step';
import type { JSX } from '@solidjs/web';

// The sky strip at the top of the sticker page (play-sessions spec, "Mapping": "Song list"; sleepy pile
// prototype): the sky colours of the stage, a green hill at the bottom, the sun on the right, and the small logo on
// the left. Day: open eyes and a happy sun with rays. Afternoon: heavy lids and a calm sun with weaker rays.
// Sunset: asleep logo and a droopy sun half behind the hill, with no rays. With a step, the strip plays it one time
// from 0.5 s to 3.1 s (./sky-motion.ts). A restored page shows its stage with no step and no sound on the first
// frame. The strip takes no taps, so the sticker stays draggable and the green arrow stays tappable during the step.

const placeStyle = (portrait: SunPlace, landscape: SunPlace): string =>
  `--px:${String(portrait.x)};--py:${String(portrait.y)}px;--pd:${String(portrait.d)}px;` +
  `--lx:${String(landscape.x)};--ly:${String(landscape.y)}px;--ld:${String(landscape.d)}px;`;

const Sky = (props: { readonly stage: SunStage; readonly from?: boolean }): JSX.Element => (
  <div class={`sky sky-${props.stage}${props.from === true ? ' sky-from' : ''}`} />
);

const Hills = (): JSX.Element => (
  <svg class="sky-hills" viewBox="0 0 390 44" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 44 V30 C70 24 140 22 200 24 S330 16 390 14 V44Z" fill="#0a6a31" />
    <path d="M0 44 V35 C80 30 170 36 260 33 S360 30 390 31 V44Z" fill="#08813a" />
  </svg>
);

const StripSun = (props: {
  readonly stage: SunStage;
  /** The stage the sun moves to in a step: the disc under the old colour. */
  readonly toStage?: SunStage;
  readonly faces: readonly SunFace[];
  readonly class?: string;
}): JSX.Element => (
  <Sun
    class={props.class ? `sky-sun ${props.class}` : 'sky-sun'}
    faces={props.faces}
    color={SUN_COLORS[props.toStage ?? props.stage]}
    fromColor={props.toStage ? SUN_COLORS[props.stage] : undefined}
    rays={RAYS[props.stage]}
    style={placeStyle(SUN_PLACES.portrait[props.stage], SUN_PLACES.landscape[props.stage])}
  />
);

export type SkyStripProps = {
  /** The stage that the sticker page shows. */
  readonly stage: SunStage;
  /** The step that plays one time when the page opens, or null. */
  readonly step: SunStep | null;
  /** Reduced motion: fades only, and the sun does not move. */
  readonly reduce: boolean;
};

export const SkyStrip = (props: SkyStripProps): JSX.Element => {
  let strip: HTMLDivElement | undefined;
  const captured = untrack(() => ({
    stage: props.stage,
    step: document.documentElement.dataset['restoring'] !== undefined ? null : props.step,
    reduce: props.reduce,
  }));
  const { stage, step, reduce } = captured;
  const logoFace = step ? (logoFaces(step)[0]?.face ?? LOGO_STAGE_FACE[stage]) : LOGO_STAGE_FACE[stage];
  onSettled(() => {
    if (!step || !strip) {
      return undefined;
    }
    playStep(strip, step, reduce);
    const stopSounds = playSessionSounds(stepSounds(step));
    return () => {
      stopSounds();
      for (const animation of strip?.getAnimations({ subtree: true }) ?? []) {
        animation.cancel();
      }
    };
  });
  return (
    <div
      class="sky-strip"
      aria-hidden="true"
      ref={(el) => {
        strip = el;
      }}
    >
      <Sky stage={stage} />
      {step ? <Sky stage={step.from} from /> : null}
      {step && reduce ? (
        <>
          <StripSun stage={step.from} faces={[SUN_STAGE_FACE[step.from]]} class="sky-sun-old" />
          <StripSun stage={step.to} faces={[SUN_STAGE_FACE[step.to]]} class="sky-sun-new" />
        </>
      ) : step ? (
        <StripSun stage={step.from} toStage={step.to} faces={sunFaces(step).map(({ face }) => face)} />
      ) : (
        <StripSun stage={stage} faces={[SUN_STAGE_FACE[stage]]} />
      )}
      <Hills />
      <Logo class="sky-logo" face={logoFace} blink={false} />
    </div>
  );
};
