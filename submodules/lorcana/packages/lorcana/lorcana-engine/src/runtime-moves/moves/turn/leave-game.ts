// .agents/skills/lorcana-rules/references/disney-lorcana-comprehensive-rules/Disney-Lorcana-Comprehensive-Rules.md
// CR 2.3.3.4 (conceding loses), 9.2.3 (a player who loses leaves the game),
// 1.8.1.3 (the last player remaining wins), 3.4 (End-of-Turn Phase).

import type { MoveExecutionContext, PlayerId } from "#core";
import type { PendingActionEffect } from "../../../types";
import { getSeatOrder } from "../../../types/runtime-state";
import { resolveTurnOwnerId } from "../../../core/runtime/turn-owner";
import { getNextBagResolver, hasPendingBagItems } from "../../effects/triggered-abilities";
import { getOptionWithoutChooser } from "../../resolution/action-effects/composed-effect-resolver";
import { resolveEffect } from "../../resolution/resolve-effect";
import {
  dropPendingChoicesOf,
  getPlayersInGame,
  getPlayersRemainingAfter,
  removePlayerFromGame,
} from "../../state/player-removal";
import { abandonPendingChallenge, continuePendingChallengeResolution } from "../core/challenge";
import { leaveDuringSetup } from "../setup/leave-during-setup";
import { continuePendingTurnTransition } from "./pass-turn";

type LeaveGameContext = Pick<
  MoveExecutionContext,
  "G" | "playerId" | "query" | "framework" | "cards"
>;

/** Bound on chained choices a removed player could still be asked to make. */
const MAX_VOIDED_CHOICES = 20;

/**
 * A player loses outside the turn structure (concede, forfeit, clock). With one
 * player left the game ends in that player's favour (CR 1.8.1.3), which is
 * always the case in a two-player game. Otherwise the player leaves (CR 9.2.3)
 * and the game goes on. If it was their turn, that turn ends through the normal
 * End-of-Turn Phase (CR 3.4; the rules don't skip it for a player who leaves),
 * so the remaining players' end-of-turn abilities still happen, then play
 * passes to the next player still in the game. A challenge being resolved ends
 * with its attacking player; if another player leaves, it goes on.
 */
export function loseAndLeaveGame(ctx: LeaveGameContext, playerId: PlayerId, reason: string): void {
  const remainingPlayers = getPlayersRemainingAfter(ctx.G, playerId);
  if (remainingPlayers.length <= 1) {
    ctx.framework.events.endGame({ winner: remainingPlayers[0], reason });
    return;
  }
  if (ctx.framework.state.status.gameSegment === "startingAGame") {
    leaveDuringSetup(ctx, playerId);
    return;
  }

  removePlayerFromGame(ctx, playerId);
  voidPendingChoicesOf(ctx, playerId);
  // Read after the voided choices: answering one can finish a turn change.
  const turnOwner = resolveTurnOwnerId(ctx.framework.state, ctx.G);

  if (turnOwner === playerId) {
    abandonPendingChallenge(ctx);
    const transition = ctx.G.pendingTurnTransition;
    // Keep a turn change already under way; one that was starting the removed
    // player's turn ends that turn instead.
    if (
      !transition ||
      (transition.stage === "start-of-turn" && transition.nextPlayer === playerId)
    ) {
      ctx.G.pendingTurnTransition = { previousPlayer: playerId, stage: "end-of-turn" };
    }
  }

  if (ctx.framework.state.priority.holder === playerId) {
    ctx.framework.priority.setHolder(nextPriorityHolder(ctx, playerId, turnOwner));
  }

  // A turn transition or a challenge waiting only on the removed player's bag
  // entries or choices resumes now; one still waiting on other players resumes
  // as usual.
  if (
    hasPendingBagItems(ctx) ||
    ctx.framework.state.priority.pendingChoice ||
    ctx.G.pendingEffects.length > 0
  ) {
    return;
  }
  if (ctx.G.pendingTurnTransition) {
    continuePendingTurnTransition(ctx);
  } else if (ctx.G.challengeState) {
    continuePendingChallengeResolution(ctx);
  }
  returnPriorityToTurnPlayer(ctx);
}

/**
 * CR 9.2.3 removes what the leaving player added, not other players' effects:
 * a choice they were making for another player's effect is answered with no
 * selection when that is a legal answer (declining a "may", choosing up to
 * zero). A mandatory choice (pick an option, choose at least one card) is
 * skipped instead. Either way that effect's remaining steps still resolve.
 */
function voidPendingChoicesOf(ctx: LeaveGameContext, playerId: PlayerId): void {
  const priority = ctx.framework.state.priority as {
    pendingChoice?: { type: string; playerID: string; requestID: string };
  };
  for (let attempt = 0; attempt < MAX_VOIDED_CHOICES; attempt += 1) {
    const pending = ctx.G.pendingEffects.find((effect) => effect.chooserId === playerId);
    if (!pending) {
      break;
    }
    priority.pendingChoice = { type: "action-effect", playerID: playerId, requestID: pending.id };
    const moveCtx = {
      ...ctx,
      playerId,
      args: { effectId: pending.id, params: { resolveOptional: false, targets: [] } },
    } as unknown as Parameters<typeof resolveEffect.execute>[0];
    if (!resolveEffect.validate?.({ ...moveCtx, validationMode: "final" }).valid) {
      skipPendingStep(ctx, pending);
    }
    resolveEffect.execute(moveCtx);
  }
  dropPendingChoicesOf(ctx, playerId);
}

/**
 * Turn a pending step the leaving player can't answer with nothing into a
 * declined step, keeping the effect's later steps.
 */
function skipPendingStep(ctx: LeaveGameContext, pending: PendingActionEffect): void {
  // "Unless their player pays": they don't, as when the trigger was still waiting.
  // The same goes for a player who said they would but hasn't done it yet.
  const choice = pending.kind === "choice-selection" ? pending.effect : pending.pickedFrom;
  const option = choice ? getOptionWithoutChooser(ctx, { ...pending, effect: choice }) : undefined;
  const steps = option ? [option] : [];
  pending.kind = "optional-selection";
  pending.effect = { type: "sequence", steps } as PendingActionEffect["effect"];
  delete pending.selectionContext;
  delete pending.pickedFrom;
  const remainingEffects = pending.continuation?.remainingEffects;
  if (remainingEffects) {
    pending.continuation = { remainingEffects };
  } else {
    delete pending.continuation;
  }
}

/**
 * With nothing left to resolve, the turn player acts next. Whoever last resolved
 * a trigger may still hold priority, because it waited on the player who left.
 */
function returnPriorityToTurnPlayer(ctx: LeaveGameContext): void {
  // Read now: the turn change that just resumed may have started the next turn.
  const turnOwner = resolveTurnOwnerId(ctx.framework.state, ctx.G);
  if (
    !turnOwner ||
    !getPlayersInGame(ctx.G).includes(turnOwner) ||
    ctx.framework.state.status.gameEnded ||
    ctx.G.pendingTurnTransition ||
    ctx.G.challengeState ||
    hasPendingBagItems(ctx) ||
    ctx.framework.state.priority.pendingChoice ||
    ctx.G.pendingEffects.length > 0 ||
    ctx.framework.state.priority.holder === turnOwner
  ) {
    return;
  }
  ctx.framework.priority.setHolder(turnOwner);
}

function nextPriorityHolder(
  ctx: LeaveGameContext,
  removedPlayerId: PlayerId,
  turnOwner: PlayerId | undefined,
): PlayerId | undefined {
  const pendingChooser = ctx.framework.state.priority.pendingChoice?.playerID as
    | PlayerId
    | undefined;
  if (pendingChooser) {
    return pendingChooser;
  }
  const bagResolver = getNextBagResolver(ctx);
  if (bagResolver) {
    return bagResolver;
  }
  if (turnOwner && turnOwner !== removedPlayerId) {
    return turnOwner;
  }
  // The turn owner left: the next player still in the game, in seat order.
  const seats = getSeatOrder(ctx.G);
  const inGame = getPlayersInGame(ctx.G);
  const start = seats.indexOf(removedPlayerId);
  for (let offset = 1; offset <= seats.length; offset += 1) {
    const candidate = seats[(start + offset) % seats.length]!;
    if (inGame.includes(candidate)) {
      return candidate;
    }
  }
  return undefined;
}
