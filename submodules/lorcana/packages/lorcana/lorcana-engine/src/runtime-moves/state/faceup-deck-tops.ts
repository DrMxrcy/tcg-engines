/**
 * "Plays with the top card of their deck faceup" (Merlin's Cottage, Roz - Always Watching).
 * The card stays in the deck, so nothing in the state marks it: who sees it follows from
 * the cards in play.
 */

import type { PlayerId } from "#core";
import type { LorcanaCardDefinition } from "@tcg/lorcana-types";
import { COCONUT_ZONE } from "./coconut-source";

type PrivateZones = {
  readonly zoneCards?: Readonly<Record<string, readonly string[] | undefined>>;
  readonly cardIndex: Readonly<Record<string, { readonly controllerID?: string } | undefined>>;
};

/** Whether this card, in play, keeps the top card of the target player's deck faceup. */
export function keepsDeckTopFaceup(
  definition: Pick<LorcanaCardDefinition, "abilities"> | undefined,
  controllerId: string | undefined,
  targetPlayerId: string,
): boolean {
  return (definition?.abilities ?? []).some((ability) => {
    const effect = ability.type === "static" ? (ability.effect as { type?: string }) : undefined;
    if (effect?.type !== "reveal-top-card") {
      return false;
    }
    const { target } = effect as { target?: unknown };
    return (
      target === "EACH_PLAYER" ||
      target === "ALL_PLAYERS" ||
      (target === "CONTROLLER" && controllerId === targetPlayerId) ||
      ((target === "OPPONENT" || target === "OPPONENTS") &&
        controllerId !== undefined &&
        controllerId !== targetPlayerId)
    );
  });
}

/** The top card of every deck that is played with its top card faceup. */
export function getFaceupDeckTops(
  zones: PrivateZones | undefined,
  playerIds: readonly PlayerId[],
  getDefinition: (cardId: string) => Pick<LorcanaCardDefinition, "abilities"> | undefined,
): string[] {
  const zoneCards = zones?.zoneCards;
  if (!zones || !zoneCards) {
    return [];
  }
  const sources = playerIds
    .flatMap((playerId) => [
      ...(zoneCards[`play:${playerId}`] ?? []),
      ...(zoneCards[`${COCONUT_ZONE}:${playerId}`] ?? []),
    ])
    .map((cardId) => ({
      controllerId: zones.cardIndex[cardId]?.controllerID,
      definition: getDefinition(cardId),
    }));
  return playerIds.flatMap((playerId) => {
    const top = zoneCards[`deck:${playerId}`]?.at(-1);
    return top !== undefined &&
      sources.some((source) => keepsDeckTopFaceup(source.definition, source.controllerId, playerId))
      ? [top]
      : [];
  });
}
