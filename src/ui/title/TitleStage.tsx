import { createEffect, onCleanup, onSettled, Show } from 'solid-js';
import { Sun } from '../sun/Sun';
import { SUN_COLORS } from '../sun/sun-step';
import { GOODBYE_SUN_FACES } from './goodbye-motion';
import { Logo } from './logo';
import { firstLightPlan } from './title-motion';
import { TitleBlanket, TitleMoon, TitleStars } from './title-parts';
import { playTitleCurves, STAGE, startTitleStage } from './title-scene';
import { TitleLayout, TitleStageContent } from './TitleLayout';
import type { TitleStageMode } from './title-scene';
import type { JSX } from '@solidjs/web';

// The real title layout during the goodbye scene, the night title, first light, and the wake-up scene (play-sessions
// spec, "Mapping": goodbye, night title, first light, wake-up scene; sleepy pile prototype). The stage fills the
// screen with the sky layers, the stars, the sun of the goodbye and the wake-up, the moon, the real title inside the
// safe areas, the full-width blanket, and the "Z" shapes. It plays the timeline of its STAGE row on mount, and the
// first light transition when `restTimeOver` changes while the night title shows. The parent check, the safe point,
// the sounds, and the timers belong to ./GoodbyeScene.tsx, ./NightTitle.tsx, and ./WakeScene.tsx.

export type TitleStageProps = {
  readonly mode: 'goodbye' | 'night' | 'wake';
  readonly reduce: boolean;
  readonly restTimeOver?: boolean | undefined;
  /** The start of the Z shapes on the night title, in seconds from the mount: negative after the goodbye. */
  readonly zzzOffset?: number | undefined;
  readonly onLogoHold?: (() => void) | undefined;
  readonly onPointerUp?: (() => void) | undefined;
  /** The motion of the stage started (the session demo route uses it). */
  readonly onShown?: (() => void) | undefined;
  readonly children?: JSX.Element;
};

const TitleSky = (props: { readonly sun: boolean }): JSX.Element => (
  <>
    <div class="title-sky title-sky-day" data-part="sky-day" />
    <div class="title-sky title-sky-dusk" data-part="sky-dusk" />
    <div class="title-sky title-sky-night" data-part="sky-night" />
    <div class="title-sky title-sky-dawn" data-part="sky-dawn" />
    <TitleStars />
    <Show when={props.sun}>
      <Sun
        class="title-sun"
        faces={GOODBYE_SUN_FACES.map((cue) => cue.face)}
        color={SUN_COLORS.day}
        rays={1}
        style="--x:0;--y:calc(var(--title-top, 0px) + 76px);--d:56px;left:calc(var(--title-left, 0px) + 28px)"
      />
    </Show>
    <TitleMoon />
  </>
);

const TitleContent = (props: {
  readonly mode: TitleStageMode;
  readonly logo: JSX.Element;
  readonly stageRef: (el: HTMLElement) => void;
  readonly children?: JSX.Element;
}): JSX.Element => (
  <>
    <div class="title-safe">
      <TitleLayout
        logo={props.logo}
        onOpenBook={STAGE[props.mode].book ? () => undefined : undefined}
        onGo={STAGE[props.mode].go ? () => undefined : undefined}
        stage={STAGE[props.mode].mats ? <TitleStageContent /> : undefined}
        stageRef={props.stageRef}
      />
    </div>
    <TitleBlanket />
    <span class="title-zzz title-zzz-1" data-part="zzz-1" aria-hidden="true">
      Z
    </span>
    <span class="title-zzz title-zzz-2" data-part="zzz-2" aria-hidden="true">
      z
    </span>
    {props.children}
  </>
);

export const TitleStage = (props: TitleStageProps): JSX.Element => {
  let root: HTMLElement | undefined;
  let stage: HTMLElement | undefined;
  let stopLight: (() => void) | undefined;

  createEffect(
    () => props.restTimeOver ?? false,
    (over, before) => {
      if (!root || before === undefined || over === before) {
        return;
      }
      stopLight?.();
      stopLight = playTitleCurves(root, firstLightPlan(over, props.reduce));
    }
  );
  onCleanup(() => stopLight?.());

  const start = { mode: props.mode, reduce: props.reduce, zzzOffset: props.zzzOffset, onShown: props.onShown };
  onSettled(() => (root ? startTitleStage(root, stage, start) : undefined));

  return (
    <div
      class={[
        'title-scene',
        STAGE[props.mode].class,
        {
          'night-rest-time-over': props.mode === 'wake' || (props.mode === 'night' && (props.restTimeOver ?? false)),
          'title-reduce': props.reduce,
        },
      ]}
      ref={(el) => {
        root = el;
      }}
      onPointerUp={() => props.onPointerUp?.()}
    >
      <TitleSky sun={STAGE[props.mode].sun} />
      <TitleContent
        mode={props.mode}
        logo={<Logo blink={false} face={STAGE[props.mode].face} onHold={props.onLogoHold} />}
        stageRef={(el) => {
          stage = el;
        }}
      >
        {props.children}
      </TitleContent>
    </div>
  );
};
