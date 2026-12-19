import { createSignal, onSettled, Show, untrack } from 'solid-js';
import { isReducedMotion } from '../motion';
import { ParentCheck } from '../parent/ParentCheck';
import { watchSafePoint } from './safe-point';
import { TitleStage } from './TitleStage';
import type { JSX } from '@solidjs/web';

// The night title (play-sessions spec, "Mapping": night title; sleepy pile prototype): the real title layout with the
// night sky, the stars, the moon, and the logo asleep in bed under the full-width blanket, breathing, with the "Z"
// shapes. No tiles, no mats, no go button, no book, no title loop, and no sound. A 3-second hold on the visible part
// of the logo shows the parent check. While the rest time runs, a tap does nothing; when it is over, first light
// shows, and the next tap sends wake-tap. The screen is a safe point for an app update.

type NightTitleProps = {
  /** The rest time is over: first light shows, and a tap wakes the pals. */
  readonly restTimeOver: boolean;
  /** The start of the Z shapes, in seconds from the mount: negative when the goodbye hands over. */
  readonly zzzOffset?: number | undefined;
  /** A tap after the rest time. */
  readonly onWake: () => void;
  /** The parent check is passed: open the parent area. */
  readonly onParent: () => void;
};

export const NightTitle = (props: NightTitleProps): JSX.Element => {
  const reduce = untrack(() => isReducedMotion());
  onSettled(watchSafePoint);
  const [checking, setChecking] = createSignal(false);
  // While the parent check shows (also at the release of the logo hold), a tap belongs to the check.
  const tap = (): void => {
    if (props.restTimeOver && !checking()) {
      props.onWake();
    }
  };
  return (
    <TitleStage
      mode="night"
      reduce={reduce}
      restTimeOver={props.restTimeOver}
      zzzOffset={props.zzzOffset}
      onLogoHold={() => setChecking(true)}
      onPointerUp={tap}
    >
      <Show when={checking()}>
        <ParentCheck onPass={() => props.onParent()} onClose={() => setChecking(false)} />
      </Show>
    </TitleStage>
  );
};
