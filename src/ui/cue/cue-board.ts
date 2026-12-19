// The board wiring of the last-level cue (play-sessions spec, "Load scene with the last-song cue"; ticket 04). The
// order of the board start is: the sound gate when it shows, then the cue of a last level, then the board-ready call
// that starts the coach (`coach.rest`). The sound gate gets `coach` of this wrapper, so its ready call passes through
// `rest` here. On a level that is not the last, `rest` starts the coach at once, as before. A restored cue waits for
// the restoring frame (main.tsx clears `data-restoring` in a frame) when no sound gate showed; with the gate it starts
// at the tap, when the flag is already gone.

import { createSignal, onCleanup } from 'solid-js';
import { boardLifecycle } from '../board-lifecycle';
import { cuePals } from './cue-pals';
import type { GameState, PictureId } from '../../model';
import type { Coach } from '../coach';
import type { SoundGate } from '../sound-gate';
import type { Accessor } from 'solid-js';

type CueBoardOptions = {
  readonly lastLevel: boolean;
  /** The board shows from a saved level (`askTap` of the board). */
  readonly restored: boolean;
  readonly level: GameState;
  readonly coach: Coach;
};

export type CueBoard = {
  /** The cue shows over the board until `done`. */
  readonly visible: Accessor<boolean>;
  readonly pals: readonly PictureId[];
  /** Pass to the board lifecycle as its coach: the sound gate calls its `rest` when the board is ready. */
  readonly coach: Coach;
  /** Runs when the cue has left the board: starts the coach. */
  readonly done: () => void;
};

/** Runs `run` after the restoring frame, so the cue never moves on the first restored frame. Gives the cancel. */
export const afterRestoringFrame = (run: () => void): (() => void) => {
  let frame = 0;
  const tick = (): void => {
    if (document.documentElement.dataset['restoring'] !== undefined) {
      frame = requestAnimationFrame(tick);
      return;
    }
    frame = requestAnimationFrame(run);
  };
  tick();
  return () => {
    cancelAnimationFrame(frame);
  };
};

export const createCueBoard = ({ lastLevel, restored, level, coach }: CueBoardOptions): CueBoard => {
  const [visible, setVisible] = createSignal(false);
  const pals = lastLevel ? cuePals(level) : [];
  let started = false;
  let finished = false;
  let cancelWait: (() => void) | undefined;
  onCleanup(() => {
    cancelWait?.();
  });

  const rest = (): void => {
    if (!lastLevel || finished) {
      coach.rest();
      return;
    }
    if (started) {
      return;
    }
    started = true;
    if (restored && document.documentElement.dataset['restoring'] !== undefined) {
      cancelWait = afterRestoringFrame(() => setVisible(true));
      return;
    }
    setVisible(true);
  };

  const done = (): void => {
    finished = true;
    setVisible(false);
    coach.rest();
  };

  return {
    visible,
    pals,
    coach: { rest, pause: coach.pause, stop: coach.stop },
    done,
  };
};

type BoardStartOptions = {
  readonly lastLevel: boolean;
  readonly restored: boolean;
  readonly level: GameState;
  readonly coach: Coach;
  readonly current: () => GameState;
};

/** The cue wiring and the board lifecycle of one board, in the order of the board start. */
export const startCueBoard = ({
  lastLevel,
  restored,
  level,
  coach,
  current,
}: BoardStartOptions): {
  readonly cue: CueBoard;
  readonly gate: SoundGate;
} => {
  const cue = createCueBoard({ lastLevel, restored, level, coach });
  return { cue, gate: boardLifecycle(restored, cue.coach, current) };
};
