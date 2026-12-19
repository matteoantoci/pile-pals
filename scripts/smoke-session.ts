// The play sessions in the smoke run (scripts/smoke.ts; play-sessions spec, "Testing Decisions"). These steps run
// after the other online steps, and before the offline step, which stays last. Each scenario clears the session keys
// and the save before and after it, so the other steps never meet a night title or a last level. The page clock
// starts at 10:00, so the stop time never stops a step.
// - `lastLevel`: an open session with `used >= limit`; go starts a level with `data-last-level` on the board root;
//   finish the level; the green arrow of the sticker page shows the night title with no go button.
// - `reloadAfterHide`: go opens a session; play part of a level; hide the page; reload: the open session and its used
//   time stay.
// - `budgetUsed`: awake pals with the day budget used; the title shows the night title.
// - `parentWake`: asleep for 1 h more; a reload, Reset, and Done keep the night title; "Open a new session now"
//   and Done play the wake-up scene on the title and the go button returns.

import { playLevel, setVisibility, shows, tap, wait } from './smoke-page.ts';
import { asleepHour, budgetUsed as budgetUsedState, seedSession, sessionOf, usedUp } from './smoke-session-store.ts';
import { wakeTap } from './smoke-wake.ts';
import type { Check, SessionRun } from './smoke-page.ts';
import type { Page } from 'puppeteer-core';

/** Taps the digits on the pad of the parent check, one after the other. Digit 0 is button 11 of the pad. */
const typeDigits = async (page: Page, digits: string): Promise<void> => {
  const [digit] = digits;
  if (digit === undefined) {
    return;
  }
  await tap(page, `.parent-pad button:nth-child(${digit === '0' ? '11' : digit})`);
  await wait(150);
  await typeDigits(page, digits.slice(1));
};

/** The release of the logo hold can tap the digit behind the finger. Two deletes clear the answer field. */
const clearParentAnswer = async (page: Page): Promise<void> => {
  await tap(page, '.parent-pad button[aria-label="Delete"]');
  await wait(100);
  await tap(page, '.parent-pad button[aria-label="Delete"]');
  await wait(100);
};

/** A press of 3.2 s on the logo opens the parent check, and the right answer opens the parent area. */
const openParentArea = async (page: Page, check: Check): Promise<boolean> => {
  const box = await (await page.$('.logo'))?.boundingBox();
  if (!box) {
    check('parent check: logo shows', false);
    return false;
  }
  await page.touchscreen.touchStart(box.x + box.width / 2, box.y + box.height / 2);
  await wait(3200);
  await page.touchscreen.touchEnd();
  check('parent check: the check shows', (await page.$('.parent-check')) !== null);
  const answer = await page.$eval('.parent-problem', (el) => {
    const [left = 0, right = 0] = (el.textContent.match(/\d+/gu) ?? []).map(Number);
    return String(left * right);
  });
  await wait(300);
  await clearParentAnswer(page);
  await typeDigits(page, answer);
  await tap(page, '.parent-ok');
  await wait(300);
  const open = (await page.$('.parent-area')) !== null;
  check('parent check: the right answer opens the parent area', open);
  return open;
};

/** Scrolls an element of the parent area into view and taps it. */
const tapInParent = async (page: Page, selector: string): Promise<void> => {
  await page.$eval(selector, (el) => el.scrollIntoView({ block: 'center' })).catch(() => undefined);
  await wait(100);
  await tap(page, selector);
};

/** Done closes the parent area. */
const done = async (page: Page): Promise<void> => {
  await tap(page, '.parent-bar button');
  await wait(300);
};

/** A Reset in the parent area keeps the night title and the session state. */
const resetKeepsNight = async (page: Page, check: Check): Promise<void> => {
  await tapInParent(page, '.reset-ask');
  await tapInParent(page, '.reset-confirm');
  await done(page);
  check('parent wake: Reset and Done keep the night title', (await page.$('.night-title')) !== null);
  check('parent wake: Reset and Done keep the session state', (await sessionOf(page)).kind === 'asleep');
};

/** An open session with its time used: go starts the last level with the cue, and the green arrow shows the night. */
const lastLevel = async ({ page, url, check }: SessionRun): Promise<void> => {
  const card = '.board .table .card:not(.gone), .board .deck-place .card';
  await seedSession({ page, url, seed: usedUp, clearSave: true });
  check('last level: the title shows with the go button', await shows(page, '.go-button'));
  await tap(page, '.go-button');
  check(
    'last level: the board shows with data-last-level under the cue, with no demo yet',
    (await shows(page, '.board[data-last-level] .pile-face')) &&
      (await shows(page, '.last-level-cue', 1000)) &&
      (await page.$('.demo')) === null
  );
  await tap(page, card);
  const still = await page.$eval(card, (el) => !el.classList.contains('lifted') && !el.getAttribute('style'));
  check('last level: a tap on a card during the cue does not move the card', still);
  const cueLeft = await page.waitForSelector('.last-level-cue', { hidden: true, timeout: 6000 }).catch(() => false);
  check(
    'last level: the cue leaves before the new demo shows and the level is played',
    cueLeft !== false &&
      (await shows(page, '.demo', 2500)) &&
      (await page.$('.last-level-cue')) === null &&
      (await page.$('.board[data-last-level]')) !== null
  );
  await playLevel(page, 0);
  const sticker = await shows(page, '.book.reward', 5000);
  check('last level: the sticker page shows', sticker);
  if (sticker) {
    await tap(page, '.book.reward .go-button');
  }
  check('last level: the green arrow shows the goodbye scene', await shows(page, '.goodbye-title', 2000));
  check('last level: night, no go', (await shows(page, '.night-title', 9000)) && (await page.$('.go-button')) === null);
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
  check('budget used: fade shows', await shows(page, '.title-to-night-title', 2000));
  await page.waitForSelector('.title-to-night-title', { hidden: true }).catch(() => undefined);
  check('budget used: fade', (await shows(page, '.title-to-night')) && !(await page.$('.title-to-night-title')));
  check('budget used: night, no go', (await shows(page, '.night-title')) && (await page.$('.go-button')) === null);
  check('budget used: asleep', (await sessionOf(page)).kind === 'asleep');
  await seedSession({ page, url, seed: null, clearSave: true });
};

/** The steps of parentWake after the seed, with the night title showing. */
const parentWakeSteps = async (page: Page, check: Check): Promise<void> => {
  await page.reload({ waitUntil: 'networkidle2' });
  check('parent wake: a reload shows the night title', await shows(page, '.night-title'));
  if (!(await openParentArea(page, check))) {
    return;
  }
  check(
    'parent wake: "Play sessions" is the first section',
    (await page.$eval('.parent-section h2', (el) => el.textContent)) === 'Play sessions'
  );
  check(
    'parent wake: the status shows the sleep',
    (await page.$eval('.play-sessions .parent-status', (el) => el.textContent)).startsWith('Asleep for')
  );
  check('parent wake: "Open a new session now" shows while asleep', (await page.$('.play-sessions-open')) !== null);
  await resetKeepsNight(page, check);
  if (!(await openParentArea(page, check))) {
    return;
  }
  await tapInParent(page, '.play-sessions-open');
  await wait(200);
  check('parent wake: open a new session makes the pals awake', (await sessionOf(page)).kind === 'awake');
  check('parent wake: the button hides while the pals are awake', (await page.$('.play-sessions-open')) === null);
  await done(page);
  check('parent wake: Done shows the wake-up scene on the title', await shows(page, '.title-scene.wake-title', 2000));
  check('parent wake: the night title is gone', (await page.$('.night-title')) === null);
  const wakeLeft = await page.waitForSelector('.wake-title', { hidden: true, timeout: 7000 }).catch(() => false);
  check(
    'parent wake: the wake-up ends and the go button returns',
    wakeLeft !== false && (await page.$('.title .go-button')) !== null && (await page.$('.title-scene')) === null
  );
};

/** Asleep for 1 h more: a reload and a Reset keep the night title; "Open a new session now" wakes the pals. */
const parentWake = async ({ page, url, check }: SessionRun): Promise<void> => {
  await seedSession({ page, url, seed: asleepHour, clearSave: true });
  try {
    await parentWakeSteps(page, check);
  } finally {
    await seedSession({ page, url, seed: null, clearSave: true });
  }
};

/** The session steps, with no session state and no save before and after them. */
export const sessionChecks = async (run: SessionRun): Promise<void> => {
  await lastLevel(run);
  await reloadAfterHide(run);
  await budgetUsed(run);
  await parentWake(run);
  await wakeTap(run);
  run.check('session steps: the session state is deleted', (await sessionOf(run.page)).kind === undefined);
};
