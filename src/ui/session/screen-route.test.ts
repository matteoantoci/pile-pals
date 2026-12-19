import { describe, expect, it } from 'vitest';
import { sessionAfter, start } from '../../model';
import { loadGame, saveGame } from '../../shell/save';
import { shownScreen } from './screen-route';
import type { GameState, PlayDay, SessionSettings, SessionState } from '../../model';

const MIN = 60_000;
const H = 60 * MIN;
const DAY = 24 * H;
const SETTINGS: SessionSettings = { minutes: 15, dayMinutes: 45, restMinutes: 60, stopMinutes: 1200 };

const at = (day: number, hours: number, minutes = 0): number => day * DAY + hours * H + minutes * MIN;
const dayOf = (): PlayDay => ({ start: at(0, 5), stop: at(0, 20), next: at(1, 5) });

const today = { start: at(0, 5), usedMs: 0 };

describe('the screen that shows', () => {
  it('keeps the board and the sticker page while a session is open, and shows the title route otherwise', () => {
    const open = sessionAfter(
      { kind: 'awake', today, byParent: false },
      { type: 'list-open', now: at(0, 10), day: dayOf(), settings: SETTINGS }
    ).state;
    expect(shownScreen('level', open)).toBe('level');
    expect(shownScreen('level', { kind: 'awake', today, byParent: false })).toBe('title');
    expect(shownScreen('level', { kind: 'asleep', until: at(0, 11), today })).toBe('title');
    expect(shownScreen('title', open)).toBe('title');
    expect(shownScreen('parent', open)).toBe('parent');
  });

  it('shows the title route after a hidden gap ends the session on the board, and keeps the saved level', () => {
    const texts = new Map<string, string>();
    const storage = {
      getItem: (key: string) => texts.get(key) ?? null,
      setItem: (key: string, text: string) => {
        texts.set(key, text);
      },
      removeItem: (key: string) => {
        texts.delete(key);
      },
    };
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
    const level: GameState = start({ level: 1 }, 1);
    saveGame(level);

    let state: SessionState = sessionAfter(
      { kind: 'awake', today, byParent: false },
      { type: 'list-open', now: at(0, 10), day: dayOf(), settings: SETTINGS }
    ).state;
    state = sessionAfter(state, { type: 'count-start', now: at(0, 10) }).state;
    state = sessionAfter(state, { type: 'tick', now: at(0, 10, 0) + 15_000 }).state;
    state = sessionAfter(state, { type: 'hide', now: at(0, 10, 0) + 15_000 }).state;
    state = sessionAfter(state, { type: 'show', now: at(0, 11, 16), day: dayOf() }).state;

    expect(state).toMatchObject({ kind: 'asleep', until: at(0, 10) + 15_000 + H });
    expect(shownScreen('level', state)).toBe('title');
    expect(loadGame()?.state).toEqual(level);
  });
});
