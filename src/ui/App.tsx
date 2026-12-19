import { Show } from 'solid-js';
import { Board } from './Board';
import { openBook } from './book';
import { ParentArea } from './parent/ParentArea';
import { TitleRoute } from './session/TitleRoute';
import type { AppRoutes, Screen } from './session/app-routes';
import type { SessionController } from './session/controller';
import type { JSX } from '@solidjs/web';

// The screens of the app: the title route, the level (the board and its sticker page), and the parent area. The
// session rules of the routes are in src/ui/session/app-routes.ts. main.tsx creates the routes before render, so the
// first frame is the restored screen and the entry events run outside the component scope.

export const App = (props: { readonly routes: AppRoutes; readonly session: SessionController }): JSX.Element => {
  const { routes, session } = props;

  const level = (): Extract<Screen, { name: 'level' }> | undefined => {
    const now = routes.screen();
    return now.name === 'level' ? now : undefined;
  };

  return (
    <>
      <Show when={routes.shown() === 'title'}>
        <TitleRoute
          session={session}
          goodbye={routes.goodbye()}
          onGoodbyeDone={routes.endGoodbye}
          waking={routes.waking()}
          onWake={routes.wake}
          onWakeDone={routes.endWake}
          onGo={routes.play}
          onOpenBook={openBook}
          onParent={routes.openParent}
        />
      </Show>
      <Show when={routes.shown() === 'level' ? level() : undefined} keyed>
        {(current) => (
          <Board
            initial={current.state}
            askTap={current.restored}
            lastLevel={routes.lastLevel()}
            sun={routes.sun()}
            onStickerShow={routes.showSticker}
            onLeave={routes.leaveLevel}
          />
        )}
      </Show>
      <Show when={routes.shown() === 'parent'}>
        <ParentArea session={session} onOpenNow={routes.openNow} onClose={routes.closeParent} />
      </Show>
    </>
  );
};
