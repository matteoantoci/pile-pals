import { GoButton } from '../go-button';
import type { JSX } from '@solidjs/web';

// The real title layout of Pile Pals (spec Module 10): the logo and the book at the top, the stage with the 3 mats
// and the pals layer, and the green go button at the bottom. The title scenes (./TitleScene.tsx,
// ./TitleStage.tsx, ./TitleToNight.tsx) share it. A scene without a go button keeps the space of the button, so
// the mats and the stage stay where the real title has them.

/** The book icon: a closed book with a star on the cover. */
const BookButton = (props: { readonly onOpen: () => void }): JSX.Element => (
  <button type="button" class="book-button" aria-label="Sticker book" onClick={() => props.onOpen()}>
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect class="book-cover" x="22" y="14" width="60" height="74" rx="8" />
      <rect class="book-spine" x="22" y="14" width="12" height="74" rx="4" />
      <path class="book-star" d="M58 32 L63 44 L76 45 L66 53 L69 66 L58 59 L47 66 L50 53 L40 45 L53 44 Z" />
    </svg>
  </button>
);

/** The stage of the title: the 3 mats and the layer of the pals. */
export const TitleStageContent = (): JSX.Element => (
  <>
    <div class="title-piles" aria-hidden="true">
      <div class="title-pile" />
      <div class="title-pile" />
      <div class="title-pile" />
    </div>
    <div class="title-pals" />
  </>
);

export type TitleLayoutProps = {
  readonly logo: JSX.Element;
  readonly onOpenBook?: (() => void) | undefined;
  readonly onGo?: (() => void) | undefined;
  readonly stage?: JSX.Element | undefined;
  readonly stageRef?: ((el: HTMLElement) => void) | undefined;
  readonly children?: JSX.Element;
};

export const TitleLayout = (props: TitleLayoutProps): JSX.Element => (
  <main class="title">
    <header class="title-top">
      {props.logo}
      {props.onOpenBook ? <BookButton onOpen={() => props.onOpenBook?.()} /> : undefined}
    </header>
    {props.stage ? (
      <section
        class="title-stage"
        ref={(el) => {
          props.stageRef?.(el);
        }}
      >
        {props.stage}
      </section>
    ) : undefined}
    {props.stage && !props.onGo ? <div class="title-go-space" aria-hidden="true" /> : undefined}
    {props.onGo ? <GoButton onGo={() => props.onGo?.()} /> : undefined}
    {props.children}
  </main>
);
