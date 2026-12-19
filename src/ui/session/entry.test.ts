import { describe, expect, it } from 'vitest';
import { sessionAfter, start } from '../../model';
import { playOut } from '../../model/test-player';
import { entryEvents } from './entry';
import type { GameState, PlayDay, SessionSettings, SessionState } from '../../model';
import type { EnterableSession } from './entry';

const MIN = 60_000;
const H = 60 * MIN;
const DAY = 24 * H;
const SETTINGS: SessionSettings = { minutes: 15, dayMinutes: 45, restMinutes: 60, stopMinutes: 1200 };

const at = (day: number, hours: number, minutes = 0): number => day * DAY + hours * H + minutes * MIN;
const day = (): PlayDay => ({ start: at(0, 5), stop: at(0, 20), next: at(1, 5) });

const today = { start: at(0, 5), usedMs: 0 };
const awake: EnterableSession = { kind: 'awake', today, byParent: false };
const opened: SessionState = sessionAfter(awake, {
  type: 'list-open',
  now: at(0, 10),
  day: day(),
  settings: SETTINGS,
}).state;

const unfinished = (): GameState => start({ level: 1 }, 1);
const finished = (): GameState => playOut(start({ level: 1 }, 1)).end;

describe('the entry events of the board', () => {
  it('opens a session and starts the level in the awake state', () => {
    expect(entryEvents(unfinished(), awake)).toEqual(['list-open', 'level-start']);
  });

  it('starts the level only in the open state, so the stage does not move', () => {
    if (opened.kind !== 'open') {
      throw new Error('The test session did not open.');
    }
    expect(entryEvents(unfinished(), opened)).toEqual(['level-start']);
  });

  it('opens a finished saved level on the sticker page with list-open only, and writes no last-level record', () => {
    if (opened.kind !== 'open') {
      throw new Error('The test session did not open.');
    }
    const sunset: SessionState = { ...opened, shownStage: 'sunset' };
    expect(entryEvents(finished(), opened)).toEqual(['list-open']);

    const answer = sessionAfter(sunset, {
      type: 'list-open',
      now: at(0, 11),
      day: day(),
      settings: SETTINGS,
    });
    expect(answer.state).toMatchObject({ kind: 'open', shownStage: 'sunset', lastLevelAt: null });
    expect(answer.last).toBe(false);
  });
});
