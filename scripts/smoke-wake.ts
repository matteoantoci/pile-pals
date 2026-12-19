// The wake-up scene in the smoke run (play-sessions spec, "Testing Decisions"): asleep with the rest time over, a tap
// on the night title plays the wake-up scene and the go button returns. The scenario clears the session keys and the
// save before and after it.

import { shows, tap } from './smoke-page.ts';
import { asleepOver, seedSession, sessionOf } from './smoke-session-store.ts';
import type { SessionRun } from './smoke-page.ts';

/** Asleep with the rest time over: a tap on the night title plays the wake-up and the go button returns. */
export const wakeTap = async ({ page, url, check }: SessionRun): Promise<void> => {
  await seedSession({ page, url, seed: asleepOver, clearSave: true });
  try {
    check('wake tap: the night title shows first light', await shows(page, '.night-title.night-rest-time-over'));
    check('wake tap: no go button before the tap', (await page.$('.go-button')) === null);
    await tap(page, '.night-title');
    check('wake tap: the tap plays the wake-up scene', await shows(page, '.title-scene.wake-title', 2000));
    const wakeLeft = await page.waitForSelector('.wake-title', { hidden: true, timeout: 7000 }).catch(() => false);
    check(
      'wake tap: the wake-up ends and the go button returns',
      wakeLeft !== false && (await page.$('.title .go-button')) !== null && (await page.$('.title-scene')) === null
    );
    check('wake tap: the session is awake', (await sessionOf(page)).kind === 'awake');
  } finally {
    await seedSession({ page, url, seed: null, clearSave: true });
  }
};
