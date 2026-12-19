import { createSignal, onSettled, Show } from 'solid-js';
import { canceled, EASE, playKeys } from '../motion';
import { Logo } from './logo';
import { placeRound } from './loop';
import { TITLE_TO_NIGHT_SEC } from './title-motion';
import { TitleLayout, TitleStageContent } from './TitleLayout';
import type { JSX } from '@solidjs/web';

// The cross-fade from the title to the night title (play-sessions spec, "Title to night"): when the title turns
// asleep with no goodbye (the day budget is used, or the stop time passed), the night title fades in over the picture
// of the title in 2 s, with no sound. The picture has the logo, the book, the full round of tiles, and the go button,
// with no taps, no loop, and no safe point; it goes away at the end of the fade. The night title is the child. Reduced
// motion gives the same fade.

const TitlePicture = (): JSX.Element => {
  let stage: HTMLElement | undefined;
  onSettled(() => {
    if (!stage) {
      return undefined;
    }
    return placeRound(stage);
  });
  return (
    <div class="title-safe">
      <TitleLayout
        logo={<Logo blink={false} />}
        onOpenBook={() => undefined}
        onGo={() => undefined}
        stage={<TitleStageContent />}
        stageRef={(el) => {
          stage = el;
        }}
      />
    </div>
  );
};

export const TitleToNight = (props: { readonly children: JSX.Element }): JSX.Element => {
  const [faded, setFaded] = createSignal(false);
  let night: HTMLDivElement | undefined;
  onSettled(() => {
    if (!night) {
      return undefined;
    }
    const fade = playKeys(night, 'opacity', [
      [0, '0', EASE.inOut],
      [TITLE_TO_NIGHT_SEC, '1'],
    ]);
    fade?.finished.then(() => setFaded(true), canceled);
    return () => fade?.cancel();
  });
  return (
    <div class="title-to-night">
      <Show when={!faded()}>
        <div class="title-to-night-title" aria-hidden="true">
          <TitlePicture />
        </div>
      </Show>
      <div
        class="title-to-night-night"
        ref={(el) => {
          night = el;
        }}
      >
        {props.children}
      </div>
    </div>
  );
};
