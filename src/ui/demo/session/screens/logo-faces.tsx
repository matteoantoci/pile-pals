import { For, onSettled } from 'solid-js';
import { LOGO_FACES, Logo } from '../../../title/logo';
import type { SessionScreenProps, SessionScreens } from '../registry';
import type { JSX } from '@solidjs/web';

// The `logo-faces` screen of the session demo (play-sessions spec, "Mapping": the logo paragraph): the 4 faces of
// the logo (open, half = heavy lids, yawn, zz = asleep) with the cheeks, drawn as in the sleepy pile prototype. The
// screen has no animation, so `t` and `reduce` change nothing.

const LogoFacesScreen = (props: SessionScreenProps): JSX.Element => {
  onSettled(() => {
    props.ready();
  });
  return (
    <main class="demo-logo-faces">
      <For each={LOGO_FACES}>
        {(face) => (
          <div class="demo-logo-face">
            <Logo face={face} blink={false} />
            <span>{face}</span>
          </div>
        )}
      </For>
    </main>
  );
};

export const screens: SessionScreens = { 'logo-faces': LogoFacesScreen };
