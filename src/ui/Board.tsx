import { createSignal, flush, For, Show, untrack } from 'solid-js';
import { apply, dropCard, isFinished, MAX_COLUMNS, openCards, pileProgress, placeAnchor, tapDeck } from '../model';
import { saveGame } from '../shell/save';
import { boardLifecycle } from './board-lifecycle';
import { RewardPage } from './book';
import { celebrateLevel, parade } from './celebration';
import { startCoach } from './coach';
import { createCueBoard } from './cue/cue-board';
import { LastLevelCue } from './cue/LastLevelCue';
import { PileView } from './pile';
import { playEventSounds } from './sounds';
import { DeckView, raiseCard, TableView } from './table';
import { TopBar } from './top-bar';
import type { Action, CardId, GameState, Outcome, PileId } from '../model';
import type { Coach } from './coach';
import type { Hooks, Target } from './drag';
import type { SunView } from './session/sun-view';
import type { JSX } from '@solidjs/web';
import type { Accessor } from 'solid-js';

// The board draws the state and shows the events. It contains no game rule.
// The drag code owns the transform of each card. No JSX binding writes `transform` or `style` on `.card`.

/**
 * The drop targets: the centre of each pile box. The pile face rests at a smaller scale from its bottom edge, so the
 * centre of the face box is lower than the place of a card on the pile. The model decides if the pile accepts the card.
 */
const pileTargets = (): readonly Target[] =>
  [...document.querySelectorAll<HTMLElement>('[data-pile]')].flatMap((pile) => {
    const id = pile.dataset['pile'];
    if (id === undefined) {
      return [];
    }
    const box = pile.getBoundingClientRect();
    return [{ id, at: { x: box.left + box.width / 2, y: box.top + box.height / 2 } }];
  });

/** The action of a drop: a category card goes on a slot, and a picture card goes on a pile. The model decides. */
const dropAction = (state: GameState, cardId: CardId, pileId: PileId): Action =>
  openCards(state).some((card) => card.id === cardId && card.anchor)
    ? placeAnchor(cardId, pileId)
    : dropCard(cardId, pileId);

/** What the hooks need from the board: the newest state, the way to draw it, the coach, and the book page. */
type Game = {
  readonly current: () => GameState;
  readonly move: (state: GameState) => void;
  readonly show: () => void;
  readonly rest: () => void;
  readonly showReward: () => void;
};

/** The hooks of one card. A drop plays the sounds of its events and gives true when the card snapped. */
const cardHooks = (game: Game, cardId: CardId): Hooks => {
  let last = false;
  let completed: PileId | undefined;
  let flips: readonly CardId[] = [];
  return {
    targets: pileTargets,
    drop: (pileId) => {
      const outcome = apply(game.current(), dropAction(game.current(), cardId, pileId));
      last = outcome.events.some((event) => event.type === 'levelComplete');
      completed = outcome.events.find((event) => event.type === 'groupComplete')?.pileId;
      flips = outcome.events.flatMap((event) => (event.type === 'flipped' ? [event.cardId] : []));
      playEventSounds(outcome.events);
      game.move(outcome.state);
      return outcome.events.some((event) => event.type === 'snapped' || event.type === 'anchorPlaced');
    },
    landed: () => {
      flips.forEach((flipped) => raiseCard(flipped, (id) => cardHooks(game, id)));
      // The pile shows its new card before the parade copies read their places from the screen.
      game.show();
      const pile = completed === undefined ? undefined : game.current().piles.find((item) => item.id === completed);
      if (pile !== undefined) {
        parade(pile);
      }
      // The finished level is saved with its new sticker, so a reload opens the sticker book page again.
      saveGame(game.current());
      if (last) {
        celebrateLevel(game.showReward);
        return;
      }
      game.rest();
    },
  };
};

/** What the board draws, and the inputs of the table and of the sticker book page. */
type Levels = {
  readonly initial: Accessor<GameState>;
  readonly state: Accessor<GameState>;
  readonly reward: Accessor<boolean>;
  readonly hooksFor: (cardId: CardId) => Hooks;
  readonly onTapDeck: () => void;
  readonly act: (action: Action) => Outcome;
  readonly current: () => GameState;
  readonly coach: Coach;
};

/** The level that the board shows. `first` is the saved level, or a new game (App.tsx reads the save). */
const playLevels = (first: GameState, onRewardShown: () => void): Levels => {
  const [state, setState] = createSignal(first);
  const [reward, setReward] = createSignal(isFinished(first)); // A finished saved level opens on its sticker book page.
  // `model` is the state after the last move; the signal gets it when a card lands, at the end of its spring.
  let model = first;

  // The sticker actions of the book page. After `go`, the model and the save hold the next level.
  const act = (action: Action): Outcome => {
    const outcome = apply(model, action);
    model = outcome.state;
    playEventSounds(outcome.events);
    saveGame(model);
    return outcome;
  };

  // The coach shows the demos and the hints. A seen demo goes in the state and in the save at once.
  const coach = startCoach({
    current: () => model,
    record: (next) => {
      model = next;
      saveGame(model);
    },
  });

  const game: Game = {
    current: () => model,
    move: (next) => (model = next),
    // Solid 2 batches writes to the next microtask: flush draws the new card now, before the parade reads the screen.
    show: () => {
      setState(model);
      flush();
    },
    rest: coach.rest,
    showReward: () => {
      onRewardShown();
      setReward(true);
    },
  };

  return {
    initial: () => first,
    state,
    reward,
    hooksFor: (cardId) => cardHooks(game, cardId),
    onTapDeck: () => {
      act(tapDeck());
      setState(model);
      coach.rest();
    },
    act,
    current: () => model,
    coach,
  };
};

/**
 * One level, then its sticker book page. `onLeave` runs from the home button or the green arrow of the book page:
 * the save then holds the next level, and the app decides the next screen (play-sessions spec: the title, or the
 * goodbye after the last level). `onStickerShow` runs when the sticker page opens after a level, for the session's
 * list-open. `lastLevel` marks the board root with `data-last-level` for the whole last level, where the cue shows.
 * `sun` keeps the stage and the step of the sun for the sticker page.
 */
export const Board = (props: {
  readonly initial: GameState;
  readonly askTap: boolean;
  readonly lastLevel: boolean;
  readonly sun: SunView;
  readonly onStickerShow: () => void;
  readonly onLeave: () => void;
}): JSX.Element => {
  const { initial, state, reward, hooksFor, onTapDeck, act, current, coach } = playLevels(
    untrack(() => props.initial),
    () => props.onStickerShow()
  );
  const restored = untrack(() => props.askTap);
  const cue = createCueBoard({
    lastLevel: untrack(() => props.lastLevel),
    restored,
    level: untrack(() => props.initial),
    coach,
  });
  const gate = boardLifecycle(restored, cue.coach, current);

  // One grid for the whole board (styles.css): from top to bottom, the deck row, the slot row, and the columns.
  // Slot i is above column i for the grid only. The table draws each dealt card in a fixed place. A card that left
  // the table stays hidden in its place, so the other cards do not move under the finger.
  return (
    <main
      class="board"
      data-last-level={props.lastLevel ? '' : undefined}
      style={{ '--cols': String(Math.min(MAX_COLUMNS, Math.max(initial().piles.length, initial().table.length))) }}
    >
      <TopBar level={state().level} current={current} onHome={props.onLeave} />
      <DeckView initial={initial} state={state} hooksFor={hooksFor} onTap={onTapDeck} />
      <section class="piles">
        {/* For keyed={false} keeps the element of each pile, so a pile can animate the card that lands on it. */}
        <For each={state().piles} keyed={false}>
          {(pile) => <PileView pile={pile()} progress={pileProgress(state(), pile().id)} />}
        </For>
      </section>
      <TableView initial={initial} state={state} hooksFor={hooksFor} />
      <Show when={reward()}>
        <RewardPage book={state().book} act={act} done={props.onLeave} sun={props.sun} />
      </Show>
      <Show when={cue.visible()}>
        <LastLevelCue pals={cue.pals} onDone={cue.done} />
      </Show>
      <gate.View />
    </main>
  );
};
