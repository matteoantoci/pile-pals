import { createSignal, onSettled, Show } from 'solid-js';
import { ParentCheck } from '../parent/ParentCheck';
import { Logo } from './logo';
import { watchSafePoint } from './safe-point';
import type { JSX } from '@solidjs/web';

// The plain night title (play-sessions spec, "Night title and wake-up"; ticket 05 replaces it with the full scene).
// A dark screen with the logo, no go button, and no book button. It plays no sound and does not start the title loop.
// A 3-second hold on the logo shows the parent check. While the rest time runs, a tap does nothing. When the rest
// time is over, the screen shows a lighter sky, and the next tap sends wake-tap and returns to the normal title.
// The screen is a safe point for an app update.

type NightTitleProps = {
  /** The rest time is over: first light shows, and a tap wakes the pals. */
  readonly restTimeOver: boolean;
  /** A tap after the rest time. */
  readonly onWake: () => void;
  /** The parent check is passed: open the parent area. */
  readonly onParent: () => void;
};

export const NightTitle = (props: NightTitleProps): JSX.Element => {
  onSettled(watchSafePoint);
  const [checking, setChecking] = createSignal(false);
  // While the parent check shows (also at the release of the logo hold), a tap belongs to the check.
  const tap = (): void => {
    if (props.restTimeOver && !checking()) {
      props.onWake();
    }
  };
  return (
    <main class={['night-title', { 'night-rest-time-over': props.restTimeOver }]} onPointerUp={tap}>
      <Logo onHold={() => setChecking(true)} />
      <Show when={checking()}>
        <ParentCheck onPass={() => props.onParent()} onClose={() => setChecking(false)} />
      </Show>
    </main>
  );
};
