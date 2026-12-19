// The public interface of the game model. The UI and the tests import only from this file.
// The model is pure TypeScript: no DOM, no time, no audio.

export { dropCard, openCards, placeAnchor, tapDeck } from './apply';
export { endStage, restTimeOver, sessionAfter } from './session/session';
export { parentStatus } from './session/status';
export { nextChange } from './session/timed';
export { lastStartMinutes } from './session/time';
export {
  DAY_MINUTES,
  DAY_START_MINUTES,
  DAY_MS,
  DEFAULT_SESSION_SETTINGS,
  LEVEL_ALLOWANCE_MS,
  MINUTE_MS,
  REST_MINUTES,
  SESSION_MINUTES,
  STOP_MINUTES,
  SUN_STAGES,
} from './session/types';
export { restoreSession, restoreSessionSettings, storedSession, storedSessionSettings } from './session/stored';
export { catalog, palSize, pictureOf } from './catalog';
export { apply, go, isFinished, placeSticker } from './game';
export { MAX_COLUMNS } from './difficulty';
export { demoFor, hintFor, sawDemo } from './demos';
export type { Demo, Hint } from './demos';
export { pileProgress } from './pile-progress';
export type { PileProgress } from './pile-progress';
export { restore, SAVE_VERSION, snapshot } from './save';
export { start } from './start';
export { PAGE_SIZE } from './stickers';
export { titleScene } from './title';
export { isParentAnswer, parentProblem } from './parent';
export type { ParentProblem } from './parent';
export { readSaveCode, saveCode } from './save-code';
export type { TitlePile, TitleScene } from './title';
export type {
  Asleep,
  Open,
  PlayDay,
  SessionAnswer,
  SessionEvent,
  SessionSettings,
  SessionState,
  SessionStatus,
  SessionTime,
  SunStage,
  SunStep,
  TimedChange,
  Today,
} from './session/types';
export type { RestoreFailure, RestoreResult, RestoredGame, SaveData } from './save';
export type { Catalog, CatalogCard, CatalogGroup, PalSize, Picture } from './catalog';
export type {
  Action,
  Book,
  Card,
  CardId,
  DemoKind,
  GameEvent,
  GameState,
  GroupId,
  LevelAction,
  Outcome,
  Pile,
  PileId,
  PictureId,
  PlacedSticker,
  Position,
  Progress,
  Stack,
  StackId,
  Sticker,
  TableCard,
} from './types';
