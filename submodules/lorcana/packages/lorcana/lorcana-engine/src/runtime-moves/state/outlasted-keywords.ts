import type { CardInstanceId, PlayerId } from "#core";
import type { LorcanaCardDefinition } from "@tcg/lorcana-types";
import type { LorcanaCardMeta } from "../../types";
import { getPrintedKeywordTitles } from "../../card-utils";
import { getEffectsForCard } from "../../rules/static-effect-registry";
import type { MaterializedStaticEffect } from "../../rules/static-effect-registry";
import type { PlayCardExecutionContext } from "../resolution/action-effects/types";
import {
  hasTemporaryLostKeyword,
  removeTimedKeywordGrants,
  hasTimedKeywordGrant,
} from "../effects/temporary-effects";
import { getOrBuildMoveRegistry } from "../rules/move-registry-cache";

type OutlastedKeywordsCtx = Pick<
  PlayCardExecutionContext,
  "G" | "playerId" | "framework" | "cards"
>;

/**
 * CR 8.1.2: a keyword without a number does not stack. The one with the longer duration
 * applies and the other ceases to exist. A printed keyword or a static ability has no end, so
 * it outlasts the same keyword from an effect with a duration, whichever came first, and the
 * timed one does not come back when the static ability stops.
 *
 * Runs after every move, so it covers a static ability that starts to apply later on.
 */
export function endOutlastedKeywords(ctx: OutlastedKeywordsCtx): void {
  const currentTurn = ctx.framework.state.status.turn ?? 1;
  for (const playerId of ctx.framework.state.playerIds ?? []) {
    const cardIds = ctx.framework.zones.getCards({
      zone: "play",
      playerId: playerId as PlayerId,
    }) as CardInstanceId[];
    for (const cardId of cardIds) {
      const meta = ctx.cards.require(cardId).meta as LorcanaCardMeta | undefined;
      if (!meta?.temporaryKeywords) continue;

      const outlasted = Object.keys(meta.temporaryKeywords).filter(
        (keyword) =>
          hasTimedKeywordGrant(meta, currentTurn, keyword) &&
          !hasTemporaryLostKeyword(meta, currentTurn, keyword) &&
          hasEndlessKeyword(ctx, cardId, keyword),
      );
      if (outlasted.length > 0) {
        ctx.cards.patchMeta(cardId, removeTimedKeywordGrants(meta, currentTurn, outlasted));
      }
    }
  }
}

function hasEndlessKeyword(
  ctx: OutlastedKeywordsCtx,
  cardId: CardInstanceId,
  keyword: string,
): boolean {
  const registry = getOrBuildMoveRegistry(ctx);
  if (
    getEffectsForCard(registry, cardId, "lose-keyword").some(
      (entry) => entry.payload.keyword === keyword,
    )
  ) {
    return false;
  }

  const definition = ctx.cards.getDefinition(cardId) as LorcanaCardDefinition | undefined;
  if (!definition) return false;
  return (
    (definition.abilities ?? []).some(
      (ability) => ability.type === "keyword" && ability.keyword === keyword,
    ) ||
    getPrintedKeywordTitles(definition).includes(keyword) ||
    getEffectsForCard(registry, cardId, "gain-keyword").some(
      (entry) => entry.payload.keyword === keyword && !isLimitedToTurns(ctx, entry),
    )
  );
}

/** "During your turn, ..." ends with that turn, so it does not outlast a timed effect. */
function isLimitedToTurns(ctx: OutlastedKeywordsCtx, entry: MaterializedStaticEffect): boolean {
  const source = ctx.cards.getDefinition(entry.sourceId) as LorcanaCardDefinition | undefined;
  return (source?.abilities ?? []).some(
    (ability) =>
      ability.type === "static" &&
      ability.name === entry.abilityName &&
      dependsOnTurn(ability.condition),
  );
}

function dependsOnTurn(condition: unknown): boolean {
  if (!condition || typeof condition !== "object") return false;
  const { type, conditions } = condition as { type?: string; conditions?: unknown[] };
  return (
    type === "during-turn" ||
    type === "turn" ||
    type === "your-turn" ||
    (conditions ?? []).some(dependsOnTurn)
  );
}
