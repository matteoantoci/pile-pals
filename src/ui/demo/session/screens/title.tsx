import { TitleStage } from '../../../title/TitleStage';
import { TitleToNight } from '../../../title/TitleToNight';
import type { SessionScreenProps, SessionScreens } from '../registry';
import type { JSX } from '@solidjs/web';

// The title screens of the session demo (play-sessions spec, "Mapping": goodbye scene, night title, first light,
// title to night, wake-up scene): the goodbye scene at any time of its 7.6 s, the night title, the night title with
// first light, the 2 s cross-fade of the title to the night title, and the 5 s wake-up scene. The scenes are the real
// title layout components, with the reduced-motion flag of the demo.

const GoodbyeScreen = (props: SessionScreenProps): JSX.Element => (
  <TitleStage mode="goodbye" reduce={props.reduce} onShown={props.ready} />
);

const NightScreen = (props: SessionScreenProps): JSX.Element => (
  <TitleStage mode="night" reduce={props.reduce} restTimeOver={false} onShown={props.ready} />
);

const DawnScreen = (props: SessionScreenProps): JSX.Element => (
  <TitleStage mode="night" reduce={props.reduce} restTimeOver onShown={props.ready} />
);

const TitleToNightScreen = (props: SessionScreenProps): JSX.Element => (
  <TitleToNight>
    <TitleStage mode="night" reduce={props.reduce} restTimeOver={false} onShown={props.ready} />
  </TitleToNight>
);

const WakeScreen = (props: SessionScreenProps): JSX.Element => (
  <TitleStage mode="wake" reduce={props.reduce} onShown={props.ready} />
);

export const screens: SessionScreens = {
  goodbye: GoodbyeScreen,
  night: NightScreen,
  dawn: DawnScreen,
  'title-to-night': TitleToNightScreen,
  wake: WakeScreen,
};
