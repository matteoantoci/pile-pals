import { createSignal, Show } from 'solid-js';
import { clearSave } from '../../shell/save';
import { storeSoundOn } from '../../shell/settings';
import { isSoundOn, setSoundOn } from '../../sound';
import { Credits } from './credits';
import { PlaySessions } from './PlaySessions';
import { ExportCode, RestoreCode } from './save-code';
import type { SessionStatus } from '../../model';
import type { SessionController } from '../session/controller';
import type { JSX } from '@solidjs/web';

// The parent area (spec Module 11). English text is allowed here, because only an adult gets in.
// Content: the play sessions, the sound switch, the export and the restore of the save code, the reset, and the
// credits.

/** Turns the sound effects on or off. The switch stays for the next launch. */
const SoundSwitch = (): JSX.Element => {
  const [on, setOn] = createSignal(isSoundOn());
  const flip = (): void => {
    const next = !on();
    setSoundOn(next);
    storeSoundOn(next);
    setOn(next);
  };
  return (
    <section class="parent-section">
      <h2>Sound</h2>
      <button type="button" class="parent-switch" role="switch" aria-checked={on() ? 'true' : 'false'} onClick={flip}>
        Sound effects: {on() ? 'On' : 'Off'}
      </button>
      <p class="parent-hint">The card sounds, the pal sounds, and the sounds of the sun and the sleep.</p>
    </section>
  );
};

/**
 * Deletes the saved progress after a confirmation. The sound switch and the play sessions are settings and state,
 * not progress: they stay.
 */
const Reset = (): JSX.Element => {
  const [asking, setAsking] = createSignal(false);
  const [note, setNote] = createSignal('');
  const confirm = (): void => {
    setAsking(false);
    setNote(
      clearSave()
        ? 'The progress is deleted. The next game starts at level 1 with an empty sticker book.'
        : 'The progress could not be deleted.'
    );
  };
  return (
    <section class="parent-section reset-section">
      <h2>Reset</h2>
      <Show
        when={asking()}
        fallback={
          <button type="button" class="parent-danger reset-ask" onClick={() => setAsking(true)}>
            Reset progress
          </button>
        }
      >
        <p>
          Delete all progress? The level and the sticker book go away. The sound switch and the play sessions stay. You
          cannot undo this.
        </p>
        <button type="button" class="parent-danger reset-confirm" onClick={confirm}>
          Delete all progress
        </button>
        <button type="button" class="reset-cancel" onClick={() => setAsking(false)}>
          Cancel
        </button>
      </Show>
      <p class="parent-note" aria-live="polite">
        {note()}
      </p>
    </section>
  );
};

export const ParentArea = (props: {
  readonly session: SessionController;
  /** "Open a new session now": the parent area shows the awake status after it. */
  readonly onOpenNow: () => SessionStatus;
  readonly onClose: () => void;
}): JSX.Element => (
  <main class="parent-area">
    <header class="parent-bar">
      <h1>Parent area</h1>
      <button type="button" onClick={() => props.onClose()}>
        Done
      </button>
    </header>
    <PlaySessions
      status={props.session.status()}
      settings={props.session.settings()}
      onSettings={props.session.storeSettings}
      onOpenNow={props.onOpenNow}
    />
    <SoundSwitch />
    <ExportCode />
    <RestoreCode />
    <Reset />
    <Credits />
  </main>
);
