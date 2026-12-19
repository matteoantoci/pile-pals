// Browser smoke run of the built app: `pnpm smoke`. It is a dev tool, not a test of the game model.
// The `smoke` script in package.json runs `vite build` first, and scripts/smoke-preview.ts serves dist/.
// Chromium cannot show the iOS audio rules (see docs/agents/ios-device.md), so a pass here does not prove the
// iPhone behaviour. It uses the default install of Google Chrome on macOS.

import { launch } from 'puppeteer-core';
import { recordAudio } from './smoke-audio.ts';
import { nudgeChecks } from './smoke-nudge.ts';
import { offlineChecks } from './smoke-offline.ts';
import { playLevel, setVisibility, tap, wait } from './smoke-page.ts';
import { startPreview, stopPreview } from './smoke-preview.ts';
import { screenChecks } from './smoke-screen.ts';
import { daytimeClock } from './smoke-session-store.ts';
import { sessionChecks } from './smoke-session.ts';
import type { AudioRecord } from './smoke-audio.ts';
import type { Server } from './smoke-preview.ts';
import type { Browser, Page } from 'puppeteer-core';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const shown = async (page: Page, selector: string): Promise<boolean> => (await page.$(selector)) !== null;

/** Makes the page hidden and visible again, as a trip to the background does. */
const visitBackground = async (page: Page): Promise<void> => {
  await page.evaluate(setVisibility, 'hidden');
  await wait(300);
  await page.evaluate(setVisibility, 'visible');
  await wait(500);
};

const results: string[] = [];
const check = (name: string, pass: boolean, detail = ''): void => {
  results.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

const fresh = async (page: Page): Promise<void> => {
  await page.evaluate(() => {
    localStorage.clear();
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await wait(1500);
};

const emptyBook = async (page: Page): Promise<void> => {
  await fresh(page);
  await tap(page, '.book-button');
  await wait(600);
  check('empty book shows 12 places', (await page.$$('.book-spot')).length === 12);
};

const newGame = async (page: Page, audio: AudioRecord): Promise<void> => {
  await fresh(page);
  await tap(page, '.go-button');
  await wait(1200);
  check('new game: no sound gate', !(await shown(page, '.sound-gate')));
  check('new game: context runs', audio.contexts().endsWith('running'), audio.contexts());
};

const restoredBoard = async (page: Page, audio: AudioRecord): Promise<void> => {
  await page.reload({ waitUntil: 'networkidle2' });
  await wait(1500);
  check('restored board: sound gate shows', await shown(page, '.sound-gate'));
  audio.reset();
  await tap(page, '.sound-gate .go-button');
  await wait(800);
  check('gate tap: context runs', audio.contexts().endsWith('running'), audio.contexts());
};

const backgroundReturn = async (page: Page, audio: AudioRecord): Promise<void> => {
  await visitBackground(page);
  check('background return: sound gate shows', await shown(page, '.sound-gate'));
  audio.reset();
  await tap(page, '.sound-gate .go-button');
  await wait(800);
  const trace = audio.contexts();
  check(
    'background return: tap makes a new running context',
    trace.includes('closed') && trace.endsWith('running'),
    trace
  );
};

const levelEnd = async (page: Page, audio: AudioRecord): Promise<void> => {
  audio.reset();
  await playLevel(page, 0);
  check('level: sounds play', audio.sources() > 0, `${String(audio.sources())} sources`);
  await wait(1500);
  check('level end: confetti canvas', await shown(page, 'canvas'));
  await wait(1500);
  check('level end: sticker page', await shown(page, '.book'));
};

const runAll = async (browser: Browser, server: Server): Promise<void> => {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 763, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.evaluateOnNewDocument(daytimeClock);
  await page.goto(server.url, { waitUntil: 'networkidle2' });
  const audio = await recordAudio(await page.createCDPSession());
  await emptyBook(page);
  await newGame(page, audio);
  await restoredBoard(page, audio);
  await backgroundReturn(page, audio);
  await levelEnd(page, audio);
  await screenChecks({ browser, url: server.url, check });
  await nudgeChecks({ browser, url: server.url, check });
  await sessionChecks({ page, url: server.url, check });
  // Last: this step stops the preview server.
  await offlineChecks(page, async () => stopPreview(server), check);
};

const smoke = async (server: Server): Promise<void> => {
  const browser = await launch({ executablePath: CHROME, headless: true });
  try {
    await runAll(browser, server);
  } finally {
    await browser.close();
  }
};

const server = await startPreview();
try {
  await smoke(server);
} finally {
  await stopPreview(server);
}

console.log(results.join('\n'));
const failures = results.filter((line) => line.startsWith('FAIL'));
if (failures.length > 0) {
  throw new Error(`${String(failures.length)} smoke checks failed.`);
}
