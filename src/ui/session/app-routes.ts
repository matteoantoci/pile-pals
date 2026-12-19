import { createSignal, untrack } from 'solid-js';
import { start } from '../../model';
import { loadGame, saveGame } from '../../shell/save';
import { newSeed } from '../../shell/seed';
import { entryEvents } from './entry';
import { shownScreen } from './screen-route';
import { sunFrom } from './sun-view';
import type { GameState, SessionStatus } from '../../model';
import type { SessionController } from './controller';
import type { AppScreen } from './screen-route';
import type { SunView } from './sun-view';
import type { Accessor, Setter } from 'solid-js';

// The routes of the app (src/ui/App.tsx): the title route, the level (the board and its sticker page), and the
// parent area. The board and the sticker page count time; the title, the sticker book opened from the title, the
// parent area, and the night title do not. A level opens on the board with the events of `entryEvents`, and the
// level-start answer `last` marks the board root for the whole last level. When the session is not open while a
// counted screen shows, the title route shows and the level stays in the save. The home button and the green arrow
// call `leaveLevel`: after the last level it sends goodbye and shows the title route (the night title). "Open a new
// session now" in the parent area sends open-now; Done then shows the wake-up scene and the normal title after it.

export type Screen =
  | { readonly name: 'title' }
  | { readonly name: 'level'; readonly state: GameState; readonly restored: boolean }
  | { readonly name: 'parent' };

export type AppRoutes = {
  readonly screen: Accessor<Screen>;
  readonly shown: Accessor<AppScreen>;
  readonly lastLevel: Accessor<boolean>;
  readonly goodbye: Accessor<boolean>;
  readonly endGoodbye: () => void;
  /** The wake-up scene shows on the title: after a wake tap or the close of the parent area after open-now. */
  readonly waking: Accessor<boolean>;
  readonly wake: () => void;
  readonly endWake: () => void;
  readonly sun: Accessor<SunView>;
  readonly play: () => void;
  readonly showSticker: () => void;
  readonly leaveLevel: () => void;
  readonly openParent: () => void;
  /** "Open a new session now" in the parent area. Gives the status after it. */
  readonly openNow: () => SessionStatus;
  readonly closeParent: () => void;
};

type Navigation = {
  readonly session: SessionController;
  readonly setSun: Setter<SunView>;
  readonly setLastLevel: Setter<boolean>;
  readonly setScreen: Setter<Screen>;
};

/** Sends list-open; false when it answered asleep, and then the title route shows the night title. */
const sendListOpen = (nav: Navigation): boolean => {
  const answer = nav.session.send('list-open');
  if (answer.state.kind !== 'open') {
    return false;
  }
  nav.setSun(sunFrom(answer));
  return true;
};

/** Opens a level on the board, from go or from a restore. Gives false when no session opens: the title route shows. */
const enterLevel = (nav: Navigation, level: GameState, restored: boolean): boolean => {
  const before = untrack(() => nav.session.state());
  if (before.kind === 'asleep') {
    return false;
  }
  const events = entryEvents(level, before);
  if (events.includes('list-open') && !sendListOpen(nav)) {
    return false;
  }
  const last = events.includes('level-start') ? nav.session.send('level-start').last : false;
  saveGame(level);
  nav.setLastLevel(last);
  nav.setScreen({ name: 'level', state: level, restored });
  nav.session.count(true);
  return true;
};

/** The wake-up scene: a tap on the night title, or Done after "Open a new session now" in the parent area. */
const wakeRoutes = (
  session: SessionController,
  goTitle: () => void
): Pick<AppRoutes, 'waking' | 'wake' | 'endWake' | 'openNow' | 'closeParent'> => {
  const [waking, setWaking] = createSignal(false);
  let woken = false;
  return {
    waking,
    wake: () => {
      if (session.send('wake-tap').state.kind !== 'asleep') {
        setWaking(true);
      }
    },
    endWake: () => setWaking(false),
    openNow: () => {
      if (session.send('open-now').state.kind !== 'asleep') {
        woken = true;
      }
      return session.status();
    },
    closeParent: () => {
      if (woken) {
        setWaking(true);
        woken = false;
      }
      goTitle();
    },
  };
};

/** `restored` is the saved level that main.tsx read before the first frame, or undefined. */
export const createAppRoutes = (session: SessionController, restored: GameState | undefined): AppRoutes => {
  const [screen, setScreen] = createSignal<Screen>({ name: 'title' });
  const [lastLevel, setLastLevel] = createSignal(false);
  const [goodbye, setGoodbye] = createSignal(false);
  const [sun, setSun] = createSignal<SunView>({ stage: 'day', step: null });
  const wakes = wakeRoutes(session, () => {
    session.count(false);
    setScreen({ name: 'title' });
  });
  const nav: Navigation = { session, setSun, setLastLevel, setScreen };

  // A restored level opens on the board, or on its sticker page when it is finished. When the session is asleep,
  // the title route shows the night title instead, and the go button plays the saved level after the wake.
  if (restored) {
    enterLevel(nav, restored, true);
  }

  const play = (): void => {
    const level = loadGame()?.state ?? start({ level: 1 }, newSeed());
    enterLevel(nav, level, false);
  };

  const showSticker = (): void => {
    const answer = session.send('list-open');
    setSun(sunFrom(answer));
    session.count(true);
  };

  const leaveLevel = (): void => {
    const last = lastLevel();
    if (last) {
      session.send('goodbye');
    }
    setGoodbye(last);
    session.count(false);
    setScreen({ name: 'title' });
  };

  return {
    screen,
    shown: () => shownScreen(screen().name, session.state()),
    lastLevel,
    goodbye,
    endGoodbye: () => setGoodbye(false),
    ...wakes,
    sun,
    play,
    showSticker,
    leaveLevel,
    openParent: () => {
      session.count(false);
      setScreen({ name: 'parent' });
    },
  };
};
