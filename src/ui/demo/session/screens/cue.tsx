import { onSettled } from 'solid-js';
import { LastLevelCue } from '../../../cue/LastLevelCue';
import type { PictureId } from '../../../../model';
import type { SessionScreenProps, SessionScreens } from '../registry';
import type { JSX } from '@solidjs/web';

// The `cue` screen of the session demo (play-sessions spec, "Load scene with the last-song cue"; ticket 04): the
// last-level cue at the demo time `t`, with the 3 pals of the prototype (dog, cat, duck) and reduced motion when the
// route sets `reduce`.

const SAMPLE_PALS: readonly PictureId[] = ['dog', 'cat', 'duck'];

const CueScreen = (props: SessionScreenProps): JSX.Element => {
  onSettled(() => {
    props.ready();
  });
  return <LastLevelCue pals={SAMPLE_PALS} reduce={props.reduce} />;
};

export const screens: SessionScreens = { cue: CueScreen };
