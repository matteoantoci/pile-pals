import { isReducedMotion } from '../motion';
import { playTimedScene } from './timed-scene';
import { TitleStage } from './TitleStage';
import { WAKE_SEC, WAKE_SOUNDS } from './wake-motion';
import type { JSX } from '@solidjs/web';

// The wake-up scene (play-sessions spec, "Mapping": wake-up scene): first light wakes on the real title layout
// (./TitleStage.tsx) for WAKE_SEC, ignores the taps, and then lets the normal title show. The caller sends wake-tap
// or open-now before the scene shows, so the state is awake for the whole scene. The scene never opens the safe window
// of an app update.

export const WakeScene = (props: { readonly onDone: () => void }): JSX.Element => {
  playTimedScene(WAKE_SOUNDS, WAKE_SEC, () => props.onDone());
  return <TitleStage mode="wake" reduce={isReducedMotion()} />;
};
