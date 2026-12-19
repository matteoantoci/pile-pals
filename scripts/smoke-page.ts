// The page helpers that all parts of the smoke run (scripts/smoke.ts) use.

import type { Page } from 'puppeteer-core';

export type Point = { readonly x: number; readonly y: number };

export type Check = (name: string, pass: boolean, detail?: string) => void;

export type SessionRun = {
  readonly page: Page;
  readonly url: string;
  readonly check: Check;
};

/** True when the selector shows within `ms`. */
export const shows = async (page: Page, selector: string, ms = 5000): Promise<boolean> =>
  page.waitForSelector(selector, { timeout: ms }).then(
    () => true,
    () => false
  );

export const wait = (ms: number): Promise<void> => {
  const { promise, resolve } = Promise.withResolvers<void>();
  setTimeout(resolve, ms);
  return promise;
};

/** Puts the page in the background or back to the front, as iOS does when the app hides. */
export const setVisibility = (state: string): void => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });
  document.dispatchEvent(new Event('visibilitychange'));
};

/** The centre of the element, or undefined when the element is not on the page. */
export const centre = async (page: Page, selector: string): Promise<Point | undefined> => {
  const box = await (await page.$(selector))?.boundingBox();
  return box ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : undefined;
};

/**
 * A touch tap on the centre of the element. Gives false when the element is not on the page.
 * On iOS only a tap starts the audio, so the run uses touch, not the mouse.
 */
export const tap = async (page: Page, selector: string): Promise<boolean> => {
  const point = await centre(page, selector);
  if (point) {
    await page.touchscreen.tap(point.x, point.y);
  }
  return point !== undefined;
};

const DRAG_STEPS = 12;
const MAX_DRAGS = 150;

type Path = { readonly from: Point; readonly to: Point };

/** Moves the finger in steps along the path. Each step waits for the one before it. */
const moveTouch = async (page: Page, { from, to }: Path, step: number): Promise<void> => {
  if (step > DRAG_STEPS) {
    return;
  }
  const part = step / DRAG_STEPS;
  await page.touchscreen.touchMove(from.x + (to.x - from.x) * part, from.y + (to.y - from.y) * part);
  await wait(16);
  await moveTouch(page, { from, to }, step + 1);
};

const drag = async (page: Page, from: Point, to: Point): Promise<void> => {
  await page.touchscreen.touchStart(from.x, from.y);
  await moveTouch(page, { from, to }, 1);
  await page.touchscreen.touchEnd();
  await wait(500);
};

/** Top cards that the finger can reach, and the drop place of each pile. The callback runs in the page, so it
 * holds all its code: the centre of an element is written in each map. */
const readTable = (page: Page): Promise<{ cards: Point[]; piles: Point[] }> =>
  page.evaluate(() => ({
    cards: [...document.querySelectorAll('.table .card:not(.gone), .deck-place .card')]
      .map((el) => ({ el, rect: el.getBoundingClientRect() }))
      .map(({ el, rect }) => ({ el, x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }))
      .filter(({ el, x, y }) => {
        const top = document.elementFromPoint(x, y);
        return top !== null && el.contains(top);
      })
      .map(({ x, y }) => ({ x, y })),
    piles: [...document.querySelectorAll('.pile')]
      .map((pile) => pile.getBoundingClientRect())
      .map((rect) => ({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 })),
  }));

/** Plays the level by trial: each reachable card goes to each pile, and the deck deals when no card shows. */
export const playLevel = async (page: Page, attempt: number): Promise<void> => {
  if (attempt >= MAX_DRAGS) {
    return;
  }
  const { cards, piles } = await readTable(page);
  const card = cards[attempt % Math.max(1, cards.length)];
  const pile = piles[Math.floor(attempt / Math.max(1, cards.length)) % Math.max(1, piles.length)];
  if (card && pile) {
    await drag(page, card, pile);
  } else if (!(await tap(page, '.deck'))) {
    return;
  }
  await playLevel(page, attempt + 1);
};
