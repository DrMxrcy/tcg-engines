import type {
  CardInstanceId,
  CardRuntimeReadAPI,
  FrameworkReadAPI,
  PlayerId,
  RuntimeValidationResult,
} from "#core";
import type { LorcanaCardDefinition, PlayCardEffect } from "@tcg/lorcana-types";
import type { LorcanaRuntimeMoveParams } from "../../../types";
import { getExertItemsCostTargetRejection } from "../../moves/core/exert-items-cost-target";
import { playCard } from "../../moves/core/play-card";
import { resolveShiftPlayDefinition } from "../../rules/granted-shift";
import { getOrBuildMoveRegistry } from "../../rules/move-registry-cache";
import {
  getAvailableInkDrops,
  getShiftRules,
  getSingTogetherThreshold,
  isSongCard,
  resolveShiftTargetCandidates,
  type ShiftRules,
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

function getActivePlayerCards(
  ctx: RevealedPlayContext,
  zone: "play" | "hand" | "discard",
): CardInstanceId[] {
  return ctx.framework.zones.getCards({
    zone,
    playerId: ctx.framework.state.currentPlayer as PlayerId,
  }) as CardInstanceId[];
}

/** The Shift printed on the card and the one it is granted (Format Coconut), the cheapest first. */
function getShiftWays(
  ctx: RevealedPlayContext,
  cardId: CardInstanceId,
): { granted: boolean; rules: ShiftRules }[] {
  const cardDef = getDefinition(ctx, cardId);
  if (!cardDef) return [];
  const registry = getOrBuildMoveRegistry(
    ctx as unknown as Parameters<typeof getOrBuildMoveRegistry>[0],
  );
  const ways = [false, true].flatMap((granted) => {
    const rules = getShiftRules(
      resolveShiftPlayDefinition({
        registry,
        playerId: ctx.framework.state.currentPlayer as PlayerId,
        cardDef,
        zone: "hand",
        grantedShift: granted,
      }),
    );
    return rules ? [{ granted, rules }] : [];
  });
  return ways.sort((a, b) => (a.rules.inkCost ?? 0) - (b.rules.inkCost ?? 0));
}

/** Every group of `size` of these cards. */
function getGroups(cards: readonly CardInstanceId[], size: number): CardInstanceId[][] {
  if (size === 0) return [[]];
  return cards.flatMap((card, index) =>
    getGroups(cards.slice(index + 1), size - 1).map((group) => [card, ...group]),
  );
}

/** Whom to shift the card onto with this Shift, and what to discard for it. */
function getShiftChoice(
  ctx: RevealedPlayContext,
  rules: ShiftRules,
  canPay: (selected: readonly CardInstanceId[]) => boolean,
): RevealedPlayChoice | undefined {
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
  const { minTargets, maxTargets } = rules.multiShift ?? { minTargets: 1, maxTargets: 1 };
  const candidates = resolveShiftTargetCandidates(rules, getActivePlayerCards(ctx, "play"), (id) =>
    getDefinition(ctx, id),
  );
  const bases = new Set(
    getGroups(candidates, minTargets)
      .filter((group) => canPay([...group, ...discards.slice(0, discardCount)]))
      .flat(),
  );
  return bases.size > 0
    ? {
        candidateIds: [...bases, ...discards],
        minSelections: minTargets + discardCount,
        maxSelections: Math.min(maxTargets, bases.size) + discardCount,
      }
    : undefined;
}

/** The card's own alternate cost: how many cards of which kind, and the playCard arguments. */
type AlternateCost = {
  parts: { cards: CardInstanceId[]; count: number }[];
  toArgs: (selected: readonly CardInstanceId[]) => PlayArgs;
};

function getAlternateCost(
  ctx: RevealedPlayContext,
  cardId: CardInstanceId,
): AlternateCost | undefined {
  const playerId = ctx.framework.state.currentPlayer as PlayerId;
  const inPlay = getActivePlayerCards(ctx, "play");
  const discardedCharacters = getActivePlayerCards(ctx, "discard").filter(
    (id) => getDefinition(ctx, id)?.cardType === "character",
  );
  for (const ability of getDefinition(ctx, cardId)?.abilities ?? []) {
    if (ability.type !== "action") continue;
    switch (ability.alternativeCost) {
      case "sacrifice-item":
        return {
          parts: [
            {
              cards: inPlay.filter((id) => getDefinition(ctx, id)?.cardType === "item"),
              count: 1,
            },
          ],
          toArgs: ([sacrificeTarget]) =>
            ({ cardId, cost: "sacrifice", sacrificeTarget }) as PlayArgs,
        };
      case "exert-4-items":
        return {
          parts: [
            {
              cards: inPlay.filter(
                (id) =>
                  !getExertItemsCostTargetRejection(
                    ctx as unknown as Parameters<typeof getExertItemsCostTargetRejection>[0],
                    playerId,
                    id,
                  ),
              ),
              count: 4,
            },
          ],
          toArgs: (selected) =>
            ({ cardId, cost: "exert-items", exertTargets: [...selected] }) as PlayArgs,
        };
      case "put-toy-character-on-deck-bottom":
        return {
          parts: [
            {
              cards: discardedCharacters.filter((id) =>
                getDefinition(ctx, id)?.classifications?.includes("Toy"),
              ),
              count: 1,
            },
          ],
          toArgs: ([deckBottomTarget]) =>
            ({ cardId, cost: "put-on-deck-bottom", deckBottomTarget }) as PlayArgs,
        };
      case "put-5-character-cards-on-deck-bottom-to-shift":
        return {
          parts: [
            { cards: inPlay, count: 1 },
            { cards: discardedCharacters, count: 5 },
          ],
          toArgs: (selected) => {
            const deckBottomTargets = selected.filter((id) => discardedCharacters.includes(id));
            const shiftTarget = selected.find((id) => !deckBottomTargets.includes(id));
            return { cardId, cost: "shift", shiftTarget, deckBottomTargets } as PlayArgs;
          },
        };
    }
  }
  return undefined;
}

/** The cards that can pay the card's own alternate cost. */
function getAlternateChoice(
  ctx: RevealedPlayContext,
  cardId: CardInstanceId,
  canPay: (selected: readonly CardInstanceId[]) => boolean,
): RevealedPlayChoice | undefined {
  const parts = getAlternateCost(ctx, cardId)?.parts;
  if (!parts || parts.some(({ cards, count }) => cards.length < count)) return undefined;
  const count = parts.reduce((sum, part) => sum + part.count, 0);
  // The first part decides what is legal (which item, which character to shift onto).
  const [first, ...others] = parts;
  const rest = others.flatMap((part) => part.cards.slice(0, part.count));
  const legal = first!.cards.filter((id) => {
    const fill = first!.cards.filter((other) => other !== id).slice(0, first!.count - 1);
    return canPay([id, ...fill, ...rest]);
  });
  return legal.length >= first!.count
    ? {
        candidateIds: [...legal, ...others.flatMap(({ cards }) => cards)],
        minSelections: count,
        maxSelections: count,
      }
    : undefined;
}

/** The playCard arguments that pay this way with these cards, the plainest first. */
function getPaymentVariants(
  ctx: RevealedPlayContext,
  effect: PlayCardEffect,
  cardId: CardInstanceId,
  selected: readonly CardInstanceId[],
): PlayArgs[] {
  if (effect.playMethod !== undefined && selected.length === 0) return [];
  if (effect.playMethod === "alternate") {
    const cost = getAlternateCost(ctx, cardId);
    return cost ? [cost.toArgs(selected)] : [];
  }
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
    return getShiftWays(ctx, cardId).map(
      ({ granted }) =>
        ({
          cardId,
          cost: "shift",
          shiftTarget,
          ...(granted ? { grantedShift: true } : {}),
          ...(additional.length > 0 ? { additionalShiftTargets: additional } : {}),
          ...(discardCards.length > 0 ? { discardCards } : {}),
        }) as PlayArgs,
    );
  }
  return [{ cardId, cost: "standard" }];
}

/**
 * The legal way to pay with these cards, or why there is none. Ink drops fill a lack of ink; the
 * number the player sent goes first, but a number that can't be paid does not stop the play.
 */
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
  const drops = Array.from({ length: available + 1 }, (_, count) => count);
  if (typeof input.inkDrops === "number") drops.unshift(input.inkDrops);
  let failure: RuntimeValidationResult = {
    valid: false,
    error: "Choose the cards that pay for it",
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

  if (effect.playMethod === "alternate") return getAlternateChoice(ctx, cardId, canPay);

  if (effect.playMethod === "shift") {
    const choices = getShiftWays(ctx, cardId).flatMap(
      ({ rules }) => getShiftChoice(ctx, rules, canPay) ?? [],
    );
    const [first, second] = choices;
    // Printed and granted Shift ask for the same kind of answer: either one's characters.
    return first && second && first.minSelections === second.minSelections
      ? {
          candidateIds: [...new Set([...first.candidateIds, ...second.candidateIds])],
          minSelections: first.minSelections,
          maxSelections: Math.max(first.maxSelections, second.maxSelections),
        }
      : first;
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
