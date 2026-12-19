import { describe, expect, it } from 'vitest';
import { DEFAULT_SESSION_SETTINGS } from '../model';
import { createSessionStore } from './session';
import type { PlayDay, SessionSettings, SessionState } from '../model';
import type { SessionStorage } from './session';

const H = 3_600_000;
const NOW = 100 * 24 * H + 12 * H;
const DAY: PlayDay = { start: NOW - 7 * H, stop: NOW + 8 * H, next: NOW + 17 * H };
const SETTINGS: SessionSettings = { minutes: 10, dayMinutes: 30, restMinutes: 90, stopMinutes: 1140 };
const ASLEEP: SessionState = { kind: 'asleep', until: NOW + H, today: { start: DAY.start, usedMs: H / 4 } };

const memory = (texts: Map<string, string>): SessionStorage => ({
  get: (key) => texts.get(key) ?? null,
  set: (key, text) => {
    texts.set(key, text);
  },
});

const refusing = (texts: Map<string, string>): SessionStorage => ({
  get: (key) => texts.get(key) ?? null,
  set: () => {
    throw new DOMException('The quota is full.', 'QuotaExceededError');
  },
});

const blocked: SessionStorage = {
  get: () => {
    throw new DOMException('The origin is blocked.', 'SecurityError');
  },
  set: () => {
    throw new DOMException('The origin is blocked.', 'SecurityError');
  },
};

describe('the session store', () => {
  it('gives the state and settings back at the next launch', () => {
    const texts = new Map<string, string>();
    const first = createSessionStore(memory(texts));
    first.write(ASLEEP);
    first.storeSettings(SETTINGS);

    const next = createSessionStore(memory(texts));

    expect(next.read(NOW, DAY)).toEqual(ASLEEP);
    expect(next.settings()).toEqual(SETTINGS);
  });

  it('gives the awake state and defaults for damaged data, and never throws', () => {
    const texts = new Map<string, string>([
      ['pile-pals:session', 'not json'],
      ['pile-pals:session-settings', '{"version":2,"minutes":'],
    ]);
    const storage = createSessionStore(memory(texts));

    expect(storage.read(NOW, DAY)).toEqual({
      kind: 'awake',
      today: { start: DAY.start, usedMs: 0 },
      byParent: false,
    });
    expect(storage.settings()).toEqual(DEFAULT_SESSION_SETTINGS);
  });

  it('gives the defaults when the storage is blocked, and keeps a value for this run when its write fails', () => {
    expect(createSessionStore(blocked).settings()).toEqual(DEFAULT_SESSION_SETTINGS);
    expect(createSessionStore(blocked).read(NOW, DAY).kind).toBe('awake');

    const texts = new Map<string, string>();
    const storage = createSessionStore(refusing(texts));
    storage.storeSettings(SETTINGS);
    storage.write(ASLEEP);

    expect(storage.settings()).toEqual(SETTINGS);
    expect(storage.read(NOW, DAY)).toEqual(ASLEEP);
    expect(texts.size).toBe(0);
  });

  it('reads each key one time in a run', () => {
    const texts = new Map<string, string>();
    const first = createSessionStore(memory(texts));
    first.storeSettings(SETTINGS);
    const storage = createSessionStore(memory(texts));

    expect(storage.settings()).toEqual(SETTINGS);
    first.storeSettings(DEFAULT_SESSION_SETTINGS);
    expect(storage.settings()).toEqual(SETTINGS);
  });
});
