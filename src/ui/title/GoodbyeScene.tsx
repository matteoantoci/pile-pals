import { onSettled, untrack } from 'solid-js';
import { playSessionSounds } from '../../sound';
import { isReducedMotion } from '../motion';
import { GOODBYE_SEC, GOODBYE_SOUNDS } from './goodbye-motion';
import { TitleStage } from './TitleStage';
import type { JSX } from '@solidjs/web';

// The goodbye scene (play-sessions spec, "Mapping": goodbye scene; land: the session after the last level). It runs
// on the real title layout (./TitleStage.tsx) for GOODBYE_SEC, ignores the taps, and then lets the night title show.
// The caller sends the goodbye event before the scene shows, so the state is asleep for the whole scene, and a reload
// in it gives the night title. The scene never opens the safe window of an app update.

export const GoodbyeScene = (props: { readonly onDone: () => void }): JSX.Element => {
  const reduce = untrack(() => isReducedMotion());
  onSettled(() => {
    const stopSounds = playSessionSounds(GOODBYE_SOUNDS);
    const timer = window.setTimeout(() => props.onDone(), GOODBYE_SEC * 1000);
    return () => {
      window.clearTimeout(timer);
      stopSounds();
    };
  });
  return <TitleStage mode="goodbye" reduce={reduce} />;
};
