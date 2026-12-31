/**
 * DAC (Deck-As-Code) Format Validation
 *
 * Validates a deck against named Lorcana formats and determines which formats
 * a deck is legal in. Formats are defined as configuration objects (data-driven),
 * enabling a single unified validation path for all formats.
 *
 * Design:
 * - Formats as data: LorcanaFormat objects drive all validation; no per-format functions.
 * - Dependency injection: callers supply a `lookup` function — lorcana-types stays
 *   free of runtime card-data dependencies.
 * - Reprint-aware: CardFormatData.sets lists EVERY set code where a card has a
 *   printing. A card passes set validation if any of its sets overlaps with the
 *   format's allowed sets — no manual reprint traversal.
 * - Canonical grouping: copy limits are enforced by canonicalId, so two printings
 *   of the same card in one deck count together.
 *
 * Usage:
 *   const formats = getDeckFormats(deckCards, myLookup);
 *   // => ["core-constructed", "infinity"]
 *
 * Building the lookup from @tcg/lorcana-cards:
 * @example
 * ```ts
 * import { canonicalCards, cardsAuxKv, printings, sets } from "@tcg/lorcana-cards";
 * import type { CardFormatData, LorcanaSetCode } from "@tcg/lorcana-types";
 *
 * function buildCardFormatLookup() {
 *   const setCodeById: Record<string, string> = {};
 *   for (const [id, set] of Object.entries(sets)) {
 *     setCodeById[id] = set.code;
 *   }
 *   return function lookup(shortId: string): CardFormatData | undefined {
 *     const card = canonicalCards[shortId];
 *     if (!card) return undefined;
 *     const printingIds = cardsAuxKv.printingIdsByCanonicalId[card.canonicalId] ?? [];
 *     const cardSets = [
 *       ...new Set(
 *         printingIds
 *           .map((id) => printings[id]?.set)
 *           .filter(Boolean)
 *           .map((setId) => setCodeById[setId!])
 *           .filter(Boolean),
 *       ),
 *     ] as LorcanaSetCode[];
 *     const rotationStates = [
 *       ...new Set(
 *         printingIds
 *           .map((id) => printings[id]?.setRotationState)
 *           .filter(Boolean),
 *       ),
 *     ];
 *     return {
 *       canonicalId: card.canonicalId,
 *       fullName: card.fullName ?? card.name,
 *       inkTypes: Array.isArray(card.inkType) ? card.inkType : [card.inkType],
 *       sets: cardSets,
 *       rotationStates,
 *     };
 *   };
 * }
 * ```
 */

import type { CardType, DeckConstructionRule } from "../cards/card-types";
import type { Classification } from "../cards/classifications";

// ---------------------------------------------------------------------------
// Set codes
// ---------------------------------------------------------------------------

/** All Lorcana set codes derived from sets.json. */
export type LorcanaSetCode =
  | "TFC" // set1 — The First Chapter
  | "ROF" // set2 — Rise of the Floodborn
  | "ITI" // set3 — Into the Inklands
  | "URR" // set4 — Ursula's Return
  | "SSK" // set5 — Shimmering Skies
  | "AZS" // set6 — Azurite Sea
  | "ARC" // set7 — Archazia's Island
  | "ROJ" // set8 — Reign of Jafar
  | "FAB" // set9 — Fabled
  | "WIW" // set10 — Whispers in the Well
  | "WSP" // set11 — Winterspell
  | "WUN" // set12 — Wilds Unknown
  | "013" // set13 — Attack of the Vine!
  | "014"; // set14 — Hyperia City

// ---------------------------------------------------------------------------
// Format identifiers
// ---------------------------------------------------------------------------

export type LorcanaFormatId =
  | "infinity"
  | "core-constructed"
  | "attack-of-the-vine"
  | "archazias-island"
  | "shimmering-skies"
  | "azurite-sea";

// ---------------------------------------------------------------------------
// Format configuration
// ---------------------------------------------------------------------------

/**
 * A named Lorcana format with its legality rules.
 *
 * All fields except `id`, `label`, and `allowedSets` are optional and fall back
 * to the standard rules (60-card minimum, 2-ink-type maximum, 4-copy limit).
 */
export interface LorcanaFormat {
  id: LorcanaFormatId;
  label: string;
  description?: string;
  /** Set codes whose printings are legal in this format. */
  allowedSets: LorcanaSetCode[];
  /**
   * Card shortIds banned in this format.
   * Checked by shortId, so a ban applies to a single canonical card;
   * use the shortId of the specific card (not a reprint) unless both are banned.
   */
  bannedCardIds?: string[];
  /** Minimum number of cards required in the deck (default: 60). */
  minDeckSize?: number;
  /** Maximum number of distinct ink types allowed (default: 2). */
  maxInkTypes?: number;
  /**
   * Card shortIds that bypass the set restriction for this format.
   * Useful for promotional cards allowed in a format outside their set window.
   */
  specialAllowedCardIds?: string[];
  /**
   * If set, a card also passes set validation when ANY of its printing rotation
   * states matches this value (e.g. `"CoreConstructed"`).
   * Used by formats that map to a Ravensburger rotation designation.
   * Historical/snapshot formats leave this undefined.
   */
  requiredRotationState?: string;
  /**
   * If set, at least one card in the deck must belong to one of the listed sets.
   * Used by formats like Early Access that are a superset of another format, so that
   * pure Core Constructed decks (with no WSP/WUN cards) are not considered valid.
   */
  requiresAnySet?: LorcanaSetCode[];
  /**
   * Set codes whose cards must be rejected even if they would otherwise pass via
   * {@link requiredRotationState}. Used to reject cards from sets that should
   * not be legal in the format even when Ravensburger pre-tags them as `"CoreConstructed"`.
   *
   * A card fails if every one of its printings is in `excludedSets`.
   */
  excludedSets?: LorcanaSetCode[];
}

// ---------------------------------------------------------------------------
// Banned card shortIds
// (sourced from generated package cards + cardsAuxKv; update if new printings appear)
// ---------------------------------------------------------------------------

/** Hiram Flaversham - Toymaker (set2-149) */
const HIRAM_FLAVERSHAM_TOYMAKER = "LsX";

/** Fortisphere (set4-200) */
const FORTISPHERE = "PSk";

/** My Adventure Book (set13-106) */
const MY_ADVENTURE_BOOK = "ph9";

// ---------------------------------------------------------------------------
// Format definitions
// ---------------------------------------------------------------------------

export const LORCANA_FORMATS: Record<LorcanaFormatId, LorcanaFormat> = {
  /**
   * All publicly released sets legal.
   */
  infinity: {
    id: "infinity",
    label: "Infinity",
    description: "All publicly released sets are legal. One card is banned.",
    allowedSets: [
      "TFC",
      "ROF",
      "ITI",
      "URR",
      "SSK",
      "AZS",
      "ARC",
      "ROJ",
      "FAB",
      "WIW",
      "WSP",
      "WUN",
      "013",
      "014",
    ],
    bannedCardIds: [HIRAM_FLAVERSHAM_TOYMAKER],
  },

  /**
   * Rotating constructed format: Fabled (set 9) onward, per Ravensburger's
   * rotation article (2026-08-04). My Adventure Book is the only Core ban,
   * per the official ban list in force since 2026-11-03.
   */
  "core-constructed": {
    id: "core-constructed",
    label: "Core Constructed",
    description: "Current rotating format. Sets FAB through 014 are legal.",
    allowedSets: ["FAB", "WIW", "WSP", "WUN", "013", "014"],
    bannedCardIds: [MY_ADVENTURE_BOOK],
    requiredRotationState: "CoreConstructed",
    excludedSets: ["SSK", "AZS", "ARC", "ROJ"],
  },

  /**
   * Historical early-access release snapshot retained for old queue data.
   */
  "attack-of-the-vine": {
    id: "attack-of-the-vine",
    label: "Attack of the Vine",
    description: "Historical Attack of the Vine early-access format.",
    allowedSets: ["FAB", "WIW", "WSP", "WUN", "013"],
    bannedCardIds: [HIRAM_FLAVERSHAM_TOYMAKER, FORTISPHERE],
  },

  /**
   * Historical snapshot formats used for deck tagging and older queue data.
   * These intentionally use set-only legality rather than Ravensburger's
   * current rotation state.
   */
  "shimmering-skies": {
    id: "shimmering-skies",
    label: "Shimmering Skies",
    description: "Historical format snapshot through Shimmering Skies.",
    allowedSets: ["TFC", "ROF", "ITI", "URR", "SSK"],
    bannedCardIds: [HIRAM_FLAVERSHAM_TOYMAKER],
  },

  "azurite-sea": {
    id: "azurite-sea",
    label: "Azurite Sea",
    description: "Historical format snapshot through Azurite Sea.",
    allowedSets: ["TFC", "ROF", "ITI", "URR", "SSK", "AZS"],
    bannedCardIds: [HIRAM_FLAVERSHAM_TOYMAKER],
  },

  "archazias-island": {
    id: "archazias-island",
    label: "Archazia's Island",
    description: "Historical format snapshot through Archazia's Island.",
    allowedSets: ["TFC", "ROF", "ITI", "URR", "SSK", "AZS", "ARC"],
    bannedCardIds: [HIRAM_FLAVERSHAM_TOYMAKER],
  },
};

// ---------------------------------------------------------------------------
// Input / output types
// ---------------------------------------------------------------------------

/**
 * A single card entry in a deck.
 *
 * `cardId` is the canonical shortId from @tcg/lorcana-cards (e.g. `"LsX"`).
 * Multiple printings of the same canonical card should share the same shortId;
 * if they do not, the canonical grouping via `CardFormatData.canonicalId` handles it.
 */
export interface DeckCard {
  cardId: string;
  quantity: number;
}

/**
 * Card data required for format validation.
 *
 * Callers supply this via a lookup function, keeping lorcana-types free of
 * runtime card-data dependencies. See the module-level JSDoc for a reference
 * implementation using @tcg/lorcana-cards.
 */
export interface CardFormatData {
  /**
   * Canonical identifier that groups all printings of the same card.
   * Used to enforce the per-card copy limit across reprints.
   * Example: `"ci_LsX"`.
   */
  canonicalId: string;
  /** Display name used in validation messages (e.g. `"Hiram Flaversham - Toymaker"`). */
  fullName: string;
  /**
   * All set codes where this canonical card has a printing.
   * A card passes set validation if ANY of these overlaps with the format's allowedSets.
   * This naturally handles reprints without explicit traversal.
   */
  sets: LorcanaSetCode[];
  /** Ink types for this card. One-ink cards supply a single-element array. */
  inkTypes: string[];
  /** Card type used by card-specific deck construction rules. */
  cardType?: CardType;
  /** Character classifications used by card-specific deck construction rules. */
  classifications?: Classification[];
  /** Static deck construction rules granted by this card. */
  deckConstructionRules?: DeckConstructionRule[];
  /**
   * Override the default 4-copy limit.
   * `"no-limit"` means unlimited copies (treated as Infinity internally).
   */
  cardCopyLimit?: number | "no-limit";
  /**
   * Ravensburger rotation states from all printings of this card.
   * Known values: `"CoreConstructed"`, `"InfinityConstructed"`, `"None"` (not in active rotation).
   * A card passes set validation if any rotation state matches the format's
   * {@link LorcanaFormat.requiredRotationState}.
   */
  rotationStates?: string[];
}

/** The kind of rule checked during format validation. */
export type FormatValidationKind =
  | "DECK_SIZE"
  | "INK_TYPES"
  | "CARD_QUANTITY"
  | "CARD_SET"
  | "BANNED_CARD"
  | "REQUIRES_ANY_SET";

export interface FormatValidationCardDetail {
  publicId: string;
  fullName: string;
  sets: LorcanaSetCode[];
  quantity?: number;
  /** Set when the deck needs this many copies of the card or none. */
  minimum?: number;
  maximum?: number | "unlimited";
}

export type FormatRuleDetails =
  | {
      type: "DECK_SIZE";
      count: number;
      minimum: number;
    }
  | {
      type: "INK_TYPES";
      inkTypes: string[];
      maximum: number;
    }
  | {
      type: "CARD_QUANTITY";
      cards: FormatValidationCardDetail[];
    }
  | {
      type: "CARD_SET";
      formatLabel: string;
      cards: FormatValidationCardDetail[];
    }
  | {
      type: "BANNED_CARD";
      formatLabel: string;
      cards: FormatValidationCardDetail[];
    }
  | {
      type: "REQUIRES_ANY_SET";
      requiredSets: LorcanaSetCode[];
    };

/** Result of a single validation rule. */
export interface FormatRuleResult {
  kind: FormatValidationKind;
  passed: boolean;
  message: string;
  details?: FormatRuleDetails;
}

/** All validation results for one format. */
export interface DeckFormatResult {
  formatId: LorcanaFormatId;
  valid: boolean;
  rules: FormatRuleResult[];
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Vaiana - Adventurer of Land and Sea (P2 #26, European name) is Moana - Adventurer of Land and
 * Sea: one deck-building id in the Ravensburger card data, so their copies count together.
 */
const VAIANA_CANONICAL_ID = "ci_HtH";
const MOANA_CANONICAL_ID = "ci_MeA";

/** Group deck cards by canonicalId, summing quantities for reprints. */
function groupByCanonical(
  cards: DeckCard[],
  lookup: (id: string) => CardFormatData | undefined,
): Map<string, { data: CardFormatData; totalQty: number; publicIds: string[] }> {
  const groups = new Map<string, { data: CardFormatData; totalQty: number; publicIds: string[] }>();
  for (const card of cards) {
    const data = lookup(card.cardId);
    if (!data) continue;
    const canonicalId =
      data.canonicalId === VAIANA_CANONICAL_ID ? MOANA_CANONICAL_ID : data.canonicalId;
    const existing = groups.get(canonicalId);
    if (existing) {
      existing.totalQty += card.quantity;
      existing.publicIds.push(card.cardId);
    } else {
      groups.set(canonicalId, { data, totalQty: card.quantity, publicIds: [card.cardId] });
    }
  }
  return groups;
}

/** A deck line needs a positive whole number of copies. */
function hasValidQuantity(card: DeckCard): boolean {
  return Number.isSafeInteger(card.quantity) && card.quantity > 0;
}

/** Full names are compared without case, accents, apostrophe style or outer spaces. */
function normalizeFullName(fullName: string): string {
  return fullName
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[\u2018\u2019]/g, "'")
    .trim()
    .toLowerCase()
    .replace(/^vaiana - /, "moana - ");
}

/**
 * Whether a deck that plays the card needs exactly this many copies: "You may only have 2 copies
 * of The Glass Slipper in your deck" means 2 or none (RAV_Kyle, August 2026: Core, Infinity,
 * Limited and Coconut).
 */
function hasExactCopyCount(data: CardFormatData): data is CardFormatData & {
  cardCopyLimit: number;
} {
  return typeof data.cardCopyLimit === "number" && data.cardCopyLimit < 4;
}

/**
 * The CARD_QUANTITY result: lines with an invalid quantity, then cards over their copy limit,
 * then cards below the exact number of copies they need.
 */
function buildQuantityRule(
  cards: DeckCard[],
  lookup: (id: string) => CardFormatData | undefined,
  groups: Iterable<{ data: CardFormatData; totalQty: number; publicIds: string[] }>,
  maxCopies: (data: CardFormatData) => number,
): FormatRuleResult {
  const tooFewCopies: string[] = [];
  const invalidQuantities: string[] = [];
  const tooManyCopies: string[] = [];
  const details: FormatValidationCardDetail[] = [];
  for (const card of cards) {
    if (hasValidQuantity(card)) continue;
    const data = lookup(card.cardId);
    const fullName = data?.fullName ?? card.cardId;
    invalidQuantities.push(`${fullName}: ${card.quantity}`);
    details.push({
      publicId: card.cardId,
      fullName,
      sets: data?.sets ?? [],
      quantity: card.quantity,
    });
  }
  for (const { data, totalQty, publicIds } of groups) {
    const max = maxCopies(data);
    if (totalQty > max) {
      const renderedMax = max === Infinity ? "unlimited" : max;
      tooManyCopies.push(`${data.fullName}: ${totalQty} copies (maximum ${renderedMax})`);
      details.push({
        publicId: publicIds[0] ?? data.canonicalId,
        fullName: data.fullName,
        sets: data.sets,
        quantity: totalQty,
        maximum: renderedMax,
      });
    } else if (hasExactCopyCount(data) && totalQty > 0 && totalQty < data.cardCopyLimit) {
      const minimum = data.cardCopyLimit;
      tooFewCopies.push(`${data.fullName}: ${totalQty} (exactly ${minimum})`);
      details.push({
        publicId: publicIds[0] ?? data.canonicalId,
        fullName: data.fullName,
        sets: data.sets,
        quantity: totalQty,
        minimum,
        maximum: max,
      });
    }
  }
  const problems = [
    ...(invalidQuantities.length > 0
      ? [`Quantities must be positive whole numbers: ${invalidQuantities.join("; ")}.`]
      : []),
    ...(tooManyCopies.length > 0 ? [`Too many copies: ${tooManyCopies.join("; ")}.`] : []),
    ...(tooFewCopies.length > 0 ? [`Too few copies: ${tooFewCopies.join("; ")}.`] : []),
  ];
  return {
    kind: "CARD_QUANTITY",
    passed: problems.length === 0,
    message:
      problems.length === 0
        ? "All card quantities are within the allowed limits."
        : problems.join(" "),
    details: { type: "CARD_QUANTITY", cards: details },
  };
}

function resolveMaxCopies(limit: number | "no-limit" | undefined): number {
  if (limit === "no-limit") return Infinity;
  return typeof limit === "number" ? limit : 4;
}

function cardMatchesDeckConstructionFilter(
  data: CardFormatData,
  filter: DeckConstructionRule["filter"],
): boolean {
  if (filter.cardType != null && data.cardType !== filter.cardType) {
    return false;
  }
  if (filter.classification != null && !data.classifications?.includes(filter.classification)) {
    return false;
  }
  return true;
}

function shouldIgnoreInkTypes(
  data: CardFormatData,
  activeRules: Array<{ sourceCanonicalId: string; rule: DeckConstructionRule }>,
): boolean {
  return activeRules.some(({ sourceCanonicalId, rule }) => {
    switch (rule.type) {
      case "ignore-ink-types":
        return (
          (!rule.excludeSourceCard || data.canonicalId !== sourceCanonicalId) &&
          cardMatchesDeckConstructionFilter(data, rule.filter)
        );
    }
  });
}

export function getEffectiveDeckInkTypes(
  cards: DeckCard[],
  lookup: (id: string) => CardFormatData | undefined,
): string[] {
  const cardData = cards
    .map((card) => lookup(card.cardId))
    .filter((data): data is CardFormatData => data != null);
  const activeRules = cardData.flatMap((data) =>
    (data.deckConstructionRules ?? []).map((rule) => ({
      sourceCanonicalId: data.canonicalId,
      rule,
    })),
  );
  const inkTypes = new Set<string>();

  for (const data of cardData) {
    if (shouldIgnoreInkTypes(data, activeRules)) {
      continue;
    }
    for (const ink of data.inkTypes) {
      inkTypes.add(ink);
    }
  }

  return [...inkTypes];
}

// ---------------------------------------------------------------------------
// Core validation
// ---------------------------------------------------------------------------

/**
 * Validate a deck against a single format.
 *
 * Each rule produces a `FormatRuleResult`. The `DeckFormatResult.valid` flag is
 * `true` only when every rule passes.
 */
export function validateDeckForFormat(
  cards: DeckCard[],
  lookup: (id: string) => CardFormatData | undefined,
  format: LorcanaFormat,
): DeckFormatResult {
  const rules = buildFormatRules(cards, lookup, format);
  return {
    formatId: format.id,
    valid: rules.every((r) => r.passed),
    rules,
  };
}

function buildFormatRules(
  cards: DeckCard[],
  lookup: (id: string) => CardFormatData | undefined,
  format: Omit<LorcanaFormat, "id">,
): FormatRuleResult[] {
  const rules: FormatRuleResult[] = [];
  const minSize = format.minDeckSize ?? 60;
  const maxInkTypes = format.maxInkTypes ?? 2;

  // DECK_SIZE
  const totalCards = cards.reduce((sum, c) => sum + c.quantity, 0);
  rules.push({
    kind: "DECK_SIZE",
    passed: totalCards >= minSize,
    message:
      totalCards >= minSize
        ? `Deck has ${totalCards} cards (minimum ${minSize}).`
        : `Deck has ${totalCards} cards but requires at least ${minSize}.`,
    details: {
      type: "DECK_SIZE",
      count: totalCards,
      minimum: minSize,
    },
  });

  // INK_TYPES
  const inkTypes = getEffectiveDeckInkTypes(cards, lookup);
  const inkCount = inkTypes.length;
  rules.push({
    kind: "INK_TYPES",
    passed: inkCount <= maxInkTypes,
    message:
      inkCount <= maxInkTypes
        ? `Deck uses ${inkCount} ink type(s) (maximum ${maxInkTypes}).`
        : `Deck uses ${inkCount} ink types (${inkTypes.join(", ")}), but at most ${maxInkTypes} are allowed.`,
    details: {
      type: "INK_TYPES",
      inkTypes,
      maximum: maxInkTypes,
    },
  });

  // CARD_QUANTITY — enforced per canonical card across all printings
  rules.push(
    buildQuantityRule(cards, lookup, groupByCanonical(cards, lookup).values(), (data) =>
      resolveMaxCopies(data.cardCopyLimit),
    ),
  );

  // CARD_SET — a card passes if any printing is in an allowed set,
  // OR if any printing's rotation state matches the format's required state.
  // A card the lookup does not know is never legal.
  // Cards whose printings live entirely in `excludedSets` are rejected even
  // when rotation state would otherwise admit them.
  const unknownCards: string[] = [];
  const setFailures: string[] = [];
  const setFailureDetails: FormatValidationCardDetail[] = [];
  for (const card of cards) {
    if (format.specialAllowedCardIds?.includes(card.cardId)) continue;
    const data = lookup(card.cardId);
    if (!data) {
      unknownCards.push(card.cardId);
      setFailureDetails.push({
        publicId: card.cardId,
        fullName: card.cardId,
        sets: [],
        quantity: card.quantity,
      });
      continue;
    }
    const inAllowedSet = data.sets.some((s) => format.allowedSets.includes(s));
    const matchesRotation =
      format.requiredRotationState != null &&
      (data.rotationStates?.includes(format.requiredRotationState) ?? false);
    const allInExcluded =
      (format.excludedSets?.length ?? 0) > 0 &&
      data.sets.length > 0 &&
      data.sets.every((s) => format.excludedSets!.includes(s));
    const passes = !allInExcluded && (inAllowedSet || matchesRotation);
    if (!passes) {
      setFailures.push(`${data.fullName} (sets: ${data.sets.join(", ") || "unknown"})`);
      setFailureDetails.push({
        publicId: card.cardId,
        fullName: data.fullName,
        sets: data.sets,
        quantity: card.quantity,
      });
    }
  }
  const setProblems = [
    ...(unknownCards.length > 0 ? [`Unknown cards: ${unknownCards.join(", ")}.`] : []),
    ...(setFailures.length > 0
      ? [`Cards not legal in ${format.label}: ${setFailures.join("; ")}.`]
      : []),
  ];
  rules.push({
    kind: "CARD_SET",
    passed: setProblems.length === 0,
    message:
      setProblems.length === 0 ? "All cards are legal for this format." : setProblems.join(" "),
    details: {
      type: "CARD_SET",
      formatLabel: format.label,
      cards: setFailureDetails,
    },
  });

  // BANNED_CARD
  if (format.bannedCardIds && format.bannedCardIds.length > 0) {
    const bannedFailures: string[] = [];
    const bannedFailureDetails: FormatValidationCardDetail[] = [];
    for (const card of cards) {
      if (format.bannedCardIds.includes(card.cardId)) {
        const data = lookup(card.cardId);
        bannedFailures.push(data ? data.fullName : card.cardId);
        bannedFailureDetails.push({
          publicId: card.cardId,
          fullName: data ? data.fullName : card.cardId,
          sets: data?.sets ?? [],
          quantity: card.quantity,
        });
      }
    }
    rules.push({
      kind: "BANNED_CARD",
      passed: bannedFailures.length === 0,
      message:
        bannedFailures.length === 0
          ? "No banned cards in deck."
          : `Banned in ${format.label}: ${bannedFailures.join(", ")}.`,
      details: {
        type: "BANNED_CARD",
        formatLabel: format.label,
        cards: bannedFailureDetails,
      },
    });
  }

  // REQUIRES_ANY_SET — at least one card must belong to one of the specified sets.
  // Ensures that formats like Early Access (which are supersets of CC) reject pure CC decks.
  if (format.requiresAnySet && format.requiresAnySet.length > 0) {
    const hasRequiredSet = cards.some((card) => {
      const data = lookup(card.cardId);
      return data?.sets.some((s) => format.requiresAnySet!.includes(s)) ?? false;
    });
    rules.push({
      kind: "REQUIRES_ANY_SET",
      passed: hasRequiredSet,
      message: hasRequiredSet
        ? `Deck contains at least one card from the required sets (${format.requiresAnySet.join(", ")}).`
        : `${format.label} requires at least one card from: ${format.requiresAnySet.join(", ")}.`,
      details: {
        type: "REQUIRES_ANY_SET",
        requiredSets: format.requiresAnySet,
      },
    });
  }

  return rules;
}

// ---------------------------------------------------------------------------
// Multi-format validation
// ---------------------------------------------------------------------------

/**
 * Validate a deck against all (or a specified subset of) formats.
 *
 * @param cards - The deck to validate.
 * @param lookup - Provides `CardFormatData` for a given card shortId.
 * @param formats - Formats to check. Defaults to all entries in `LORCANA_FORMATS`.
 * @returns One `DeckFormatResult` per format, in the order formats were supplied.
 */
export function validateDeck(
  cards: DeckCard[],
  lookup: (id: string) => CardFormatData | undefined,
  formats: LorcanaFormat[] = Object.values(LORCANA_FORMATS),
): DeckFormatResult[] {
  return formats.map((format) => validateDeckForFormat(cards, lookup, format));
}

/**
 * Return the format IDs for which the deck is fully legal.
 *
 * This is the primary "format detection" entry point: given a deck and a card
 * lookup, it tells you which named formats the deck belongs to.
 *
 * @example
 * ```ts
 * const formats = getDeckFormats(deckCards, lookup);
 * // => ["core-constructed", "infinity"]
 * ```
 */
export function getDeckFormats(
  cards: DeckCard[],
  lookup: (id: string) => CardFormatData | undefined,
  formats?: LorcanaFormat[],
): LorcanaFormatId[] {
  return validateDeck(cards, lookup, formats)
    .filter((result) => result.valid)
    .map((result) => result.formatId);
}

// ---------------------------------------------------------------------------
// Format Coconut (multiplayer, one Coconut per player)
// ---------------------------------------------------------------------------

/** Bend to My Will (set6-093) — the only Coconut ban. */
const BEND_TO_MY_WILL = "7l9";

/** Format id of Coconut decks. Kept apart from {@link LorcanaFormatId}: a Coconut deck needs its Coconut. */
export type CoconutFormatId = "coconut";

/**
 * Format Coconut legality: every set legal, no rotation, at least 60 cards,
 * up to 3 inks counting the Coconut's, singleton except the cards the Coconut
 * allows at 4 copies. Hiram Flaversham is legal; Bend to My Will is banned.
 */
export const COCONUT_FORMAT: Omit<LorcanaFormat, "id"> & {
  id: CoconutFormatId;
  /** Copies of a card the Coconut does not name. */
  defaultCopyLimit: number;
  /** Copies of each card the Coconut names (its linked card and any extra it grants). */
  coconutCardCopyLimit: number;
} = {
  id: "coconut",
  label: "Coconut",
  description:
    "Multiplayer format. All sets legal; 60+ cards, up to 3 inks including the Coconut's, singleton except the Coconut's 4-copy cards.",
  allowedSets: [...LORCANA_FORMATS.infinity.allowedSets],
  bannedCardIds: [BEND_TO_MY_WILL],
  minDeckSize: 60,
  maxInkTypes: 3,
  defaultCopyLimit: 1,
  coconutCardCopyLimit: 4,
};

/**
 * The Coconut a deck is built around. A Coconut is not a card and is not part
 * of the deck; it only shapes deck building.
 */
export interface CoconutDeckInput {
  /** The Coconut's ink types; both inks of a dual-ink Coconut count toward the cap. */
  inkTypes: string[];
  /**
   * Full names of the cards this Coconut allows at up to 4 copies: its linked
   * card (e.g. `"Stitch - Rock Star"`, `"The Black Cauldron"`) plus any extra
   * card its text grants (Nick Wilde - Wily Fox: `"Pawpsicle"`).
   * Matched against {@link CardFormatData.fullName}.
   */
  fourCopyCardNames: string[];
}

export interface CoconutDeckFormatResult extends Omit<DeckFormatResult, "formatId"> {
  formatId: CoconutFormatId;
}

/**
 * Copy limit for one card in a Coconut deck. A card's own text wins over the
 * singleton rule: a permission above 4 (Dalmatian Puppy, Microbots) lifts it, and an exact
 * number (The Glass Slipper, 2) replaces it.
 */
function resolveCoconutMaxCopies(data: CardFormatData, coconutNamed: boolean): number {
  const base = coconutNamed ? COCONUT_FORMAT.coconutCardCopyLimit : COCONUT_FORMAT.defaultCopyLimit;
  if (data.cardCopyLimit == null) return base;
  if (hasExactCopyCount(data)) return data.cardCopyLimit;
  const cardLimit = resolveMaxCopies(data.cardCopyLimit);
  return cardLimit > 4 ? cardLimit : base;
}

/**
 * Validate a deck for Format Coconut against the player's Coconut.
 *
 * Copy limits count cards by full name (CR 1.10.1.1), so every printing of a
 * card counts together. Cards from outside the deck (e.g. the Bow a Coconut
 * brings in) are not part of `cards` and are not counted.
 */
export function validateCoconutDeck(
  cards: DeckCard[],
  lookup: (id: string) => CardFormatData | undefined,
  coconut: CoconutDeckInput,
): CoconutDeckFormatResult {
  const rules = buildFormatRules(cards, lookup, COCONUT_FORMAT);
  const maxInkTypes = COCONUT_FORMAT.maxInkTypes ?? 3;

  // INK_TYPES — the deck's inks plus the Coconut's.
  const inkTypes = [...new Set([...coconut.inkTypes, ...getEffectiveDeckInkTypes(cards, lookup)])];
  const inkCount = inkTypes.length;
  const inkRule: FormatRuleResult = {
    kind: "INK_TYPES",
    passed: inkCount <= maxInkTypes,
    message:
      inkCount <= maxInkTypes
        ? `Deck and Coconut use ${inkCount} ink type(s) (maximum ${maxInkTypes}).`
        : `Deck and Coconut use ${inkCount} ink types (${inkTypes.join(", ")}), but at most ${maxInkTypes} are allowed.`,
    details: { type: "INK_TYPES", inkTypes, maximum: maxInkTypes },
  };

  // CARD_QUANTITY — singleton by full name, 4 of each card the Coconut names.
  const named = new Set(coconut.fourCopyCardNames.map(normalizeFullName));
  const byName = new Map<string, { data: CardFormatData; totalQty: number; publicIds: string[] }>();
  for (const card of cards) {
    const data = lookup(card.cardId);
    if (!data) continue;
    const name = normalizeFullName(data.fullName);
    const existing = byName.get(name);
    if (existing) {
      existing.totalQty += card.quantity;
      existing.publicIds.push(card.cardId);
    } else {
      byName.set(name, { data, totalQty: card.quantity, publicIds: [card.cardId] });
    }
  }
  const quantityRule = buildQuantityRule(cards, lookup, byName.values(), (data) =>
    resolveCoconutMaxCopies(data, named.has(normalizeFullName(data.fullName))),
  );

  const coconutRules = rules.map((rule) =>
    rule.kind === "INK_TYPES" ? inkRule : rule.kind === "CARD_QUANTITY" ? quantityRule : rule,
  );
  return {
    formatId: COCONUT_FORMAT.id,
    valid: coconutRules.every((r) => r.passed),
    rules: coconutRules,
  };
}
