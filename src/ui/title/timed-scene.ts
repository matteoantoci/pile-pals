import { onCleanup } from 'solid-js';
import { playSessionSounds } from '../../sound';
import type { SceneSound } from '../../sound';

/**
 * The body of a scene with a fixed length (./GoodbyeScene.tsx, ./WakeScene.tsx, ../cue/LastLevelCue.tsx): it plays
 * the sounds of the scene and calls `onDone` after `sec`. When the scene closes earlier, the timer stops and the
 * sounds that did not start yet stop. Call it in the setup of the scene component.
 */
export const playTimedScene = (sounds: readonly SceneSound[], sec: number, onDone: () => void): void => {
  const stopSounds = playSessionSounds(sounds);
  const timer = window.setTimeout(onDone, sec * 1000);
  onCleanup(() => {
    window.clearTimeout(timer);
    stopSounds();
  });
};
