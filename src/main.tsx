import { render } from '@solidjs/web';
import { watchLifecycle } from './shell/lifecycle';
import { playDayOf } from './shell/play-day';
import { loadGame } from './shell/save';
import { browserSessionStorage, createSessionStore } from './shell/session';
import { loadSoundOn } from './shell/settings';
import { watchUpdates } from './shell/update';
import { installSound, setSoundOn } from './sound';
import { App } from './ui/App';
import { createAppRoutes } from './ui/session/app-routes';
import { createSession } from './ui/session/controller';

const root = document.getElementById('app');
if (!root) {
  throw new Error('index.html has no #app element.');
}

// The save and the session are synchronous, so the right screen is here before the first frame
// (docs/research/native-feel/shell.md §3). A saved level comes back with no animation and skips the title scene.
// The night title shows at the first frame when the saved session state is asleep.
const startApp = (host: HTMLElement): void => {
  const saved = loadGame();
  const session = createSession({
    clock: { now: Date.now, day: playDayOf },
    timers: window,
    visible: document.visibilityState === 'visible',
    store: createSessionStore(browserSessionStorage()),
  });
  const routes = createAppRoutes(session, saved?.state);
  if (saved) {
    document.documentElement.dataset['restoring'] = '';
  }
  // Before the first touch: the audio session, the sound preload, the unlock on the first touch, and the sound
  // switch of the parent area.
  installSound();
  setSoundOn(loadSoundOn());
  // One app-level visibility listener for the session, alive for the whole run. It runs before the board lifecycle,
  // so a show applies the gap rule before the board checks the sound gate (play-sessions spec, "Storage").
  watchLifecycle({
    hidden: () => {
      session.hide();
    },
    visible: () => {
      session.show();
    },
  });
  render(() => <App routes={routes} session={session} />, host);
  // The first frame after a restore shows the saved table. From the next frame, motion is allowed again.
  if (saved) {
    requestAnimationFrame(() => {
      delete document.documentElement.dataset['restoring'];
    });
  }
  // The service worker registers and checks for a new version. A new version waits for a safe point:
  // the title scene before the first touch, or the night title.
  watchUpdates();
};

// The session demo route (`?session=<screen>&t=<sec>`) exists in the dev server only. The production build sets
// import.meta.env.DEV to false, so the bundler drops this branch and the demo code is not in dist/.
const query = new URLSearchParams(location.search);
if (import.meta.env.DEV && query.has('session')) {
  setSoundOn(false);
  import('./ui/demo/session/SessionDemo').then(
    ({ SessionDemo }) => render(() => <SessionDemo search={location.search} />, root),
    reportError
  );
} else {
  startApp(root);
}
