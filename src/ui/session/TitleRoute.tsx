import { onSettled, Show } from 'solid-js';
import { NightTitle } from '../title/NightTitle';
import { TitleScene } from '../title/TitleScene';
import type { SessionController } from './controller';
import type { JSX } from '@solidjs/web';

// The title route: the night title while the pals sleep, else the normal title. While the normal title shows, the
// session gets title-show at once and from its timer (play-sessions spec, "Title-show"). When title-show puts the
// pals to sleep, the route shows the night title. A tap on the night title after the rest time sends wake-tap, and
// the normal title shows again. Ticket 05 adds the cross-fade and the goodbye scene.

type TitleRouteProps = {
  readonly session: SessionController;
  /** The go button: play the saved level, or level 1 of a new game. */
  readonly onGo: () => void;
  /** The book icon: open the sticker book. */
  readonly onOpenBook: () => void;
  /** The parent check is passed: open the parent area. */
  readonly onParent: () => void;
};

/** The normal title: while it shows, the session applies the start conditions. */
const NormalTitle = (props: TitleRouteProps): JSX.Element => {
  onSettled(() => {
    props.session.title(true);
    return () => props.session.title(false);
  });
  return <TitleScene onGo={props.onGo} onOpenBook={props.onOpenBook} onParent={props.onParent} />;
};

/** The title route: the single place that decides to show the night title. */
export const TitleRoute = (props: TitleRouteProps): JSX.Element => (
  <Show when={props.session.state().kind === 'asleep'} fallback={<NormalTitle {...props} />}>
    <NightTitle
      restTimeOver={props.session.restTimeOver()}
      onWake={() => {
        props.session.send('wake-tap');
      }}
      onParent={props.onParent}
    />
  </Show>
);
