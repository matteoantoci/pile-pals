// The play sessions in the smoke run (scripts/smoke.ts; play-sessions spec, "Testing Decisions"). These steps run
// after the other online steps, and before the offline step, which stays last. Each scenario clears the session keys
// and the save before and after it, so the other steps never meet a night title or a last level. The page clock
// starts at 10:00, so the stop time never stops a step.
// - `lastLevel`: an open session with `used >= limit`; go starts a level with `data-last-level` on the board root;
//   finish the level; the green arrow of the sticker page shows the night title with no go button.
// - `reloadAfterHide`: go opens a session; play part of a level; hide the page; reload: the open session and its used
//   time stay.
// - `budgetUsed`: awake pals with the day budget used; the title shows the night title.

import { playLevel, setVisibility, tap, wait } from './smoke-page.ts';
import { budgetUsed as budgetUsedState, seedSession, sessionOf, usedUp } from './smoke-session-store.ts';
import type { Page } from 'puppeteer-core';

type Check = (name: string, pass: boolean, detail?: string) => void;

export type SessionRun = {
  readonly page: Page;
  readonly url: string;
  readonly check: Check;
};

const shows = async (page: Page, selector: string, ms = 5000): Promise<boolean> =>
  page.waitForSelector(selector, { timeout: ms }).then(
    () => true,
    () => false
  );

/** An open session with its time used: go starts the last level, and the green arrow shows the night title. */
const lastLevel = async ({ page, url, check }: SessionRun): Promise<void> => {
  await seedSession({ page, url, seed: usedUp, clearSave: true });
  check('last level: the title shows with the go button', await shows(page, '.go-button'));
  await tap(page, '.go-button');
  check('last level: the board shows', await shows(page, '.board .pile-face'));
  check('last level: the board root has data-last-level', (await page.$('.board[data-last-level]')) !== null);
  await playLevel(page, 0);
  const sticker = await shows(page, '.book.reward', 5000);
  check('last level: the sticker page shows', sticker);
  if (sticker) {
    await tap(page, '.book.reward .go-button');
  }
  check('last level: the green arrow shows the night title', await shows(page, '.night-title', 2000));
  check('last level: the night title has no go button', (await page.$('.go-button')) === null);
  check('last level: the state is asleep', (await sessionOf(page)).kind === 'asleep');
  await seedSession({ page, url, seed: null, clearSave: true });
};

/** A hide writes the open session; a reload keeps it with its used time. */
const reloadAfterHide = async ({ page, url, check }: SessionRun): Promise<void> => {
  await seedSession({ page, url, seed: null, clearSave: true });
  check('reload after hide: the title shows', await shows(page, '.go-button'));
  await tap(page, '.go-button');
  check('reload after hide: the board shows', await shows(page, '.board .pile-face'));
  await wait(2000);
  await page.evaluate(setVisibility, 'hidden');
  await wait(200);
  const hidden = await sessionOf(page);
  check(
    'reload after hide: the hide writes the open session and its used time',
    hidden.kind === 'open' && Number(hidden.usedMs) >= 1500 && typeof hidden.hiddenAt === 'number',
    JSON.stringify(hidden)
  );
  await page.reload({ waitUntil: 'networkidle2' });
  check('reload after hide: the board shows again', await shows(page, '.board .pile-face'));
  await wait(500);
  const after = await sessionOf(page);
  check(
    'reload after hide: the open session and its used time stay',
    after.kind === 'open' && Number(after.usedMs) >= Number(hidden.usedMs),
    JSON.stringify(after)
  );
  await seedSession({ page, url, seed: null, clearSave: true });
};

/** Awake with the day budget used: the normal title turns into the night title, with no go button. */
const budgetUsed = async ({ page, url, check }: SessionRun): Promise<void> => {
  await seedSession({ page, url, seed: budgetUsedState, clearSave: true });
  check('budget used: the night title shows', await shows(page, '.night-title', 2000));
  check('budget used: the night title has no go button', (await page.$('.go-button')) === null);
  check('budget used: the state is asleep', (await sessionOf(page)).kind === 'asleep');
  await seedSession({ page, url, seed: null, clearSave: true });
};

/** The session steps, with no session state and no save before and after them. */
export const sessionChecks = async (run: SessionRun): Promise<void> => {
  await lastLevel(run);
  await reloadAfterHide(run);
  await budgetUsed(run);
  run.check('session steps: the session state is deleted', (await sessionOf(run.page)).kind === undefined);
};
