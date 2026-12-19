import { createEffect, onCleanup, onSettled, Show } from 'solid-js';
import { Sun } from '../sun/Sun';
import { GOODBYE_SUN_FACES } from './goodbye-motion';
import { Logo } from './logo';
import { firstLightPlan } from './title-motion';
import { TitleBlanket, TitleMoon, TitleStars } from './title-parts';
import { playTitleCurves, startTitleStage } from './title-scene';
import { TitleLayout, TitleStageContent } from './TitleLayout';
import type { JSX } from '@solidjs/web';

// The real title layout during the goodbye scene and on the night title (play-sessions spec, "Mapping": goodbye,
// night title, first light; sleepy pile prototype). The stage fills the screen with the sky layers, the stars, the
// sun of the goodbye, the moon, the real title inside the safe areas, the full-width blanket, and the "Z" shapes.
// It plays the timeline of ./title-motion.ts on mount, and the first light transition when `restTimeOver` changes
// while the night title shows. The parent check, the safe point, the sounds, and the timers belong to
// ./GoodbyeScene.tsx and ./NightTitle.tsx.

export type TitleStageProps = {
  readonly mode: 'goodbye' | 'night' | 'wake';
  readonly reduce: boolean;
  readonly restTimeOver?: boolean | undefined;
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
        color="#ffd84a"
        rays={1}
        style="--x:0;--y:calc(var(--title-top, 0px) + 76px);--d:56px;left:calc(var(--title-left, 0px) + 28px)"
      />
    </Show>
    <TitleMoon />
  </>
);

const TitleContent = (props: {
  readonly mode: TitleStageProps['mode'];
  readonly logo: JSX.Element;
  readonly stageRef: (el: HTMLElement) => void;
  readonly children?: JSX.Element;
}): JSX.Element => (
  <>
    <div class="title-safe">
      <TitleLayout
        logo={props.logo}
        onOpenBook={props.mode === 'night' ? undefined : () => undefined}
        onGo={props.mode === 'wake' ? () => undefined : undefined}
        stage={props.mode === 'night' ? undefined : <TitleStageContent />}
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

  onSettled(() =>
    root ? startTitleStage(root, stage, { mode: props.mode, reduce: props.reduce, onShown: props.onShown }) : undefined
  );

  return (
    <div
      class={[
        'title-scene',
        props.mode === 'night' ? 'night-title' : props.mode === 'wake' ? 'wake-title' : 'goodbye-title',
        {
          'night-rest-time-over': props.mode === 'night' && (props.restTimeOver ?? false),
          'title-reduce': props.reduce,
        },
      ]}
      ref={(el) => {
        root = el;
      }}
      onPointerUp={() => props.onPointerUp?.()}
    >
      <TitleSky sun={props.mode !== 'night'} />
      <TitleContent
        mode={props.mode}
        logo={<Logo blink={false} face={props.mode === 'goodbye' ? 'open' : 'zz'} onHold={props.onLogoHold} />}
        stageRef={(el) => {
          stage = el;
        }}
      >
        {props.children}
      </TitleContent>
    </div>
  );
};
