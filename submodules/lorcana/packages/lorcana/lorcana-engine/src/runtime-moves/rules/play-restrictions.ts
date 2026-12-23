import type { PlayerId } from "#core";
import type { LorcanaCardDefinition } from "@tcg/lorcana-types";
import type { StaticEffectRegistry } from "../../rules/static-effect-registry";
import type { LorcanaG } from "../../types";
import { hasTemporaryPlayerRestriction } from "../effects/temporary-effects";
import { hasOpponentStaticPlayRestriction } from "./static-ability-utils";

const RESTRICTION_BY_CARD_TYPE: Partial<Record<LorcanaCardDefinition["cardType"], string>> = {
  action: "cant-play-actions",
  item: "cant-play-items",
  character: "cant-play-characters",
};

/**
 * True when an effect stops `playerId` from playing a card like `definition` at all
 * ("opponents can't play actions"). It gates every way of playing the card, "play ... for
 * free" effects included. A card's own "You can't play this ... unless" is a separate
 * check (`findUnmetSelfPlayCondition`).
 */
export function isCardPlayRestricted(args: {
  definition: LorcanaCardDefinition | undefined;
  playerId: PlayerId;
  currentTurn: number;
  temporaryPlayerRestrictions: LorcanaG["temporaryPlayerRestrictions"];
  getStaticRegistry: () => {
    registry: StaticEffectRegistry;
    state: Parameters<typeof hasOpponentStaticPlayRestriction>[0]["state"];
  };
}): boolean {
  const { definition, playerId, currentTurn, temporaryPlayerRestrictions } = args;
  const isRestricted = (restriction: string): boolean =>
    hasTemporaryPlayerRestriction(temporaryPlayerRestrictions, playerId, currentTurn, restriction);
  if (isRestricted("cant-play")) {
    return true;
  }
  const typeRestriction = definition && RESTRICTION_BY_CARD_TYPE[definition.cardType];
  if (!typeRestriction) {
    return false;
  }
  if (isRestricted(typeRestriction)) {
    return true;
  }
  // The only printed static restriction on playing a card type is on actions.
  return (
    definition.cardType === "action" &&
    hasOpponentStaticPlayRestriction({
      ...args.getStaticRegistry(),
      playerId,
      restriction: typeRestriction,
      cardCost: definition.cost,
    })
  );
}
