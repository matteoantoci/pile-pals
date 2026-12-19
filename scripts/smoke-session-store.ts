// The session state in the smoke run (scripts/smoke-session.ts): it reads the stored session state of the page, and
// seeds the session keys that a step needs, or deletes them. The seed goes into the new document with
// `evaluateOnNewDocument`, before the app starts, so the hide and unload writes of the old page cannot overwrite it.
// The session rules use the clock time (session-schedule spec: the day start at 5:00 and the stop time), so every
// page of the smoke run gets a clock that starts at 10:00 of the local date (`daytimeClock`). A seed takes 10:00
// local today as the time of the page.

import { SESSION_KEYS } from '../src/shell/session-keys.ts';
import type { SessionSettings, SessionState, Today } from '../src/model/index.ts';
import type { Page } from 'puppeteer-core';

const MINUTE_MS = 60_000;
const SAVE_KEY = 'pile-pals:save';
const STORED_VERSION = 2;

/** The settings of the parent area: the defaults of the model. */
const SETTINGS: SessionSettings = { minutes: 15, dayMinutes: 45, restMinutes: 60, stopMinutes: 1200 };

/**
 * Runs in the page before its scripts: `Date.now` starts at 10:00 of the local date and then moves on, so the stop
 * time and the day start never stop a session step, at any hour of the smoke run.
 */
export const daytimeClock = (): void => {
  const real = Date.now.bind(Date);
  const start = real();
  const morning = new Date(start);
  morning.setHours(10, 0, 0, 0);
  const offset = morning.getTime() - start;
  Date.now = () => real() + offset;
};

/** The time used in the play day at 10:00 local today. The day start is 5:00 of the local date. */
const todayOf = (now: number, usedMs: number): Today => {
  const start = new Date(now);
  start.setHours(5, 0, 0, 0);
  return { start: start.getTime(), usedMs };
};

/** The time of the page clock at the start of a fresh document: 10:00 local today. */
const pageStart = (): number => {
  const morning = new Date();
  morning.setHours(10, 0, 0, 0);
  return morning.getTime();
};

/** A session that used its 15 minutes. */
export const usedUp = (now: number): SessionState => ({
  kind: 'open',
  settings: SETTINGS,
  limitMs: 15 * MINUTE_MS,
  byParent: false,
  usedMs: 15 * MINUTE_MS,
  shownStage: 'sunset',
  countingSince: null,
  hiddenAt: null,
  lastLevelAt: null,
  today: todayOf(now, 15 * MINUTE_MS),
});

/** Awake pals with the day budget of 45 minutes used. */
export const budgetUsed = (now: number): SessionState => ({
  kind: 'awake',
  today: todayOf(now, 45 * MINUTE_MS),
  byParent: false,
});

/** Pals that sleep for 1 h more. */
export const asleepHour = (now: number): SessionState => ({
  kind: 'asleep',
  until: now + 60 * MINUTE_MS,
  today: todayOf(now, 10 * MINUTE_MS),
});

/** Pals whose rest time is over: the sleep ended 1 h ago, so a tap on the night title wakes them. */
export const asleepOver = (now: number): SessionState => ({
  kind: 'asleep',
  until: now - 60 * MINUTE_MS,
  today: todayOf(now, 10 * MINUTE_MS),
});

/** The fields of the stored session state that the steps read. A missing key gives no values. */
type Stored = {
  readonly kind: unknown;
  readonly usedMs: unknown;
  readonly hiddenAt: unknown;
  readonly lastLevelAt: unknown;
};

/** Reads the stored session state from localStorage. Runs in the page. */
const readStoredState = (key: string): Stored => {
  const raw = localStorage.getItem(key);
  const value: unknown = raw === null ? null : JSON.parse(raw);
  const fields = new Map<string, unknown>(typeof value === 'object' && value !== null ? Object.entries(value) : []);
  return {
    kind: fields.get('kind'),
    usedMs: fields.get('usedMs'),
    hiddenAt: fields.get('hiddenAt'),
    lastLevelAt: fields.get('lastLevelAt'),
  };
};

export const sessionOf = async (page: Page): Promise<Stored> => page.evaluate(readStoredState, SESSION_KEYS.session);

type SeedDocument = {
  readonly keys: readonly [string, string];
  readonly saveKey: string;
  readonly clearSave: boolean;
  readonly texts: readonly [string, string] | null;
};

/** Writes the session keys of the new document before the app starts. Runs in the page. */
const seedDocument = ({ keys, saveKey, clearSave, texts }: SeedDocument): void => {
  localStorage.removeItem(keys[0]);
  localStorage.removeItem(keys[1]);
  if (clearSave) {
    localStorage.removeItem(saveKey);
  }
  if (texts !== null) {
    localStorage.setItem(keys[0], texts[0]);
    localStorage.setItem(keys[1], texts[1]);
  }
};

export type SessionSeed = ((now: number) => SessionState) | null;

export type SeedRequest = {
  readonly page: Page;
  readonly url: string;
  /** The state at the time of the page, or null to delete the session keys. */
  readonly seed: SessionSeed;
  /** Also deletes the game save before the app starts. */
  readonly clearSave?: boolean;
};

/**
 * Starts the app at `url` with the session keys of `seed` written before the app starts. `null` deletes the session
 * keys. With `clearSave`, the save is deleted too. The seed takes the time of the page clock (10:00 local today).
 */
export const seedSession = async ({ page, url, seed, clearSave = false }: SeedRequest): Promise<void> => {
  const now = pageStart();
  const texts: readonly [string, string] | null =
    seed === null
      ? null
      : [
          JSON.stringify({ version: STORED_VERSION, ...seed(now) }),
          JSON.stringify({ version: STORED_VERSION, ...SETTINGS }),
        ];
  const document: SeedDocument = {
    keys: [SESSION_KEYS.session, SESSION_KEYS.sessionSettings],
    saveKey: SAVE_KEY,
    clearSave,
    texts,
  };
  const registered = await page.evaluateOnNewDocument(seedDocument, document);
  try {
    await page.goto(url, { waitUntil: 'networkidle2' });
  } finally {
    await page.removeScriptToEvaluateOnNewDocument(registered.identifier);
  }
};
