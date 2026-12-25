import { describe, expect, it } from "bun:test";
import { lorcanaRuntimeConfig } from "../../runtime-game/definition";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "../../testing";
import { lorcanaRuntimeZones } from "../../zones";
import type { MatchState } from "./types";
import { compactCoreNetworkView, normalizeNetworkView } from "./network-state";
import { buildZoneRegistry } from "./zone-registry";

const setup = () => {
  const engine = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 3 }, { deck: 3 });
  const { staticResources } = engine.asServer();
  const state = engine.asServer().getState() as unknown as MatchState;
  const roleCtx = { role: "player", playerID: PLAYER_ONE } as const;
  const view = structuredClone(lorcanaRuntimeConfig.playerView(state, roleCtx, staticResources));
  let baselines = 0;
  const config = {
    ...lorcanaRuntimeConfig,
    setup: (args: Parameters<typeof lorcanaRuntimeConfig.setup>[0]) => {
      baselines += 1;
      return lorcanaRuntimeConfig.setup(args);
    },
  };
  const roundTrip = (matchID: string = state.ctx.matchID) =>
    normalizeNetworkView(
      compactCoreNetworkView(view, buildZoneRegistry(lorcanaRuntimeZones, state.ctx.playerIds)),
      { stateID: state.ctx._stateID, matchID, protocolVersion: 1 },
      config,
      staticResources,
      roleCtx,
      {
        gameID: state.ctx.gameID,
        rulesetHash: state.ctx.rulesetHash,
        playerIds: [...state.ctx.playerIds],
      },
    );
  return { view, roundTrip, countBaselines: () => baselines };
};

describe("a compact view that is read back", () => {
  // Plan 363
  it("keeps the active reveals", () => {
    const { view, roundTrip } = setup();
    const reveals = view.ctx.zones.reveals;
    expect(roundTrip().ctx.zones.reveals.active).toEqual([]);
    reveals.active.push({
      revealID: "reveal-1",
      zoneID: `hand:${PLAYER_ONE}`,
      cardIDs: [],
      visibleTo: "all",
    } as never);
    // Without a sequence number, like the view: 0 would give a used reveal id again.
    expect(roundTrip().ctx.zones.reveals).toEqual({ active: reveals.active });
    // A later view without reveals does not show the earlier ones.
    reveals.active.length = 0;
    expect(roundTrip().ctx.zones.reveals.active).toEqual([]);
  });

  // Plan 364
  it("keeps the defaults of the last match only", () => {
    const { roundTrip, countBaselines } = setup();
    roundTrip("match-a");
    roundTrip("match-a");
    expect(countBaselines()).toBe(1);
    roundTrip("match-b");
    roundTrip("match-a");
    expect(countBaselines()).toBe(3);
  });
});
