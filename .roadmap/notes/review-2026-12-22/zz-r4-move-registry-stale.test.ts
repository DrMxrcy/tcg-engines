// REPRO (reviewer r4), unit level: getOrBuildMoveRegistry serves a registry built
// before a lore change, because lore does not bump G.staticEffectsVersion and the
// module-level cache is keyed by (staticEffectsVersion, matchID) only.
//
// Place in: submodules/lorcana/packages/lorcana/lorcana-engine/src/rules/
// Run (from submodules/lorcana):
//   bun test --cwd packages/lorcana/lorcana-engine src/rules/zz-r4-move-registry-stale.test.ts
// Bug proven when the last expectation fails with "Expected: 1, Received: 0".
import { describe, expect, it } from "bun:test";
import type { CardInstanceId, PlayerId } from "#core";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "../testing";
import type { LorcanaMatchState } from "../types";
import type { StaticEffectRegistry } from "./static-effect-registry";
import {
  getOrBuildMoveRegistry,
  type MoveRegistryCtx,
} from "../runtime-moves/rules/move-registry-cache";

const ally = createMockCharacter({
  id: "r4-move-registry-ally",
  name: "R4 Ally",
  cost: 2,
  strength: 2,
  willpower: 4,
});
const ragingDuck = createMockCharacter({
  id: "r4-move-registry-raging-duck",
  name: "R4 Raging Duck",
  cost: 5,
  strength: 3,
  willpower: 6,
  abilities: [
    {
      // Donald Duck - Pie Slinger (005/107), RAGING DUCK
      name: "RAGING DUCK",
      type: "static",
      effect: { type: "modify-stat", stat: "strength", modifier: 6, target: "SELF" },
      condition: {
        type: "comparison",
        comparison: "greater-or-equal",
        left: { type: "lore", controller: "opponent" },
        right: { type: "constant", value: 10 },
      },
    },
  ],
});

describe("r4: move-registry cache misses inputs that do not bump staticEffectsVersion", () => {
  it("sees a lore change at an unchanged staticEffectsVersion", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [ragingDuck], deck: 5 },
      { play: [ally], deck: 5, lore: 9 },
    );
    const server = engine.getServerEngine();
    const duckId = engine.findCardInstanceId(ragingDuck, "play", PLAYER_ONE);
    const state = structuredClone(engine.getServerState()) as LorcanaMatchState;
    const ctx = {
      framework: {
        state: {
          stateID: 424242,
          matchID: "r4-move-registry-stale",
          priority: state.ctx.priority,
          status: state.ctx.status,
          _zonesPrivate: state.ctx.zones.private,
          playerIds: state.ctx.playerIds,
        },
      },
      G: state.G,
      cards: {
        getDefinition: (id: CardInstanceId) => server.getCardDefinitionByInstanceId(id),
      },
    } as unknown as MoveRegistryCtx;
    const strengthBoosts = (registry: StaticEffectRegistry) =>
      (registry.byTarget.get(duckId) ?? []).filter((effect) => effect.kind === "modify-stat")
        .length;

    expect(strengthBoosts(getOrBuildMoveRegistry(ctx))).toBe(0);
    const version = state.G.staticEffectsVersion;
    state.G.lore[PLAYER_TWO as PlayerId] = 10; // what gain-lore-effect.ts / operations/gain-lore.ts do
    expect(state.G.staticEffectsVersion).toBe(version);
    expect(strengthBoosts(getOrBuildMoveRegistry(ctx))).toBe(1);
  });
});
