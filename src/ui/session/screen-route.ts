import type { SessionState } from '../../model';

/** The screens of the app (src/ui/App.tsx). */
export type AppScreen = 'title' | 'level' | 'parent';

/** The screens where the time of the session counts. */
export const COUNTED: Readonly<Record<AppScreen, boolean>> = {
  title: false,
  level: true,
  parent: false,
};

/**
 * The screen that shows: when the session is not open while a counted screen shows (for example after a hidden gap
 * ends the session), the title route shows. The night title or the normal title follows from the session state.
 */
export const shownScreen = (screen: AppScreen, state: SessionState): AppScreen =>
  COUNTED[screen] && state.kind !== 'open' ? 'title' : screen;
