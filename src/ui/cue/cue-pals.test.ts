import { describe, expect, it } from 'vitest';
import { catalog, start } from '../../model';
import { cuePals } from './cue-pals';
import type { Card, GameState, PictureId } from '../../model';

const levelPictures = (level: GameState): ReadonlySet<PictureId> =>
  new Set([
    ...level.table.flatMap((stack) => stack.cards.map((card) => card.picture)),
    ...level.deck.map((card) => card.picture),
    ...(level.dealt ? [level.dealt.picture] : []),
    ...level.piles.flatMap((pile) => [
      ...(pile.picture ? [pile.picture] : []),
      ...pile.cards.map((card) => card.picture),
    ]),
  ]);

const cardOf = (picture: PictureId, at: number): Card => ({
  id: `card-${String(at)}`,
  group: 'group',
  picture,
  anchor: false,
});

const levelOf = (pictures: readonly PictureId[]): GameState => ({
  ...start({ level: 1 }, 1),
  piles: [],
  deck: [],
  dealt: null,
  table: [{ id: 'stack-0', cards: pictures.map((picture, at) => ({ ...cardOf(picture, at), faceDown: false })) }],
});

describe('the pals of the last-level cue', () => {
  it.each(Array.from({ length: 20 }, (_, index) => index + 1))('takes 3 pictures from level %i', (levelNumber) => {
    const level = start({ level: levelNumber }, levelNumber * 7);
    const pals = cuePals(level);
    const pictures = levelPictures(level);
    expect(pals).toHaveLength(3);
    expect(new Set(pals).size).toBe(3);
    expect(pals.every((pal) => pictures.has(pal))).toBe(true);
  });

  it('falls back to 3 pals of the catalog when the level has fewer than 3 pictures', () => {
    const catalogPals = new Set(catalog.cards.filter((card) => card.animation !== null).map((card) => card.id));
    const pals = cuePals(levelOf(['dog', 'cat']));
    expect(pals).toHaveLength(3);
    expect(new Set(pals).size).toBe(3);
    expect(pals.every((pal) => catalogPals.has(pal))).toBe(true);
  });
});
