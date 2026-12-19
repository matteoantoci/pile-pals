import { onSettled, untrack } from 'solid-js';
import { playSessionSounds } from '../../sound';
import { isReducedMotion } from '../motion';
import { TitleStage } from './TitleStage';
import { WAKE_SEC, WAKE_SOUNDS } from './wake-motion';
import type { JSX } from '@solidjs/web';

// The wake-up scene (play-sessions spec, "Mapping": wake-up scene): first light wakes on the real title layout
// (./TitleStage.tsx) for WAKE_SEC, ignores the taps, and then lets the normal title show. The caller sends wake-tap
// or open-now before the scene shows, so the state is awake for the whole scene. The scene never opens the safe window
// of an app update.

export const WakeScene = (props: { readonly onDone: () => void }): JSX.Element => {
  const reduce = untrack(() => isReducedMotion());
  onSettled(() => {
    const stopSounds = playSessionSounds(WAKE_SOUNDS);
    const timer = window.setTimeout(() => props.onDone(), WAKE_SEC * 1000);
    return () => {
      window.clearTimeout(timer);
      stopSounds();
    };
  });
  return <TitleStage mode="wake" reduce={reduce} />;
};
