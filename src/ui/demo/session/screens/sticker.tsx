import { For, onSettled } from 'solid-js';
import { GoButton } from '../../../go-button';
import { stillUrl } from '../../../pictures';
import { SkyStrip } from '../../../sun/SkyStrip';
import type { PlacedSticker, SunStage, SunStep } from '../../../../model';
import type { SessionScreenProps, SessionScreens } from '../registry';
import type { JSX } from '@solidjs/web';

// The sticker page screens of the session demo (play-sessions spec, "Mapping": "Song list" and "Sun step"): the 3
// stages (`sticker-day`, `sticker-afternoon`, `sticker-sunset`) and the 3 steps (`step-1` day to afternoon, `step-2`
// afternoon to sunset, `step-3` day to sunset), with the sky strip above the book page. The page shows invented
// stickers, as in the sleepy pile prototype.

const SAMPLE_PAGE: readonly PlacedSticker[] = [
  { pal: 'dog', gold: false, at: { x: 0.19, y: 0.19 } },
  { pal: 'red-apple', gold: false, at: { x: 0.49, y: 0.27 } },
  { pal: 'frog', gold: false, at: { x: 0.77, y: 0.17 } },
  { pal: 'duck', gold: false, at: { x: 0.25, y: 0.61 } },
  { pal: 'banana', gold: false, at: { x: 0.63, y: 0.65 } },
];

const DemoPage = (): JSX.Element => (
  <div class="book-page">
    <For each={SAMPLE_PAGE}>
      {(sticker) => (
        <div class="sticker" style={{ left: `${String(sticker.at.x * 100)}%`, top: `${String(sticker.at.y * 100)}%` }}>
          <img class="sticker-img" src={stillUrl(sticker.pal)} alt="" />
        </div>
      )}
    </For>
  </div>
);

const StickerScreen = (
  props: SessionScreenProps & { readonly stage: SunStage; readonly step: SunStep | null }
): JSX.Element => {
  onSettled(() => {
    props.ready();
  });
  return (
    <div class="book reward" data-sun-stage={props.stage}>
      <SkyStrip stage={props.stage} step={props.step} reduce={props.reduce} />
      <DemoPage />
      <div class="book-bar">
        <div class="book-tray">
          <div class="sticker new">
            <img class="sticker-img" src={stillUrl('panda')} alt="" />
          </div>
        </div>
        <GoButton onGo={() => undefined} />
      </div>
    </div>
  );
};

const stickerScreen =
  (stage: SunStage, step: SunStep | null) =>
  (props: SessionScreenProps): JSX.Element => <StickerScreen {...props} stage={stage} step={step} />;

export const screens: SessionScreens = {
  'sticker-day': stickerScreen('day', null),
  'sticker-afternoon': stickerScreen('afternoon', null),
  'sticker-sunset': stickerScreen('sunset', null),
  'step-1': stickerScreen('afternoon', { from: 'day', to: 'afternoon' }),
  'step-2': stickerScreen('sunset', { from: 'afternoon', to: 'sunset' }),
  'step-3': stickerScreen('sunset', { from: 'day', to: 'sunset' }),
};
