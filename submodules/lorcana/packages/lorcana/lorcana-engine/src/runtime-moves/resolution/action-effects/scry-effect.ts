import type { LorcanaCardDefinition, ScryDestination, ScryEffect } from "@tcg/lorcana-types";
import { compareOperator } from "../../../rules/operator-utils";
import type { CardInstanceId, PlayerId, RuntimeValidationResult } from "#core";
import { createLorcanaLogProjection } from "../../../types";
import type { CardPlayedPayload, LorcanaG } from "../../../types/index";
import type { PlayCardExecutionContext } from "./types";
import { emitTriggeredLorcanaEvent } from "../../effects/triggered-abilities";
import { recordCardPutIntoInkwellThisTurn } from "../../state/turn-metrics";
import { cardHasName, cardMatchesNameFilter, offersExertedEntry } from "../../../card-utils";
import { getOrBuildMoveRegistry, type MoveRegistryCtx } from "../../rules/move-registry-cache";
import { isCardPlayRestricted } from "../../rules/play-restrictions";
import { findUnmetSelfPlayCondition } from "../../rules/static-ability-utils";
import { getEntersWithDamageAmount, getObservingEntersWithDamage } from "./play-card-effect";

export type ScryDestinationSelection = {
  zone: string;
  cards: CardInstanceId[];
};

type ResolvedScryEffectInput = {
  scryAmount?: number;
  destinations?: readonly { zone: string; cards: CardInstanceId | readonly CardInstanceId[] }[];
  selectedPlayerIds?: PlayerId[];
  lookedAtCards?: readonly CardInstanceId[];
  revealWindowIds?: readonly string[];
  /**
   * Player-chosen "enter play exerted" decision for cards routed into the
   * play zone via scry. Honored for characters whose printed text grants
   * an entry-mode option — Bodyguard keyword or a static
   * `may-enter-play-exerted` ability (e.g. Hamish, Hubert & Harris;
   * Mickey Mouse — Expedition Leader). See triage 2026-05-11 #11
   * (Down in New Orleans).
   */
  enterPlayExerted?: boolean;
};

export function revealScryCards(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  cards: CardInstanceId[],
  visibility: "all" | string[],
  targetPlayerId: PlayerId,
): string {
  const revealId = ctx.framework.zones.reveal(cards, visibility);
  if (visibility === "all") {
    for (const revealedCardId of cards) {
      ctx.framework.log(
        createLorcanaLogProjection(
          "lorcana.effect.resolve.revealTopCard",
          {
            playerId: cardPlayed.playerId,
            targetPlayerId,
            revealedCardId,
          },
          { mode: "PUBLIC" },
          "rules",
        ),
      );
    }
  }
  return revealId;
}

const VALID_SCRY_SELECTION: RuntimeValidationResult = { valid: true };

type SelfPlayConditionState = Parameters<typeof findUnmetSelfPlayCondition>[0]["state"];

type ScryValidationContext = {
  cards: Pick<PlayCardExecutionContext["cards"], "getDefinition">;
  G?: SelfPlayConditionState["G"];
  framework: {
    zones: Pick<PlayCardExecutionContext["framework"]["zones"], "getCards">;
    state?: Pick<SelfPlayConditionState, "priority" | "status" | "_zonesPrivate" | "_zonesPublic">;
  };
};

export function resolveScryDeckPlayerId(
  cardPlayed: CardPlayedPayload,
  selectedPlayerIds?: PlayerId[],
): PlayerId {
  return selectedPlayerIds && selectedPlayerIds.length > 0
    ? selectedPlayerIds[0]!
    : cardPlayed.playerId;
}

/**
 * Returns the top N cards of a player's deck for scry inspection.
 *
 * Deck ordering convention: index 0 = bottom, last index = top.
 * So "top N cards" are the last N elements of the zone array.
 */
export function getScryLookedAtCards(
  ctx: ScryValidationContext,
  deckPlayerId: PlayerId,
  amount?: number,
): CardInstanceId[] {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return [];
  }

  // Deck zone array: index 0 = bottom of deck, last index = top of deck.
  const deckCards = ctx.framework.zones.getCards({
    zone: "deck",
    playerId: deckPlayerId,
  }) as CardInstanceId[];

  const count = Math.min(amount, deckCards.length);
  // Slice the top N cards (last N elements).
  return deckCards.slice(deckCards.length - count);
}

function normalizeDestinationCards(cards: unknown): CardInstanceId[] {
  if (Array.isArray(cards)) {
    return cards
      .filter((cardId) => typeof cardId === "string")
      .map((cardId) => cardId as CardInstanceId);
  }

  return typeof cards === "string" ? [cards as CardInstanceId] : [];
}

export function isScryEffect(effect: unknown): effect is ScryEffect {
  return (
    typeof effect === "object" &&
    effect !== null &&
    "type" in effect &&
    (effect as { type?: unknown }).type === "scry"
  );
}

function normalizeActionDestinationSelections(
  destinations: ResolvedScryEffectInput["destinations"],
): ScryDestinationSelection[] {
  if (!Array.isArray(destinations)) {
    return [];
  }

  return destinations
    .map((destination) => {
      if (!destination || typeof destination !== "object" || Array.isArray(destination)) {
        return undefined;
      }

      const destinationRecord = destination as Record<string, unknown>;
      const zone = destinationRecord.zone;
      const cards = destinationRecord.cards;
      if (typeof zone !== "string" || zone.length === 0) {
        return undefined;
      }

      const normalizedCards = normalizeDestinationCards(cards);

      return {
        cards: normalizedCards,
        zone,
      };
    })
    .filter((selection): selection is ScryDestinationSelection => Boolean(selection));
}

function normalizeScryFilters(filters: unknown): Record<string, unknown>[] {
  if (Array.isArray(filters)) {
    return filters.filter((entry): entry is Record<string, unknown> =>
      Boolean(entry && typeof entry === "object"),
    );
  }

  if (filters && typeof filters === "object") {
    return [filters as Record<string, unknown>];
  }

  return [];
}

function evaluateSingleFilter(
  cardDefinition: LorcanaCardDefinition | undefined,
  filter: Record<string, unknown>,
): boolean {
  const filterType = String(filter.type ?? "");
  const cardType = cardDefinition?.cardType;
  switch (filterType) {
    case "and": {
      const subFilters = Array.isArray(filter.filters)
        ? (filter.filters as Record<string, unknown>[])
        : [];
      return subFilters.every((sub) => evaluateSingleFilter(cardDefinition, sub));
    }
    case "or": {
      const subFilters = Array.isArray(filter.filters)
        ? (filter.filters as Record<string, unknown>[])
        : [];
      return (
        subFilters.length === 0 ||
        subFilters.some((sub) => evaluateSingleFilter(cardDefinition, sub))
      );
    }
    case "not": {
      const inner = filter.filter as Record<string, unknown> | undefined;
      if (!inner || typeof inner !== "object") {
        return true;
      }
      return !evaluateSingleFilter(cardDefinition, inner);
    }
    case "has-name":
      return (
        typeof filter.name === "string" &&
        Boolean(cardDefinition && cardHasName(cardDefinition, filter.name))
      );
    case "name":
      return Boolean(cardDefinition && cardMatchesNameFilter(cardDefinition, filter));
    case "card-type":
      return typeof filter.cardType === "string" && cardType === (filter.cardType as string);
    case "cost":
    case "cost-comparison": {
      const cardCost =
        typeof cardDefinition?.cost === "number" ? (cardDefinition.cost as number) : 0;
      const threshold =
        typeof filter.value === "number" ? (filter.value as number) : Number(filter.value ?? 0);
      const comparison = String(filter.comparison ?? "eq");
      return compareOperator(cardCost, comparison, threshold);
    }
    case "classification":
    case "has-classification": {
      if (typeof filter.classification !== "string") {
        return false;
      }
      const classifications = Array.isArray(cardDefinition?.classifications)
        ? (cardDefinition.classifications as unknown[])
        : [];
      return classifications.includes(filter.classification);
    }
    case "has-keyword":
      return (
        typeof filter.keyword === "string" &&
        Array.isArray(cardDefinition?.abilities) &&
        cardDefinition.abilities.some(
          (ability: unknown) =>
            ability !== null &&
            typeof ability === "object" &&
            "type" in ability &&
            ability.type === "keyword" &&
            "keyword" in ability &&
            ability.keyword === filter.keyword,
        )
      );
    case "is-song":
    case "song":
      return cardDefinition?.cardType === "action" && cardDefinition?.actionSubtype === "song";
    default:
      return true;
  }
}

/**
 * A "play" destination plays the card, so "You can't play this character unless ..."
 * gates it like any other play (CR 4.3.2; Clawhauser - Safety Officer).
 */
function isScryPlayBlockedBySelfPlayCondition(
  ctx: ScryValidationContext,
  cardId: CardInstanceId,
  destination: ScryDestination,
  playerId: PlayerId | undefined,
): boolean {
  const state = ctx.framework.state;
  if (destination.zone !== "play" || !playerId || !state || !ctx.G) {
    return false;
  }
  const getDefinition = (instanceId: CardInstanceId) =>
    ctx.cards.getDefinition(instanceId) as LorcanaCardDefinition | undefined;
  return (
    findUnmetSelfPlayCondition({
      definition: getDefinition(cardId),
      state: {
        priority: state.priority,
        status: state.status,
        _zonesPrivate: state._zonesPrivate,
        _zonesPublic: state._zonesPublic,
        G: ctx.G,
      },
      controllerId: playerId,
      getDefinitionByInstanceId: getDefinition,
    }) !== undefined
  );
}

/** "Opponents can't play actions" also covers a "play" destination (Pete - Games Referee). */
function isScryPlayRestricted(
  ctx: ScryValidationContext,
  cardId: CardInstanceId,
  destination: ScryDestination,
  playerId: PlayerId | undefined,
): boolean {
  const state = ctx.framework.state;
  const G = ctx.G;
  if (destination.zone !== "play" || !playerId || !state || !G) {
    return false;
  }
  return isCardPlayRestricted({
    definition: ctx.cards.getDefinition(cardId) as LorcanaCardDefinition | undefined,
    playerId,
    currentTurn: state.status?.turn ?? 1,
    temporaryPlayerRestrictions: (G as LorcanaG).temporaryPlayerRestrictions,
    getStaticRegistry: () => ({
      registry: getOrBuildMoveRegistry(ctx as unknown as MoveRegistryCtx),
      state: { ...state, G },
    }),
  });
}

function passesScryFilter(
  ctx: ScryValidationContext,
  cardId: CardInstanceId,
  destination: ScryDestination,
  playerId?: PlayerId,
): boolean {
  if (
    isScryPlayBlockedBySelfPlayCondition(ctx, cardId, destination, playerId) ||
    isScryPlayRestricted(ctx, cardId, destination, playerId)
  ) {
    return false;
  }
  const filters = normalizeScryFilters(destination.filters ?? destination.filter);
  if (filters.length === 0) {
    return true;
  }

  const cardDefinition = ctx.cards.getDefinition(cardId) as LorcanaCardDefinition | undefined;

  return scryDestinationAcceptsDefinition(cardDefinition, destination);
}

/**
 * The destination filter validateScrySelection applies, for a caller that holds
 * the card's definition (the automation planner), so a planned scry selection
 * never fails validation on a filter.
 */
export function scryDestinationAcceptsDefinition(
  cardDefinition: LorcanaCardDefinition | undefined,
  destination: ScryDestination,
): boolean {
  const filters = normalizeScryFilters(destination.filters ?? destination.filter);
  return filters.every((filter) => evaluateSingleFilter(cardDefinition, filter));
}

/**
 * Fewest cards that go to the destination. With a filter, never more than match it
 * ("If it's a character card, put it into your hand").
 */
export function getScryDestinationMin(
  destination: ScryDestination,
  lookedAtCount: number,
  countMatching: () => number,
): number {
  if (lookedAtCount < (destination.requiresLookedAtLeast ?? 0)) return 0;
  const min =
    typeof destination.min === "number" && Number.isFinite(destination.min) && destination.min >= 0
      ? destination.min
      : 0;
  const hasFilter = normalizeScryFilters(destination.filters ?? destination.filter).length > 0;
  // CR 1.2.3: with fewer cards to look at than asked for, the player does as much as possible.
  return min > 0 && hasFilter ? Math.min(min, countMatching()) : Math.min(min, lookedAtCount);
}

function getScryDestinationMax(destination: ScryDestination): number {
  return typeof destination.max === "number" &&
    Number.isFinite(destination.max) &&
    destination.max >= 0
    ? destination.max
    : Number.POSITIVE_INFINITY;
}

function createInvalidScrySelection(error: string): RuntimeValidationResult {
  return {
    valid: false,
    error,
    errorCode: "INVALID_RESOLVE_EFFECT_SCRY_DESTINATIONS",
  };
}

export function validateScrySelection(
  ctx: ScryValidationContext,
  cardPlayed: CardPlayedPayload,
  effect: ScryEffect,
  resolvedInput: ResolvedScryEffectInput,
): RuntimeValidationResult {
  const destinations = effect.destinations ?? [];
  if (destinations.length === 0) {
    return VALID_SCRY_SELECTION;
  }
  const scryDeckPlayerId = resolveScryDeckPlayerId(cardPlayed, resolvedInput.selectedPlayerIds);

  // Top-of-deck cards that were looked at. Prefer the pre-resolved set (stored
  // in the pending effect) over re-reading from the deck zone.
  const lookedAtCards =
    resolvedInput.lookedAtCards && resolvedInput.lookedAtCards.length > 0
      ? [...resolvedInput.lookedAtCards]
      : (() => {
          const amount =
            typeof resolvedInput.scryAmount === "number" &&
            Number.isFinite(resolvedInput.scryAmount) &&
            resolvedInput.scryAmount > 0
              ? resolvedInput.scryAmount
              : undefined;
          if (!amount) {
            return [];
          }

          const deckPlayerId = resolveScryDeckPlayerId(cardPlayed, resolvedInput.selectedPlayerIds);
          return getScryLookedAtCards(ctx, deckPlayerId, amount);
        })();
  if (lookedAtCards.length === 0) {
    return VALID_SCRY_SELECTION;
  }

  const destinationSelections = normalizeActionDestinationSelections(resolvedInput.destinations);
  const selectionsByZone = new Map<string, CardInstanceId[][]>();
  for (const selection of destinationSelections) {
    const queuedSelections = selectionsByZone.get(selection.zone) ?? [];
    queuedSelections.push(selection.cards);
    selectionsByZone.set(selection.zone, queuedSelections);
  }

  const validLookedCards = new Set<CardInstanceId>(lookedAtCards);
  const explicitlySelectedCards = new Set<CardInstanceId>();

  for (const selection of destinationSelections) {
    for (const cardId of selection.cards) {
      if (!validLookedCards.has(cardId)) {
        return createInvalidScrySelection(
          "Selected scry cards must come from the looked-at cards.",
        );
      }

      if (explicitlySelectedCards.has(cardId)) {
        return createInvalidScrySelection(
          "Each looked-at card can only be selected for one scry destination.",
        );
      }

      explicitlySelectedCards.add(cardId);
    }
  }

  const assignedCards = new Set<CardInstanceId>();
  for (const destination of destinations) {
    const queuedSelections = selectionsByZone.get(destination.zone) ?? [];
    const requestedSelection = queuedSelections.length > 0 ? queuedSelections.shift()! : [];
    const eligibleCount =
      destination.allOrNone === true
        ? lookedAtCards.filter(
            (cardId) =>
              !assignedCards.has(cardId) &&
              passesScryFilter(ctx, cardId, destination, scryDeckPlayerId),
          ).length
        : 0;

    for (const cardId of requestedSelection) {
      if (assignedCards.has(cardId)) {
        return createInvalidScrySelection(
          "A card already assigned to a scry destination cannot be selected for another destination.",
        );
      }
      if (!passesScryFilter(ctx, cardId, destination, scryDeckPlayerId)) {
        return createInvalidScrySelection(
          `Selected card cannot be placed into scry destination ${destination.zone}.`,
        );
      }
    }

    const maxCards = getScryDestinationMax(destination);
    if (requestedSelection.length > maxCards) {
      return createInvalidScrySelection(
        `Too many cards were selected for scry destination ${destination.zone}.`,
      );
    }

    let cardsForDestination = [...requestedSelection];
    for (const cardId of requestedSelection) {
      assignedCards.add(cardId);
    }

    if (destination.remainder) {
      const remainderCards = lookedAtCards
        .filter((cardId) => !assignedCards.has(cardId))
        .filter((cardId) => passesScryFilter(ctx, cardId, destination, scryDeckPlayerId));
      const remainingSlots = Number.isFinite(maxCards)
        ? Math.max(0, maxCards - cardsForDestination.length)
        : remainderCards.length;
      const addedFromRemainder = remainderCards.slice(0, remainingSlots);
      cardsForDestination = [...cardsForDestination, ...addedFromRemainder];
      for (const cardId of addedFromRemainder) {
        assignedCards.add(cardId);
      }
    }

    if (
      lookedAtCards.length < (destination.requiresLookedAtLeast ?? 0) &&
      cardsForDestination.length > 0
    ) {
      return createInvalidScrySelection(
        `Not enough looked-at cards for scry destination ${destination.zone}.`,
      );
    }
    const min = getScryDestinationMin(
      destination,
      lookedAtCards.length,
      () =>
        lookedAtCards.filter((cardId) =>
          passesScryFilter(ctx, cardId, destination, scryDeckPlayerId),
        ).length,
    );
    if (cardsForDestination.length < min) {
      return createInvalidScrySelection(
        `Not enough cards were selected for scry destination ${destination.zone}.`,
      );
    }
    if (
      destination.allOrNone === true &&
      cardsForDestination.length > 0 &&
      cardsForDestination.length < Math.min(eligibleCount, maxCards)
    ) {
      return createInvalidScrySelection(
        `Scry destination ${destination.zone} takes all matching cards or none of them.`,
      );
    }
  }

  for (const queuedSelections of selectionsByZone.values()) {
    if (queuedSelections.length > 0) {
      return createInvalidScrySelection("Selected scry destinations do not match this effect.");
    }
  }

  return VALID_SCRY_SELECTION;
}

/**
 * A look inside another effect ("you may look", a choice, a sequence) shows its
 * cards only once that effect gets there. An answer that already places cards was
 * made without seeing them, and its minimums cannot be checked yet.
 */
export const EARLY_SCRY_DESTINATIONS = {
  valid: false,
  error: "Cards can only be placed after they were looked at",
  errorCode: "SCRY_CARDS_NOT_LOOKED_AT",
} as const satisfies RuntimeValidationResult;

/**
 * Moves scry cards to their chosen destination zone.
 *
 * Deck ordering convention: index 0 = bottom, last index = top.
 * - "deck-bottom": inserts at index 0 (bottom of deck).
 * - "deck-top": appends to end (top of deck) — moveCard without an
 *   explicit index appends to the end by default.
 */
function moveDestinationCards(
  cardsForDestination: CardInstanceId[],
  destination: ScryDestination,
  zonePlayerId: string,
  ctx: PlayCardExecutionContext,
  options?: { enterPlayExerted?: boolean },
): void {
  switch (destination.zone) {
    case "hand":
      for (const cardId of cardsForDestination) {
        ctx.framework.zones.moveCard(cardId, {
          playerId: zonePlayerId,
          zone: "hand",
        });
      }
      break;
    case "deck-bottom": {
      // index 0 = bottom of deck
      for (const cardId of cardsForDestination) {
        ctx.framework.zones.moveCard(
          cardId,
          { playerId: zonePlayerId, zone: "deck" },
          { index: 0 },
        );
      }
      break;
    }
    case "deck-top":
      // No explicit index → appends to end = top of deck
      for (const cardId of cardsForDestination) {
        ctx.framework.zones.moveCard(cardId, {
          playerId: zonePlayerId,
          zone: "deck",
        });
      }
      break;
    case "discard":
      for (const cardId of cardsForDestination) {
        ctx.framework.zones.moveCard(cardId, {
          playerId: zonePlayerId,
          zone: "discard",
        });
      }
      break;
    case "inkwell":
      for (const cardId of cardsForDestination) {
        const sourceZoneKey = ctx.framework.zones.getCardZone(cardId);
        const isPrivateSource =
          typeof sourceZoneKey === "string" &&
          (sourceZoneKey === "hand" ||
            sourceZoneKey.startsWith("hand:") ||
            sourceZoneKey === "deck" ||
            sourceZoneKey.startsWith("deck:"));
        const isFaceUp = destination.facedown === false;
        ctx.framework.zones.moveCard(cardId, {
          playerId: zonePlayerId,
          zone: "inkwell",
        });
        recordCardPutIntoInkwellThisTurn(ctx, cardId);
        const state = destination.exerted === false ? "ready" : "exerted";
        ctx.cards.patchMeta(cardId, {
          publicFaceState: isFaceUp ? "faceUp" : "faceDown",
          state,
          unseenInk: undefined,
        });
        emitTriggeredLorcanaEvent(
          ctx,
          "cardInked",
          {
            playerId: zonePlayerId as PlayerId,
            cardId,
            from: sourceZoneKey ?? "unknown",
            to: `inkwell:${zonePlayerId}`,
            exerted: state === "exerted",
            private: isPrivateSource && !isFaceUp,
          },
          {
            event: "ink",
            playerId: zonePlayerId as PlayerId,
            subjectCardId: cardId,
            fromZone: sourceZoneKey,
          },
        );
      }
      break;
    case "play": {
      const playDest = destination as { entersExerted?: boolean };
      for (const cardId of cardsForDestination) {
        const definition = ctx.cards.getDefinition(cardId) as LorcanaCardDefinition | undefined;
        const cardType = definition?.cardType;
        ctx.framework.zones.moveCard(cardId, {
          playerId: zonePlayerId,
          zone: "play",
        });
        // Per-destination `entersExerted` (from the scry rule definition) takes
        // precedence. Otherwise, honor the player's `enterPlayExerted` choice
        // for characters whose printed text grants a "may enter exerted"
        // option — either via the Bodyguard keyword or via the static
        // `may-enter-play-exerted` ability (e.g. Hamish, Hubert & Harris;
        // Mickey Mouse — Expedition Leader). The rest of the engine treats
        // both as entry-mode-bearing cards.
        const offersEntryModeChoice =
          options?.enterPlayExerted === true &&
          cardType === "character" &&
          definition !== undefined &&
          offersExertedEntry(definition);
        if (playDest.entersExerted === true || offersEntryModeChoice) {
          ctx.cards.patchMeta(cardId, { state: "exerted", isDrying: true });
        } else {
          ctx.cards.patchMeta(cardId, { isDrying: true });
        }
        // A character played for free still enters with its printed and observed entry
        // damage (e.g. HARSH CRITIQUE), as in a normal play (CR 6.6.1).
        if (cardType === "character") {
          const entryDamage =
            getEntersWithDamageAmount(definition) +
            getObservingEntersWithDamage(ctx, definition, zonePlayerId as PlayerId, cardId);
          if (entryDamage > 0) {
            ctx.cards.patchMeta(cardId, { damage: entryDamage });
          }
        }
      }
      break;
    }
  }
}

/** Resolves the scry and returns the cards it moved into play. */
export function resolveScryEffect(
  ctx: PlayCardExecutionContext,
  cardPlayed: CardPlayedPayload,
  effect: ScryEffect,
  resolvedInput: ResolvedScryEffectInput,
): CardInstanceId[] {
  const amount =
    typeof resolvedInput.scryAmount === "number" &&
    Number.isFinite(resolvedInput.scryAmount) &&
    resolvedInput.scryAmount > 0
      ? resolvedInput.scryAmount
      : undefined;
  if (!amount) {
    return [];
  }

  const deckPlayerId = resolveScryDeckPlayerId(cardPlayed, resolvedInput.selectedPlayerIds);
  // Top-of-deck cards to inspect. Prefer pre-resolved cards (from a preceding
  // reveal-top-card step) over re-reading from the deck zone.
  const lookedAtCards =
    resolvedInput.lookedAtCards && resolvedInput.lookedAtCards.length > 0
      ? [...resolvedInput.lookedAtCards]
      : getScryLookedAtCards(ctx, deckPlayerId, amount);
  const initialRevealIds = Array.isArray(resolvedInput.revealWindowIds)
    ? [...resolvedInput.revealWindowIds]
    : [];
  if (lookedAtCards.length > 0) {
    if (initialRevealIds.length === 0) {
      initialRevealIds.push(
        revealScryCards(
          ctx,
          cardPlayed,
          lookedAtCards,
          effect.revealAll ? "all" : [cardPlayed.playerId],
          deckPlayerId,
        ),
      );
    }
  }

  if (lookedAtCards.length === 0) {
    return [];
  }

  const currentStateID = ctx.framework.state.stateID ?? 0;

  const destinationSelections = normalizeActionDestinationSelections(resolvedInput.destinations);
  const selectedByZone = new Map<string, CardInstanceId[][]>();
  for (const selection of destinationSelections) {
    const queued = selectedByZone.get(selection.zone) ?? [];
    queued.push(selection.cards);
    selectedByZone.set(selection.zone, queued);
  }

  const selectedCards = new Set<CardInstanceId>();
  const validLookedCards = new Set<CardInstanceId>(lookedAtCards);
  const destinations = effect.destinations ?? [];
  const resolvedDestinationMoves: Array<{
    destination: ScryDestination;
    cards: CardInstanceId[];
  }> = [];

  for (const destination of destinations as ScryDestination[]) {
    const maxCards =
      typeof destination.max === "number" &&
      Number.isFinite(destination.max) &&
      destination.max >= 0
        ? destination.max
        : Number.POSITIVE_INFINITY;
    const queuedSelections = selectedByZone.get(destination.zone) ?? [];
    const requestedSelection = queuedSelections.length > 0 ? queuedSelections.shift()! : [];
    const requestedCards = requestedSelection
      .filter((cardId) => validLookedCards.has(cardId) && !selectedCards.has(cardId))
      .filter((cardId) => passesScryFilter(ctx, cardId, destination, deckPlayerId))
      .slice(0, maxCards);

    let cardsForDestination = [...requestedCards];
    for (const cardId of requestedCards) {
      selectedCards.add(cardId);
    }

    if (destination.remainder) {
      const remainderCards = lookedAtCards
        .filter((cardId) => !selectedCards.has(cardId))
        .filter((cardId) => passesScryFilter(ctx, cardId, destination, deckPlayerId));
      const remainingSlots = Number.isFinite(maxCards)
        ? Math.max(0, maxCards - cardsForDestination.length)
        : remainderCards.length;
      const addedFromRemainder = remainderCards.slice(0, remainingSlots);
      cardsForDestination = [...cardsForDestination, ...addedFromRemainder];
      for (const cardId of addedFromRemainder) {
        selectedCards.add(cardId);
      }
    }

    if (destination.reveal && cardsForDestination.length > 0) {
      // Persist reveal windows (stateID-scoped) so opponents see identity after
      // cards move zones; ephemeral reveals cleared at end of this resolver would
      // disappear before projection. Card meta backs views that key off `revealed`.
      ctx.framework.zones.reveal(cardsForDestination, "all", {
        stateID: currentStateID + 4,
      });
      for (const cardId of cardsForDestination) {
        ctx.cards.patchMeta(cardId, { revealed: true });
        // Keep the hand card public without logging its earlier public reveal twice.
        if (!effect.revealAll) {
          ctx.framework.log(
            createLorcanaLogProjection(
              "lorcana.effect.resolve.revealTopCard",
              {
                playerId: cardPlayed.playerId,
                targetPlayerId: deckPlayerId,
                revealedCardId: cardId,
              },
              { mode: "PUBLIC" },
              "rules",
            ),
          );
        }
      }
    }

    resolvedDestinationMoves.push({ destination, cards: cardsForDestination });
  }

  for (const move of resolvedDestinationMoves.filter(
    (entry) => entry.destination.zone !== "play",
  )) {
    moveDestinationCards(move.cards, move.destination, deckPlayerId, ctx);
  }

  const playedCards: CardInstanceId[] = [];
  for (const move of resolvedDestinationMoves.filter(
    (entry) => entry.destination.zone === "play",
  )) {
    moveDestinationCards(move.cards, move.destination, deckPlayerId, ctx, {
      enterPlayExerted: resolvedInput.enterPlayExerted,
    });
    playedCards.push(...move.cards);
  }

  // Always clear the initial scry reveal windows (private "look" windows)
  for (const revealId of initialRevealIds) {
    ctx.framework.zones.clearReveal(revealId);
  }

  return playedCards;
}
