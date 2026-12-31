import type {
  CardInstanceId,
  CardRuntimeReadAPI,
  FrameworkReadAPI,
  PlayerId,
  RuntimeValidationResult,
} from "#core";
import type { LorcanaCardDefinition, PlayCardEffect } from "@tcg/lorcana-types";
import type { LorcanaRuntimeMoveParams } from "../../../types";
import { playCard } from "../../moves/core/play-card";
import { resolveShiftPlayDefinition } from "../../rules/granted-shift";
import { getOrBuildMoveRegistry } from "../../rules/move-registry-cache";
import {
  getAvailableInkDrops,
  getShiftRules,
  getSingTogetherThreshold,
  isSongCard,
} from "../../rules/play-card-rules";
import type { ActionResolutionInput, PlayCardExecutionContext } from "./types";

/**
 * "You may play it as if it were in your hand" for a revealed card (Kristoff's Lute, Dash Parr -
 * Super Fast). The player pays its ink cost or an alternate cost (CR 4.3.2.2), so each way to
 * pay is an option of its own, checked and paid by the playCard move itself.
 */

type PlayArgs = LorcanaRuntimeMoveParams["playCard"];
type RevealedPlayContext = {
  G: unknown;
  framework: FrameworkReadAPI;
  cards: CardRuntimeReadAPI;
};
type RevealedPlayInput = Pick<ActionResolutionInput, "eventSnapshot" | "inkDrops">;

/** The cards to choose for a way to pay: the character to shift onto, or who sings. */
export type RevealedPlayChoice = {
  candidateIds: CardInstanceId[];
  minSelections: number;
  maxSelections: number;
};

export function isRevealedPlay(effect: unknown): effect is PlayCardEffect & { from: "revealed" } {
  const record = effect as Partial<PlayCardEffect> | null | undefined;
  return (
    record?.type === "play-card" &&
    record.from === "revealed" &&
    record.cost !== "free" &&
    record.free !== true
  );
}

export function getRevealedCardId(input: RevealedPlayInput): CardInstanceId | undefined {
  return (input.eventSnapshot?.revealedCardIds as CardInstanceId[] | undefined)?.at(-1);
}

function validatePlay(ctx: RevealedPlayContext, args: PlayArgs): RuntimeValidationResult {
  return playCard.validate!({
    ...ctx,
    args,
    playerId: ctx.framework.state.currentPlayer,
    validationMode: "final",
    playedByEffect: true,
  } as unknown as Parameters<NonNullable<typeof playCard.validate>>[0]);
}

function getDefinition(ctx: RevealedPlayContext, cardId: CardInstanceId) {
  return ctx.cards.getDefinition(cardId) as LorcanaCardDefinition | undefined;
}

function getActivePlayerCards(ctx: RevealedPlayContext, zone: "play" | "hand"): CardInstanceId[] {
  return ctx.framework.zones.getCards({
    zone,
    playerId: ctx.framework.state.currentPlayer as PlayerId,
  }) as CardInstanceId[];
}

/** The playCard arguments that pay this way with these cards, the plainest first. */
function getPaymentVariants(
  ctx: RevealedPlayContext,
  effect: PlayCardEffect,
  cardId: CardInstanceId,
  selected: readonly CardInstanceId[],
): PlayArgs[] {
  if (effect.playMethod !== undefined && selected.length === 0) return [];
  if (effect.playMethod === "sing") {
    const together = { cardId, cost: "singTogether", singers: [...selected] } as PlayArgs;
    return selected.length === 1
      ? [{ cardId, cost: "sing", singer: selected[0] } as PlayArgs, together]
      : [together];
  }
  if (effect.playMethod === "shift") {
    const hand = getActivePlayerCards(ctx, "hand");
    const [shiftTarget, ...additional] = selected.filter((id) => !hand.includes(id));
    const discardCards = selected.filter((id) => hand.includes(id));
    return [
      {
        cardId,
        cost: "shift",
        shiftTarget,
        ...(additional.length > 0 ? { additionalShiftTargets: additional } : {}),
        ...(discardCards.length > 0 ? { discardCards } : {}),
      } as PlayArgs,
    ];
  }
  return [{ cardId, cost: "standard" }];
}

/** The legal way to pay with these cards, or why there is none. Ink drops fill a lack of ink. */
function findPayment(
  ctx: RevealedPlayContext,
  effect: PlayCardEffect,
  cardId: CardInstanceId,
  input: RevealedPlayInput,
  selected: readonly CardInstanceId[],
): { args: PlayArgs } | { failure: RuntimeValidationResult } {
  const playerId = ctx.framework.state.currentPlayer as PlayerId;
  const available = getAvailableInkDrops(
    ctx as unknown as Parameters<typeof getAvailableInkDrops>[0],
    playerId,
  );
  const drops =
    typeof input.inkDrops === "number"
      ? [input.inkDrops]
      : Array.from({ length: available + 1 }, (_, count) => count);
  let failure: RuntimeValidationResult = {
    valid: false,
    error: "Choose the character to shift onto or the characters who sing",
    errorCode: "RESOLVE_EFFECT_TARGETS_REQUIRED",
  };
  for (const variant of getPaymentVariants(ctx, effect, cardId, selected)) {
    for (const inkDrops of drops) {
      const args = (inkDrops > 0 ? { ...variant, inkDrops } : variant) as PlayArgs;
      const result = validatePlay(ctx, args);
      if (result.valid) return { args };
      failure = result;
    }
  }
  return { failure };
}

/** What to choose to play the card this way; undefined when it can't be played this way. */
export function getRevealedPlayChoice(
  ctx: RevealedPlayContext,
  effect: PlayCardEffect,
  input: RevealedPlayInput,
): RevealedPlayChoice | undefined {
  const cardId = getRevealedCardId(input);
  const definition = cardId ? getDefinition(ctx, cardId) : undefined;
  if (!cardId || !definition) return undefined;
  const canPay = (selected: readonly CardInstanceId[]) =>
    "args" in findPayment(ctx, effect, cardId, input, selected);
  const inPlay = getActivePlayerCards(ctx, "play");

  if (effect.playMethod === "sing") {
    if (!isSongCard(definition)) return undefined;
    if (getSingTogetherThreshold(definition) == null) {
      const singers = inPlay.filter((id) => canPay([id]));
      return singers.length > 0
        ? { candidateIds: singers, minSelections: 1, maxSelections: 1 }
        : undefined;
    }
    // Each may join when only the total is too low.
    const singers = inPlay.filter((id) => {
      const payment = findPayment(ctx, effect, cardId, input, [id]);
      return (
        "args" in payment ||
        (!payment.failure.valid && payment.failure.errorCode === "INSUFFICIENT_SING_TOGETHER_TOTAL")
      );
    });
    return singers.length > 0 && (canPay(singers) || singers.some((id) => canPay([id])))
      ? { candidateIds: singers, minSelections: 1, maxSelections: singers.length }
      : undefined;
  }

  if (effect.playMethod === "shift") {
    const shiftDefinition = resolveShiftPlayDefinition({
      registry: getOrBuildMoveRegistry(
        ctx as unknown as Parameters<typeof getOrBuildMoveRegistry>[0],
      ),
      playerId: ctx.framework.state.currentPlayer as PlayerId,
      cardDef: definition,
      zone: "hand",
    });
    const rules = getShiftRules(shiftDefinition);
    if (!rules) return undefined;
    const discardCount = rules.discardCost?.discardCards ?? 0;
    const discardType = rules.discardCost?.discardCardType;
    const discards =
      discardCount === 0
        ? []
        : getActivePlayerCards(ctx, "hand").filter((id) => {
            const card = getDefinition(ctx, id);
            return (
              !discardType ||
              (discardType === "song" ? isSongCard(card) : card?.cardType === discardType)
            );
          });
    if (discards.length < discardCount) return undefined;
    const bases = inPlay.filter((id) => canPay([id, ...discards.slice(0, discardCount)]));
    return bases.length > 0
      ? {
          candidateIds: [...bases, ...discards],
          minSelections: 1 + discardCount,
          maxSelections: Math.min(rules.multiShift?.maxTargets ?? 1, bases.length) + discardCount,
        }
      : undefined;
  }

  return canPay([]) ? { candidateIds: [], minSelections: 0, maxSelections: 0 } : undefined;
}

/** Checks the cards chosen to shift onto or to sing. */
export function validateRevealedPlay(
  ctx: RevealedPlayContext,
  effect: PlayCardEffect,
  input: RevealedPlayInput,
  selected: readonly CardInstanceId[],
): RuntimeValidationResult {
  const cardId = getRevealedCardId(input);
  if (!cardId) return { valid: true };
  const payment = findPayment(ctx, effect, cardId, input, selected);
  return "args" in payment ? { valid: true } : payment.failure;
}

/** Plays the revealed card. False when it can't be played with these cards. */
export function playRevealedCard(
  ctx: PlayCardExecutionContext,
  effect: PlayCardEffect,
  input: ActionResolutionInput,
  selected: readonly CardInstanceId[],
): boolean {
  const cardId = getRevealedCardId(input);
  if (!cardId) return false;
  const payment = findPayment(ctx, effect, cardId, input, selected);
  if (!("args" in payment)) return false;
  playCard.execute({
    ...ctx,
    args: { ...payment.args, enterPlayExerted: input.enterPlayExerted },
    playedByEffect: true,
  } as unknown as Parameters<typeof playCard.execute>[0]);
  return true;
}
