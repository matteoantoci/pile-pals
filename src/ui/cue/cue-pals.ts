// The 3 pals on the hill of the last-level cue (play-sessions spec, "Load scene with the last-song cue"; ticket 04):
// pictures from the level that is about to start when it has 3 different ones, else any 3 pals of the catalog.

import { catalog } from '../../model';
import type { GameState, PictureId } from '../../model';

type CueLevel = Pick<GameState, 'table' | 'deck' | 'dealt' | 'piles'>;

const PALS = 3;

/** The pals of the catalog: the cards with an animated twin, in catalog order. */
const CATALOG_PALS: readonly PictureId[] = catalog.cards
  .filter((card) => card.animation !== null)
  .map((card) => card.id);

/** The different pictures of the level that is about to start, in the order of the table, deck, and piles. */
const picturesOf = (level: CueLevel): readonly PictureId[] => [
  ...new Set([
    ...level.table.flatMap((stack) => stack.cards.map((card) => card.picture)),
    ...level.deck.map((card) => card.picture),
    ...(level.dealt ? [level.dealt.picture] : []),
    ...level.piles.flatMap((pile) => [
      ...(pile.picture ? [pile.picture] : []),
      ...pile.cards.map((card) => card.picture),
    ]),
  ]),
];

/** The 3 pals of the cue: 3 pictures of the level when it has them, else 3 pals of the catalog. */
export const cuePals = (level: CueLevel): readonly PictureId[] => {
  const pictures = picturesOf(level);
  return (pictures.length >= PALS ? pictures : CATALOG_PALS).slice(0, PALS);
};
