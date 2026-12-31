/**
 * Card Utilities
 *
 * Type guards and utility functions for working with Lorcana cards.
 */

import type {
  KeywordAbilityDefinition,
  LorcanaCardDefinition,
  ParameterizedKeywordType,
} from "@tcg/lorcana-types";
import {
  getFullName as cardGetFullName,
  isParameterizedKeywordAbility,
  isShiftKeywordAbility,
  isValueKeywordAbility,
} from "@tcg/lorcana-types";

// Re-export getFullName for convenience
export const getFullName = cardGetFullName;
export { isParameterizedKeywordAbility, isValueKeywordAbility };

/**
 * Check if a card is a character (Rule 6.1.2)
 * Characters have strength and willpower
 */
export function isCharacter(card: LorcanaCardDefinition): boolean {
  return card.cardType === "character";
}

/**
 * Check if a card is an action (Rule 6.3.1)
 */
export function isAction(card: LorcanaCardDefinition): boolean {
  return card.cardType === "action";
}

/**
 * Check if a card is a song (Rule 6.3.3)
 * Songs are actions with the "song" subtype
 */
export function isSong(card: LorcanaCardDefinition): boolean {
  return card.cardType === "action" && card.actionSubtype === "song";
}

/**
 * Check if a card is an item (Rule 6.4.1)
 */
export function isItem(card: LorcanaCardDefinition): boolean {
  return card.cardType === "item";
}

/**
 * Check if a card is a location (Rule 6.5.1)
 */
export function isLocation(card: LorcanaCardDefinition): boolean {
  return card.cardType === "location";
}

// ============================================================================
// Keyword Utilities (Updated for AbilityDefinition)
// ============================================================================

const PRINTED_KEYWORD_TITLES = new Set([
  "Alert",
  "Bodyguard",
  "Boost",
  "Challenger",
  "Evasive",
  "Reckless",
  "Resist",
  "Rush",
  "Shift",
  "Singer",
  "Sing Together",
  "Support",
  "Vanish",
  "Ward",
]);
const PRINTED_KEYWORD_TITLE_PREFIXES = [...PRINTED_KEYWORD_TITLES].sort(
  (a, b) => b.length - a.length,
);
const VALUE_BEARING_PRINTED_KEYWORDS = new Set([
  "Boost",
  "Challenger",
  "Resist",
  "Singer",
  "Sing Together",
]);

/**
 * Helper to get all keyword abilities from a card
 */
function getKeywordAbilities(card: LorcanaCardDefinition): KeywordAbilityDefinition[] {
  if (!card.abilities) {
    return [];
  }
  return card.abilities.filter((a): a is KeywordAbilityDefinition => a.type === "keyword");
}

function normalizePrintedKeywordTitle(title: string): string | undefined {
  return PRINTED_KEYWORD_TITLE_PREFIXES.find(
    (keyword) => title === keyword || title.startsWith(`${keyword} `),
  );
}

function getPrintedKeywordValue(title: string, keyword: string): number | undefined {
  if (!VALUE_BEARING_PRINTED_KEYWORDS.has(keyword)) {
    return undefined;
  }

  const value = title.slice(keyword.length).match(/\+?(\d+)/)?.[1];
  return value ? Number(value) : undefined;
}

function getPrintedKeywordTextTitles(card: LorcanaCardDefinition): string[] {
  if (typeof card.text === "string") {
    return [card.text];
  }

  if (!Array.isArray(card.text)) {
    return [];
  }

  return card.text.map((entry) => entry.title);
}

function hasPrintedKeywordText(card: LorcanaCardDefinition, keyword: string): boolean {
  return getPrintedKeywordTitles(card).includes(keyword);
}

export function getPrintedKeywordTitles(card: LorcanaCardDefinition): string[] {
  return getPrintedKeywordTextTitles(card).flatMap((title) => {
    const keyword = normalizePrintedKeywordTitle(title);
    return keyword ? [keyword] : [];
  });
}

export function getPrintedKeywordValues(card: LorcanaCardDefinition): Record<string, number> {
  const values: Record<string, number> = {};

  for (const title of getPrintedKeywordTextTitles(card)) {
    const keyword = normalizePrintedKeywordTitle(title);
    if (!keyword) {
      continue;
    }

    const value = getPrintedKeywordValue(title, keyword);
    if (value === undefined) {
      continue;
    }

    values[keyword] = (values[keyword] ?? 0) + value;
  }

  return values;
}

/**
 * Check if a card has a specific keyword
 */
export function hasKeyword(card: LorcanaCardDefinition, keyword: string): boolean {
  return (
    getKeywordAbilities(card).some((k) => k.keyword === keyword) ||
    hasPrintedKeywordText(card, keyword)
  );
}

/**
 * Get the value of a parameterized keyword (Challenger, Resist)
 * Returns null if the keyword is not present
 */
export function getKeywordValue(
  card: LorcanaCardDefinition,
  keyword: ParameterizedKeywordType,
): number | null {
  const kw = getKeywordAbilities(card).find(
    (k) => k.keyword === keyword && isParameterizedKeywordAbility(k),
  );
  if (!(kw && isParameterizedKeywordAbility(kw))) {
    return null;
  }
  return kw.value;
}

/**
 * Get the total stacked value of a parameterized keyword
 */
export function getTotalKeyword(
  card: LorcanaCardDefinition,
  keyword: ParameterizedKeywordType,
): number {
  return getKeywordAbilities(card)
    .filter((k) => k.keyword === keyword && isParameterizedKeywordAbility(k))
    .reduce((sum, k) => {
      if (isParameterizedKeywordAbility(k)) {
        return sum + k.value;
      }
      return sum;
    }, 0);
}

/**
 * Get all keywords on a card (as KeywordAbility objects)
 */
export function getAllKeywords(card: LorcanaCardDefinition): KeywordAbilityDefinition[] {
  return getKeywordAbilities(card);
}

/**
 * Check if a card has Shift keyword
 */
export function hasShift(card: LorcanaCardDefinition): boolean {
  return hasKeyword(card, "Shift");
}

/**
 * Get the Shift cost if present
 * Note: Returns number if ink cost, or null. Logic simplified for ink cost.
 * If cost is complex, this might need update, but for now assuming ink cost.
 */
export function getShiftCost(card: LorcanaCardDefinition): number | null {
  const shift = getKeywordAbilities(card).find(
    (k) => k.keyword === "Shift" && isShiftKeywordAbility(k),
  );
  if (!(shift && isShiftKeywordAbility(shift))) {
    return null;
  }

  // Assuming 'ink' cost for now as per previous types
  if ("ink" in shift.cost) {
    return shift.cost.ink ?? null;
  }
  return null;
}

/**
 * Get the Shift target name if present
 */
export function getShiftTargetName(card: LorcanaCardDefinition): string | null {
  const shift = getKeywordAbilities(card).find(
    (k) => k.keyword === "Shift" && isShiftKeywordAbility(k),
  );
  if (!(shift && isShiftKeywordAbility(shift))) {
    return null;
  }
  return shift.shiftTarget ?? null;
}

/**
 * Get the Singer value if present
 */
export function getSingerValue(card: LorcanaCardDefinition): number | null {
  const singer = getKeywordAbilities(card).find(
    (k) => k.keyword === "Singer" && isValueKeywordAbility(k),
  );
  if (!(singer && isValueKeywordAbility(singer))) {
    return null;
  }
  return singer.value;
}

/**
 * Get the Sing Together value if present
 */
export function getSingTogetherValue(card: LorcanaCardDefinition): number | null {
  const singTogether = getKeywordAbilities(card).find(
    (k) => k.keyword === "SingTogether" && isValueKeywordAbility(k),
  );
  if (!(singTogether && isValueKeywordAbility(singTogether))) {
    return null;
  }
  return singTogether.value;
}

/**
 * Check if a character has Bodyguard
 */
export function hasBodyguard(card: LorcanaCardDefinition): boolean {
  return hasKeyword(card, "Bodyguard");
}

/** Whether its player may choose to have this card enter play exerted, for any printed reason. */
export function offersExertedEntry(card: LorcanaCardDefinition | undefined): boolean {
  return card !== undefined && (hasBodyguard(card) || hasMayEnterPlayExertedOption(card));
}

/**
 * Check if a card offers the player the option to enter play exerted on play.
 *
 * This covers printed "This character may enter play exerted" text that is not
 * part of the Bodyguard keyword. Direct play-card moves still accept
 * `resolveOptional: true` for their existing entry-mode shortcut; effect
 * resolution uses the explicit `enterPlayExerted` field so optional free-play
 * acceptance stays separate from the entry-mode choice.
 */
export function hasMayEnterPlayExertedOption(card: LorcanaCardDefinition): boolean {
  if (!Array.isArray(card.abilities)) {
    return false;
  }
  return card.abilities.some((ability) => {
    if (ability.type !== "static") {
      return false;
    }
    const effect = ability.effect;
    if (!effect || effect.type !== "restriction") {
      return false;
    }
    return effect.restriction === "may-enter-play-exerted" && effect.target === "SELF";
  });
}

/**
 * Check if a character has Evasive
 */
export function hasEvasive(card: LorcanaCardDefinition): boolean {
  return hasKeyword(card, "Evasive");
}

/**
 * Check if a character has Reckless
 */
export function hasReckless(card: LorcanaCardDefinition): boolean {
  return hasKeyword(card, "Reckless");
}

/**
 * Check if a character has Rush
 */
export function hasRush(card: LorcanaCardDefinition): boolean {
  return hasKeyword(card, "Rush");
}

/**
 * Check if a character has Ward
 */
export function hasWard(card: LorcanaCardDefinition): boolean {
  return hasKeyword(card, "Ward");
}

/**
 * Check if a character has Vanish
 */
export function hasVanish(card: LorcanaCardDefinition): boolean {
  return hasKeyword(card, "Vanish");
}

/**
 * Check if a character has the Mimicry ability.
 * Mimicry allows a character to be treated as having any name for Shift targeting purposes.
 */
export function hasMimicry(card: LorcanaCardDefinition): boolean {
  if (!Array.isArray(card.abilities)) {
    return false;
  }

  return card.abilities.some(
    (ability) =>
      ability.type === "static" &&
      typeof ability.text === "string" &&
      /\bMIMICRY\b/i.test(ability.text) &&
      (/as if this character had any name/i.test(ability.text) ||
        /shift any character on top of this character/i.test(ability.text)),
  );
}

export function hasAdvancedMimicry(card: LorcanaCardDefinition): boolean {
  if (!Array.isArray(card.abilities)) {
    return false;
  }

  return card.abilities.some(
    (ability) =>
      ability.type === "static" &&
      typeof ability.text === "string" &&
      /\bADVANCED MIMICRY\b/i.test(ability.text) &&
      /shift any character on top of this character/i.test(ability.text),
  );
}

/**
 * Check if a card can be put into the inkwell (has inkwell symbol)
 */
export function canInk(card: LorcanaCardDefinition): boolean {
  return card.inkable;
}

/**
 * Check if a card can quest (is a character without Reckless)
 */
export function canQuest(card: LorcanaCardDefinition): boolean {
  return isCharacter(card) && !hasReckless(card);
}

/**
 * Get the lore value of a card (for questing)
 */
export function getLoreValue(card: LorcanaCardDefinition): number {
  return card.lore ?? 0;
}

/**
 * Get the strength of a character
 */
export function getStrength(card: LorcanaCardDefinition): number {
  return card.strength ?? 0;
}

/**
 * Get the willpower of a card (character or location)
 */
export function getWillpower(card: LorcanaCardDefinition): number {
  return card.willpower ?? 0;
}

/**
 * Get the move cost of a location
 */
export function getMoveCost(card: LorcanaCardDefinition): number | null {
  return isLocation(card) ? (card.moveCost ?? null) : null;
}

/**
 * True when one name is a name of every given card, ignoring version, case and accents.
 * A two-name card has the same name as a card with either of its names (CR 5.2.6.1).
 */
export function haveCommonName(cards: readonly (LorcanaCardDefinition | undefined)[]): boolean {
  const [first, ...others] = cards;
  if (!first?.name) {
    return false;
  }
  return getCardNameVariants(first).some((name) =>
    others.every((card) => Boolean(card?.name) && cardHasName(card!, name)),
  );
}

/** "The same name" on two cards: see {@link haveCommonName}. */
export function hasSameName(
  card1: LorcanaCardDefinition | undefined,
  card2: LorcanaCardDefinition | undefined,
): boolean {
  return haveCommonName([card1, card2]);
}

/**
 * One character with two names: Vaiana is Moana's name in much of Europe, printed on P2 #26
 * (moderator ruling of 2025-05-22, and one deck-building id in the Ravensburger card data).
 */
const SAME_CHARACTER: Readonly<Record<string, string>> = { vaiana: "moana" };

/** A name as it is compared: without case, accents and outer spaces, one name per character. */
export function normalizeCardName(name: string): string {
  const plain = name.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
  return Object.hasOwn(SAME_CHARACTER, plain) ? SAME_CHARACTER[plain]! : plain;
}

function getExplicitNameAliases(card: LorcanaCardDefinition): string[] {
  if (!card.abilities) {
    return [];
  }

  const aliases: string[] = [];
  for (const ability of card.abilities) {
    if (
      ability.type === "static" &&
      ability.effect.type === "property-modification" &&
      ability.effect.property === "name" &&
      ability.effect.operation === "add-alias" &&
      typeof ability.effect.value === "string"
    ) {
      const alias = ability.effect.value.trim();
      if (alias.length > 0) {
        aliases.push(alias);
      }
    }
  }

  return aliases;
}

/**
 * Get every name this card should count as for gameplay text and targeting.
 *
 * This includes:
 * - the printed name
 * - explicit name aliases from static abilities
 * - the two halves of ampersand names like "Flotsam & Jetsam"
 */
export function getCardNameVariants(card: LorcanaCardDefinition): string[] {
  const variants = new Set<string>();
  const printedName = card.name.trim();
  if (printedName.length > 0) {
    variants.add(printedName);
  }

  for (const alias of getExplicitNameAliases(card)) {
    variants.add(alias);
  }

  const ampersandNames = getAmpersandNames(card);
  if (ampersandNames) {
    for (const part of ampersandNames) {
      const variant = part.trim();
      if (variant.length > 0) {
        variants.add(variant);
      }
    }
  }

  return [...variants];
}

/**
 * How many of the given cards can be picked so that no two share a name
 * ("cards with different names"). Each entry lists one card's names (see
 * {@link getCardNameVariants}); two cards have different names when no name
 * of one matches a name of the other (CR 5.2.6.1).
 */
export function countCardsWithDifferentNames(cardNames: readonly (readonly string[])[]): number {
  // Cards with the same names are interchangeable: keep one of each.
  const nameSetsByKey = new Map<string, string[]>();
  for (const names of cardNames) {
    const normalized = [
      ...new Set(names.map(normalizeCardName).filter((name) => name.length > 0)),
    ].sort();
    if (normalized.length > 0) {
      nameSetsByKey.set(normalized.join("\u0000"), normalized);
    }
  }
  const nameSets = [...nameSetsByKey.values()];
  const sharesName = (a: readonly string[], b: readonly string[]) =>
    a.some((name) => b.includes(name));

  // Single-name cards with different names never clash; only cards with
  // several names (Flotsam & Jetsam) can, so search just the clashing ones.
  const clashing = nameSets.filter((set, index) =>
    nameSets.some((other, otherIndex) => otherIndex !== index && sharesName(set, other)),
  );
  let best = 0;
  const pick = (index: number, chosen: readonly (readonly string[])[]) => {
    if (chosen.length + (clashing.length - index) <= best) {
      return;
    }
    if (index === clashing.length) {
      best = chosen.length;
      return;
    }
    const candidate = clashing[index]!;
    if (chosen.every((other) => !sharesName(candidate, other))) {
      pick(index + 1, [...chosen, candidate]);
    }
    pick(index + 1, chosen);
  };
  pick(0, []);

  return nameSets.length - clashing.length + best;
}

/**
 * Check whether a card should be treated as having a specific name.
 */
export function cardHasName(card: LorcanaCardDefinition, name: string): boolean {
  const normalizedName = normalizeCardName(name);
  if (normalizedName.length === 0) {
    return false;
  }

  return getCardNameVariants(card).some((variant) => normalizeCardName(variant) === normalizedName);
}

/**
 * Match a `{ type: "name", equals | contains }` card filter (Rule 5.2.6, 5.2.6.1).
 * A name filter that names nothing matches nothing, so it never broadens a selection.
 */
export function cardMatchesNameFilter(
  card: LorcanaCardDefinition,
  filter: { equals?: unknown; contains?: unknown; name?: unknown },
): boolean {
  if (typeof filter.equals === "string") {
    return cardHasName(card, filter.equals);
  }
  if (typeof filter.name === "string") {
    return cardHasName(card, filter.name);
  }
  if (typeof filter.contains === "string") {
    const needle = normalizeCardName(filter.contains);
    return (
      needle.length > 0 &&
      getCardNameVariants(card).some((variant) => normalizeCardName(variant).includes(needle))
    );
  }
  return false;
}

/**
 * Check if a card has a two-part name with ampersand (Rule 5.2.6.1)
 * e.g., "Flotsam & Jetsam"
 */
export function hasAmpersandName(card: LorcanaCardDefinition): boolean {
  return card.name.includes(" & ");
}

/**
 * Get both name parts for cards with ampersand (Rule 5.2.6.1)
 * Returns null if card doesn't have ampersand name
 */
export function getAmpersandNames(card: LorcanaCardDefinition): [string, string] | null {
  if (!hasAmpersandName(card)) {
    return null;
  }
  const parts = card.name.split(" & ");
  if (parts.length !== 2) {
    return null;
  }
  return [parts[0], parts[1]];
}
