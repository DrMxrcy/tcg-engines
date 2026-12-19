import type { CardInstanceId } from "#core";
import { countCardsWithDifferentNames } from "../card-utils";

export type OptionalResolutionPolicyMetadata = {
  abilityIndex?: number;
  abilityName?: string;
  actorHandCardIds: CardInstanceId[];
  actorHandSize: number;
  actorUninkableHandCount: number;
  allActorHandCardsUninkable: boolean;
  /**
   * Cards in the actor's own inkwell that the bot may know: every card for an
   * oracle bot, only face-up ones for a fair bot (no one may look at an
   * inkwell, CR 7.5.4).
   */
  actorInkwellCards?: readonly OptionalResolutionPolicyInkwellCard[];
  sourceCardId?: CardInstanceId;
  sourceDefinitionId?: string;
};

export type OptionalResolutionPolicyInkwellCard = {
  cardType?: string;
  classifications: readonly string[];
  name?: string;
  /** Every name the card has (getCardNameVariants); defaults to `name`. */
  names?: readonly string[];
};

export type OptionalResolutionPolicyEvaluation = {
  accept: boolean;
  id: string;
  reason: string;
};

type OptionalResolutionPolicy = {
  abilityIndex?: number;
  abilityName?: string;
  evaluate(metadata: OptionalResolutionPolicyMetadata): OptionalResolutionPolicyEvaluation;
  id: string;
  sourceDefinitionId: string;
};

/** Titan character cards with different names in the actor's inkwell. */
function countInkwellTitanNames(metadata: OptionalResolutionPolicyMetadata): number {
  const cardNames: (readonly string[])[] = [];
  for (const card of metadata.actorInkwellCards ?? []) {
    if (card.cardType === "character" && card.classifications.includes("Titan")) {
      cardNames.push(card.names ?? (card.name ? [card.name] : []));
    }
  }
  return countCardsWithDifferentNames(cardNames);
}

const OPTIONAL_RESOLUTION_POLICIES: readonly OptionalResolutionPolicy[] = [
  {
    id: "doc-bold-knight:drastic-measures",
    sourceDefinitionId: "qUy",
    abilityName: "DRASTIC MEASURES",
    evaluate(metadata) {
      if (metadata.actorHandSize <= 2) {
        return {
          accept: true,
          id: this.id,
          reason: "hand-size-at-most-two",
        };
      }

      if (metadata.allActorHandCardsUninkable) {
        return {
          accept: true,
          id: this.id,
          reason: "all-hand-cards-uninkable",
        };
      }

      return {
        accept: false,
        id: this.id,
        reason: "keep-larger-inkable-hand",
      };
    },
  },
  {
    // Revealing wins with 5+ differently named Titans; otherwise it only
    // exerts the bot's own inkwell, so the reveal is declined.
    id: "hades-dark-usurper:above-the-rules",
    sourceDefinitionId: "hDu",
    abilityName: "ABOVE THE RULES",
    evaluate(metadata) {
      return countInkwellTitanNames(metadata) >= 5
        ? { accept: true, id: this.id, reason: "five-titan-names-wins" }
        : { accept: false, id: this.id, reason: "fewer-than-five-titan-names" };
    },
  },
];

function policyMatches(
  policy: OptionalResolutionPolicy,
  metadata: OptionalResolutionPolicyMetadata,
): boolean {
  if (policy.sourceDefinitionId !== metadata.sourceDefinitionId) {
    return false;
  }

  if (
    typeof policy.abilityIndex === "number" &&
    (typeof metadata.abilityIndex !== "number" || policy.abilityIndex !== metadata.abilityIndex)
  ) {
    return false;
  }

  if (
    typeof policy.abilityName === "string" &&
    (typeof metadata.abilityName !== "string" || policy.abilityName !== metadata.abilityName)
  ) {
    return false;
  }

  return true;
}

export function evaluateOptionalResolutionPolicy(
  metadata: OptionalResolutionPolicyMetadata,
): OptionalResolutionPolicyEvaluation | undefined {
  const matchedPolicy = OPTIONAL_RESOLUTION_POLICIES.find((policy) =>
    policyMatches(policy, metadata),
  );
  return matchedPolicy?.evaluate(metadata);
}
