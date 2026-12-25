import type { LorcanaCardDefinition } from "@tcg/lorcana-types";

/** Whether the card says of itself that it can quest the turn it's played. */
export function definitionHasSelfStaticCanQuestTurnPlayed(
  definition: LorcanaCardDefinition | undefined,
): boolean {
  if (!definition) {
    return false;
  }
  for (const ability of definition.abilities ?? []) {
    if (ability.type !== "static") {
      continue;
    }
    const effect = ability.effect as {
      type?: string;
      restriction?: string;
      target?: string;
    };
    if (
      effect?.type === "restriction" &&
      effect.restriction === "can-quest-turn-played" &&
      (effect.target === undefined || effect.target === "SELF")
    ) {
      return true;
    }
  }
  return false;
}
