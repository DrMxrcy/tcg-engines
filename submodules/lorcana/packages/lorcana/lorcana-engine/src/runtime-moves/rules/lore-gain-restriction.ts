import type { PlayerId } from "#core";
import { hasTemporaryPlayerRestriction } from "../effects/temporary-effects";
import { getOrBuildMoveRegistry, type MoveRegistryCtx } from "./move-registry-cache";
import { hasOpponentStaticPlayRestriction } from "./static-ability-utils";

/**
 * True when `playerId` can't gain lore right now, from a temporary player
 * restriction or an opposing static ability (e.g. Peter Pan - Never Land
 * Prankster). Applies to every lore source: quests, locations at the Set step,
 * effects and challenge rewards.
 */
type LoreGainRestrictionCtx = MoveRegistryCtx & {
  G: { temporaryPlayerRestrictions?: Parameters<typeof hasTemporaryPlayerRestriction>[0] };
};

export function isPlayerBlockedFromGainingLore(
  ctx: LoreGainRestrictionCtx,
  playerId: PlayerId,
): boolean {
  if (
    hasTemporaryPlayerRestriction(
      ctx.G.temporaryPlayerRestrictions,
      playerId,
      ctx.framework.state.status.turn ?? 1,
      "cant-gain-lore",
    )
  ) {
    return true;
  }

  return hasOpponentStaticPlayRestriction({
    state: ctx.framework.state,
    playerId,
    restriction: "cant-gain-lore",
    registry: getOrBuildMoveRegistry(ctx),
  });
}
