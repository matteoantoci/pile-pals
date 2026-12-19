import type { SessionAnswer, SunStage, SunStep } from '../../model';

/** The stage and the step of the sun after a list-open, for the sticker page. Ticket 03 plays the step. */
export type SunView = { readonly stage: SunStage; readonly step: SunStep | null };

/** The stage and the step of the answer of a list-open. Day when no session opened. */
export const sunFrom = (answer: SessionAnswer): SunView => ({
  stage: answer.state.kind === 'open' ? answer.state.shownStage : 'day',
  step: answer.step,
});
