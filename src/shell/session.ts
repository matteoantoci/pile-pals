// The session state and the session settings of the device storage (play-sessions spec, "Storage"; session-schedule
// spec, "Settings"). They have their own keys, not the save, so the save code and the reset of the parent area keep
// them. The state is read at the start of the app, written at each change and on `visibilitychange` to hidden.
// Damaged data gives the awake state and the default settings; a failed write keeps the value for this run.

import { restoreSession, restoreSessionSettings, storedSession, storedSessionSettings } from '../model';
import { SESSION_KEYS } from './session-keys';
import type { PlayDay, SessionSettings, SessionState } from '../model';

/** The place of the stored session texts. Each call can throw, for example when the origin blocks localStorage. */
export type SessionStorage = {
  readonly get: (key: string) => string | null;
  readonly set: (key: string, text: string) => void;
};

export type SessionStore = {
  /** The stored session state at `now` in the play day `day`, with the gap rule applied. */
  readonly read: (now: number, day: PlayDay) => SessionState;
  /** Writes the session state. A failed write keeps the state for this run; the next change tries again. */
  readonly write: (state: SessionState) => void;
  /** The session settings of the parent area: the defaults of the model when there is no setting. */
  readonly settings: () => SessionSettings;
  /** Writes the session settings. They apply from the next session. A failed write keeps them for this run. */
  readonly storeSettings: (next: SessionSettings) => void;
};

/** The localStorage of the browser. */
export const browserSessionStorage = (): SessionStorage => ({
  get: (key) => localStorage.getItem(key),
  set: (key, text) => localStorage.setItem(key, text),
});

/** Reads a stored JSON value. A missing or damaged value gives null, as an absent value does. */
const readJson = (storage: SessionStorage, key: string): unknown => {
  try {
    const text = storage.get(key);
    return text === null ? null : JSON.parse(text);
  } catch {
    return null;
  }
};

/** Writes a stored JSON value. A failed write keeps the value for this run; the next change tries again. */
const writeJson = (storage: SessionStorage, key: string, value: unknown): void => {
  try {
    storage.set(key, JSON.stringify(value));
  } catch {
    // No save this time.
  }
};

/**
 * The session store of the app. It reads each key one time, and keeps the value for this run: the state restored
 * from the stored data, and the settings that the parent area changed.
 */
export const createSessionStore = (storage: SessionStorage): SessionStore => {
  let stateLoaded = false;
  let storedState: unknown = null;
  let cachedSettings: SessionSettings | undefined;
  const settings = (): SessionSettings => {
    cachedSettings ??= restoreSessionSettings(readJson(storage, SESSION_KEYS.sessionSettings));
    return cachedSettings;
  };
  const stateData = (): unknown => {
    if (!stateLoaded) {
      stateLoaded = true;
      storedState = readJson(storage, SESSION_KEYS.session);
    }
    return storedState;
  };
  return {
    read: (now, day) => restoreSession(stateData(), now, day),
    write: (next) => {
      stateLoaded = true;
      storedState = storedSession(next);
      writeJson(storage, SESSION_KEYS.session, storedState);
    },
    settings,
    storeSettings: (next) => {
      cachedSettings = next;
      writeJson(storage, SESSION_KEYS.sessionSettings, storedSessionSettings(next));
    },
  };
};
