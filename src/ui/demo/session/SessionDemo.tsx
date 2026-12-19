import demoCss from '../demo.css?inline';
import { Device } from '../Device';
import { readSessionDemo } from './params';
import { SESSION_SCREENS } from './registry';
import type { JSX } from '@solidjs/web';

// The session demo route of the dev server (play-sessions spec, "Orientation, reduced motion, and the session demo
// route"): one screen of the session scenes from the screen registry (./registry.ts), frozen at the scene time `t`,
// for the screenshots of the manual check. With `sim`, the screen gets the iPhone 12 safe areas (../demo.css). The
// root carries `data-demo-ready` when the animations are paused at `t` and the pictures are decoded.

const decodeImage = (img: HTMLImageElement): Promise<unknown> => img.decode().catch(() => undefined);

export const SessionDemo = (props: { readonly search: string }): JSX.Element => {
  const read = readSessionDemo(props.search, Object.keys(SESSION_SCREENS));
  const demo = read.ok ? read.demo : undefined;
  const Screen = demo ? SESSION_SCREENS[demo.screen] : undefined;
  if (!demo || !Screen) {
    return (
      <div class="session-demo">
        <style>{demoCss}</style>
        <p class="demo-failure">{read.ok ? '' : read.reason}</p>
      </div>
    );
  }
  let root: HTMLElement | undefined;
  const ready = (): void => {
    requestAnimationFrame(() => {
      if (!root) {
        return;
      }
      for (const animation of root.getAnimations({ subtree: true })) {
        animation.pause();
        animation.currentTime = demo.t * 1000;
      }
      const images = [...root.querySelectorAll('img')];
      Promise.all(images.map(decodeImage)).then(() => {
        root?.setAttribute('data-demo-ready', '');
      }, reportError);
    });
  };
  return (
    <div
      class={demo.sim ? 'session-demo demo-sim' : 'session-demo'}
      ref={(el) => {
        root = el;
      }}
    >
      <style>{demoCss}</style>
      <Screen t={demo.t} reduce={demo.reduce} ready={ready} />
      {demo.sim ? <Device /> : undefined}
    </div>
  );
};
