import type { PlayCardExecutionContext } from "./types";

/**
 * How many state transitions a public reveal window stays open.
 *
 * Matches the stateID-scoped window scry uses for revealed destinations
 * (scry-effect.ts): the revealed card stays visible while the effect resolves,
 * including any follow-up choice, and in the state right after it. A window
 * without an expiry never closes, so a revealed card left in (or returned to)
 * a deck would stay visible to every viewer it covers.
 */
const REVEAL_WINDOW_STATE_SPAN = 4;

export function revealWindowExpiry(ctx: PlayCardExecutionContext): { stateID: number } {
  return { stateID: (ctx.framework.state.stateID ?? 0) + REVEAL_WINDOW_STATE_SPAN };
}
