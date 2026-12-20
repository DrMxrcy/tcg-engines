import type { CardFilter, HasClassificationFilter, HasKeywordFilter } from "@tcg/lorcana-types";

interface KeywordAbilityLike {
  type?: string;
  keyword?: string;
  condition?: unknown;
}

interface CardDefinitionLike {
  abilities?: Array<KeywordAbilityLike>;
  classifications?: string[];
}

function isHasKeywordFilter(f: CardFilter): f is HasKeywordFilter {
  return f.type === "has-keyword";
}

function isHasClassificationFilter(f: CardFilter): f is HasClassificationFilter {
  return f.type === "has-classification";
}

/**
 * `isKeywordActive` lets a caller with game state reject a keyword the card
 * only has under an unmet condition (e.g. Anna - Soothing Sister: "If a card
 * left a player's discard this turn, this card gains Shift 0"). Without it,
 * every printed keyword ability counts.
 */
export function matchesCardFilterArray(
  filters: CardFilter[],
  definition: CardDefinitionLike,
  isKeywordActive?: (ability: KeywordAbilityLike) => boolean,
): boolean {
  for (const f of filters) {
    if (isHasKeywordFilter(f)) {
      const hasKeyword = (definition.abilities ?? []).some(
        (a) =>
          a.type === "keyword" &&
          a.keyword === f.keyword &&
          (isKeywordActive === undefined || isKeywordActive(a)),
      );
      if (!hasKeyword) return false;
    }
    if (isHasClassificationFilter(f)) {
      if (!(definition.classifications ?? []).includes(f.classification)) return false;
    }
  }
  return true;
}
