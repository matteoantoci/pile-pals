import { createSignal, onSettled, Show } from 'solid-js';
import { NIGHT_ZZZ_OFFSET } from '../title/goodbye-motion';
import { GoodbyeScene } from '../title/GoodbyeScene';
import { NightTitle } from '../title/NightTitle';
import { TitleScene } from '../title/TitleScene';
import { TitleToNight } from '../title/TitleToNight';
import { WakeScene } from '../title/WakeScene';
import type { SessionController } from './controller';
import type { JSX } from '@solidjs/web';

// The title route: the goodbye scene after the last level, the night title while the pals sleep, the cross-fade when
// the title turns asleep with no goodbye, or the normal title. While the normal title shows, the session gets
// title-show at once and from its timer (play-sessions spec, "Title-show"). When title-show puts the pals to sleep,
// the route shows the night title through the 2 s cross-fade. A tap on the night title after the rest time, or Done
// after "Open a new session now", plays the wake-up scene, and the normal title shows after it. The goodbye scene and
// the wake-up scene have no safe point and no taps; the night title opens the safe point only after the goodbye scene
// ended.

type BaseTitleProps = {
  readonly session: SessionController;
  /** The go button: play the saved level, or level 1 of a new game. */
  readonly onGo: () => void;
  /** The book icon: open the sticker book. */
  readonly onOpenBook: () => void;
  /** The parent check is passed: open the parent area. */
  readonly onParent: () => void;
};

type TitleRouteProps = BaseTitleProps & {
  /** The green arrow or Home after the last level: play the goodbye scene before the night title. */
  readonly goodbye: boolean;
  readonly onGoodbyeDone: () => void;
  /** The wake-up scene shows: after a wake tap or the close of the parent area after "Open a new session now". */
  readonly waking: boolean;
  /** A tap on the night title: send wake-tap and show the wake-up scene when the pals wake. */
  readonly onWake: () => void;
  readonly onWakeDone: () => void;
};

/** The normal title: while it shows, the session applies the start conditions. */
const NormalTitle = (props: BaseTitleProps): JSX.Element => {
  onSettled(() => {
    props.session.title(true);
    return () => props.session.title(false);
  });
  return <TitleScene onGo={props.onGo} onOpenBook={props.onOpenBook} onParent={props.onParent} />;
};

const Night = (props: {
  readonly session: SessionController;
  readonly afterGoodbye: boolean;
  readonly onWake: () => void;
  readonly onParent: () => void;
}): JSX.Element => (
  <NightTitle
    restTimeOver={props.session.restTimeOver()}
    zzzOffset={props.afterGoodbye ? NIGHT_ZZZ_OFFSET : 0}
    onWake={props.onWake}
    onParent={props.onParent}
  />
);

/** The title route: the single place that decides to show the goodbye scene or the night title. */
export const TitleRoute = (props: TitleRouteProps): JSX.Element => {
  const [afterGoodbye, setAfterGoodbye] = createSignal(false);
  const night = (): JSX.Element => (
    <Night session={props.session} afterGoodbye={afterGoodbye()} onWake={props.onWake} onParent={props.onParent} />
  );
  return (
    <Show
      when={props.waking}
      fallback={
        <Show
          when={props.session.state().kind === 'asleep'}
          fallback={
            <NormalTitle
              session={props.session}
              onGo={props.onGo}
              onOpenBook={props.onOpenBook}
              onParent={props.onParent}
            />
          }
        >
          <Show
            when={props.goodbye}
            fallback={
              <Show when={props.session.toNight()} fallback={night()}>
                <TitleToNight>{night()}</TitleToNight>
              </Show>
            }
          >
            <GoodbyeScene
              onDone={() => {
                setAfterGoodbye(true);
                props.onGoodbyeDone();
              }}
            />
          </Show>
        </Show>
      }
    >
      <WakeScene
        onDone={() => {
          setAfterGoodbye(false);
          props.onWakeDone();
        }}
      />
    </Show>
  );
};
