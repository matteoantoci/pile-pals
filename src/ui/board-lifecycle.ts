import { onSettled } from 'solid-js';
import { watchLifecycle } from '../shell/lifecycle';
import { saveGame } from '../shell/save';
import { checkForUpdate } from '../shell/update';
import { cancelDrag } from './drag';
import { createSoundGate } from './sound-gate';
import type { GameState } from '../model';
import type { Coach } from './coach';
import type { SoundGate } from './sound-gate';

/** Runs the board lifecycle and the sound gate. The session has its own app-level listener in src/main.tsx. */
export const boardLifecycle = (askTap: boolean, coach: Coach, current: () => GameState): SoundGate => {
  const soundGate = createSoundGate(askTap, coach.rest);
  onSettled(() => {
    const stop = watchLifecycle({
      hidden: () => {
        coach.pause();
        cancelDrag();
        saveGame(current());
      },
      visible: () => {
        checkForUpdate();
        soundGate.check();
      },
    });
    soundGate.start();
    return () => {
      stop();
      coach.stop();
    };
  });
  return soundGate;
};
