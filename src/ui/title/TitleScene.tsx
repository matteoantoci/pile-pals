import { createSignal, onSettled, Show } from 'solid-js';
import { ParentCheck } from '../parent/ParentCheck';
import { Logo } from './logo';
import { runTitleLoop } from './loop';
import { watchSafePoint } from './safe-point';
import { TitleLayout, TitleStageContent } from './TitleLayout';
import type { JSX } from '@solidjs/web';

// The title scene (spec Module 10): the logo, the pals that hop and fall into 3 small piles, and the green
// go button. The scene waits for the Child: nothing starts the level but the go button.
// Before the first touch, the scene is a safe point for an app update (spec Module 9). The first touch also
// unlocks the audio: src/sound listens to the first pointer events on the document.
// A 3-second hold on the logo shows the parent check (spec Module 11).

export type TitleProps = {
  /** The go button: start the level. */
  readonly onGo: () => void;
  /** The book icon: open the sticker book. */
  readonly onOpenBook: () => void;
  /** The parent check is passed: open the parent area. */
  readonly onParent: () => void;
};

export const TitleScene = (props: TitleProps): JSX.Element => {
  let stage: HTMLElement | undefined;
  const [checking, setChecking] = createSignal(false);
  onSettled(() => {
    const stopSafePoint = watchSafePoint();
    const stopLoop = stage ? runTitleLoop(stage) : undefined;
    return () => {
      stopSafePoint();
      stopLoop?.();
    };
  });
  return (
    <TitleLayout
      logo={<Logo onHold={() => setChecking(true)} />}
      onOpenBook={() => props.onOpenBook()}
      onGo={() => props.onGo()}
      stage={<TitleStageContent />}
      stageRef={(el) => {
        stage = el;
      }}
    >
      <Show when={checking()}>
        <ParentCheck onPass={() => props.onParent()} onClose={() => setChecking(false)} />
      </Show>
    </TitleLayout>
  );
};
