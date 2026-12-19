import { isFinished } from '../../model';
import type { GameState, SessionState } from '../../model';

/** The session events of an entry onto the board. The caller sends them in order. */
export type EntryEvents = readonly ('list-open' | 'level-start')[];

export type EnterableSession = Extract<SessionState, { kind: 'awake' | 'open' }>;

/**
 * The events when a level opens on the board, from go or from a restore. A finished level opens on the sticker page:
 * list-open only, never level-start. An unfinished level in the awake state: list-open, then level-start. An
 * unfinished level in the open state: level-start only, so the stage does not move. The caller sends no level-start
 * when the list-open answers asleep.
 */
export const entryEvents = (level: GameState, state: EnterableSession): EntryEvents => {
  if (isFinished(level)) {
    return ['list-open'];
  }
  return state.kind === 'awake' ? ['list-open', 'level-start'] : ['level-start'];
};
