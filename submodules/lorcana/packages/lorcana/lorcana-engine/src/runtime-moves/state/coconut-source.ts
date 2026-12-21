/**
 * Coconut source
 *
 * In the Coconut format each player may have one Coconut. Rulings (roadmap
 * plan 152): a Coconut is not a card of the game and is outside it (Q1): it is
 * never in play, never a card in any zone of the game, and can't be chosen,
 * targeted, counted or removed by card effects; its abilities are always on and
 * usable whenever they normally could be (Q15). It stops working when its
 * player leaves the game (Q2, Comprehensive Rules 9.2.3).
 *
 * The engine keeps the Coconut as a card instance in its player's `command`
 * zone, so every ability path keyed by card instances (definitions, controller,
 * bag entries, usage counters, logs) works unchanged, while every effect that
 * chooses or counts cards reads explicit zones that never include `command`.
 * The ability sources read it explicitly:
 *
 * - static abilities: `buildStaticEffectRegistry` adds Coconuts to its sources
 *   (never to its targets);
 * - triggered abilities: the printed-trigger scan reads the `command` zone;
 * - activated abilities: `activateAbility` accepts its player's Coconut, but not
 *   an ability that would exert or banish it.
 *
 * When its player leaves the game, `removePlayerFromGame` moves the Coconut out
 * of the game with the player's other cards, which ends its abilities.
 */

import type { Draft } from "mutative";
import type { MatchState, PlayerId } from "#core";
import type { LorcanaCoconutRule, LorcanaStartingInkwellRule } from "../../types";

/** Zone holding each player's Coconut (owner-scoped: `command:<playerId>`). */
export const COCONUT_ZONE = "command" as const;

/** Whether a zone key (`command` or `command:<playerId>`) is the Coconut zone. */
export function isCoconutZoneKey(zoneKey: string | undefined): boolean {
  return zoneKey === COCONUT_ZONE || (zoneKey?.startsWith(`${COCONUT_ZONE}:`) ?? false);
}

/**
 * The player's Coconut card ids, read straight from zone state. Empty without
 * a Coconut. Reads no zone registry, so it never scans the card index for a
 * zone that was never created and works with configs that have no `command` zone.
 */
export function getPlayerCoconutIds(
  state:
    | {
        readonly _zonesPrivate?: {
          readonly zoneCards?: Readonly<Record<string, readonly string[]>>;
        };
      }
    | undefined,
  playerId: string,
): readonly string[] {
  return state?._zonesPrivate?.zoneCards?.[`${COCONUT_ZONE}:${playerId}`] ?? [];
}

/** Card instances in a Coconut zone, in card-index order. Empty in a match without Coconuts. */
export function getCoconutSourceIds<T extends string>(
  cardIndex: Readonly<Record<T, { zoneKey: string } | undefined>>,
): T[] {
  return (Object.keys(cardIndex) as T[]).filter((cardId) =>
    isCoconutZoneKey(cardIndex[cardId]?.zoneKey),
  );
}

/**
 * Check a Coconut option against the match's players and decks.
 *
 * @param owners - card instance ids owned by each player (the match's cards maps)
 * @throws Error when the option is malformed or names a card the player doesn't own.
 */
export function validateCoconutRule(
  rule: LorcanaCoconutRule,
  playerIds: readonly string[],
  owners: Readonly<Record<string, readonly string[]>>,
  startingInkwell?: LorcanaStartingInkwellRule,
): void {
  if (!rule || typeof rule !== "object" || !rule.cardIds || typeof rule.cardIds !== "object") {
    throw new Error("matchRules.coconut.cardIds must map player ids to card ids");
  }
  const inkwellCardIds = new Set(
    startingInkwell?.source === "card-ids"
      ? Object.values(startingInkwell.cardIds ?? {}).flat()
      : [],
  );
  const seen = new Set<string>();
  for (const [playerId, cardId] of Object.entries(rule.cardIds)) {
    if (!playerIds.includes(playerId)) {
      throw new Error(`matchRules.coconut.cardIds names unknown player ${playerId}`);
    }
    if (typeof cardId !== "string" || !(owners[playerId] ?? []).includes(cardId)) {
      throw new Error(`matchRules.coconut.cardIds: ${String(cardId)} is not a card of ${playerId}`);
    }
    if (seen.has(cardId)) {
      throw new Error(`matchRules.coconut.cardIds lists ${cardId} twice`);
    }
    seen.add(cardId);
    if (inkwellCardIds.has(cardId)) {
      throw new Error(
        `matchRules.coconut.cardIds: ${cardId} is also in matchRules.startingInkwell.cardIds`,
      );
    }
  }
}

function reindexZone(draft: Draft<MatchState>, zoneKey: string): void {
  const cards = draft.ctx.zones.private.zoneCards[zoneKey] ?? [];
  for (const [index, cardId] of cards.entries()) {
    const entry = draft.ctx.zones.private.cardIndex[cardId];
    if (entry) {
      entry.index = index;
    }
  }
  const summary =
    draft.ctx.zones.public.zoneSummaries[zoneKey] ??
    (draft.ctx.zones.public.zoneSummaries[zoneKey] = { revision: 0, count: 0 });
  summary.count = cards.length;
  summary.revision += 1;
}

/**
 * Put each player's Coconut into their `command` zone. Runs in `boardSetup`,
 * after the decks are built and before any card is drawn, so the Coconut is
 * never part of the deck the player plays with.
 */
export function placeCoconuts(
  draft: Draft<MatchState>,
  playerIds: readonly string[],
  rule: LorcanaCoconutRule,
): void {
  for (const playerId of playerIds) {
    const cardId = rule.cardIds[playerId];
    if (!cardId) {
      continue;
    }
    const deckKey = `deck:${playerId}`;
    const commandKey = `${COCONUT_ZONE}:${playerId}`;
    const deck = draft.ctx.zones.private.zoneCards[deckKey] ?? [];
    if (!deck.includes(cardId)) {
      throw new Error(`matchRules.coconut.cardIds: ${cardId} is not in the deck of ${playerId}`);
    }

    draft.ctx.zones.private.zoneCards[deckKey] = deck.filter((id) => id !== cardId);
    draft.ctx.zones.private.zoneCards[commandKey] = [cardId];
    const entry = draft.ctx.zones.private.cardIndex[cardId];
    draft.ctx.zones.private.cardIndex[cardId] = {
      zoneKey: commandKey,
      index: 0,
      ownerID: (entry?.ownerID ?? playerId) as PlayerId,
      controllerID: (entry?.ownerID ?? playerId) as PlayerId,
    };

    reindexZone(draft, deckKey);
    reindexZone(draft, commandKey);
  }
}
