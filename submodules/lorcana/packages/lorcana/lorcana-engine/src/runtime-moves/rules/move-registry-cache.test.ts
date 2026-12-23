import { describe, expect, it } from "bun:test";
import type { CardInstanceId, PlayerId } from "#core";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "../../testing";
import type { LorcanaMatchState } from "../../types";
import type { StaticEffectRegistry } from "../../rules/static-effect-registry";
import { getOrBuildMoveRegistry, type MoveRegistryCtx } from "./move-registry-cache";

const ally = createMockCharacter({
  id: "move-registry-ally",
  name: "Ally",
  cost: 2,
  strength: 2,
  willpower: 4,
});
const ragingDuck = createMockCharacter({
  id: "move-registry-raging-duck",
  name: "Raging Duck",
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

function contextFor(
  server: ReturnType<LorcanaMultiplayerTestEngine["getServerEngine"]>,
  state: LorcanaMatchState,
) {
  return {
    framework: {
      state: {
        stateID: 424242,
        matchID: "move-registry-inputs",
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
}

describe("move registry cache", () => {
  it("does not share a registry between two states with the same match, state ID and version", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [ragingDuck], deck: 5 },
      { play: [ally], deck: 5, lore: 9 },
    );
    const server = engine.getServerEngine();
    const duckId = engine.findCardInstanceId(ragingDuck, "play", PLAYER_ONE);
    const boosts = (state: LorcanaMatchState) =>
      (getOrBuildMoveRegistry(contextFor(server, state)).byTarget.get(duckId) ?? []).filter(
        (effect) => effect.kind === "modify-stat",
      ).length;

    const nine = structuredClone(engine.getServerState()) as LorcanaMatchState;
    const ten = structuredClone(engine.getServerState()) as LorcanaMatchState;
    ten.G.lore[PLAYER_TWO as PlayerId] = 10;

    expect([boosts(nine), boosts(ten), boosts(nine)]).toEqual([0, 1, 0]);
  });

  it("sees a lore change at an unchanged staticEffectsVersion", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [ragingDuck], deck: 5 },
      { play: [ally], deck: 5, lore: 9 },
    );
    const server = engine.getServerEngine();
    const duckId = engine.findCardInstanceId(ragingDuck, "play", PLAYER_ONE);
    const state = structuredClone(engine.getServerState()) as LorcanaMatchState;
    const ctx = contextFor(server, state);
    const strengthBoosts = (registry: StaticEffectRegistry) =>
      (registry.byTarget.get(duckId) ?? []).filter((effect) => effect.kind === "modify-stat")
        .length;

    expect(strengthBoosts(getOrBuildMoveRegistry(ctx))).toBe(0);
    const version = state.G.staticEffectsVersion;
    state.G.lore[PLAYER_TWO as PlayerId] = 10;
    expect(state.G.staticEffectsVersion).toBe(version);
    expect(strengthBoosts(getOrBuildMoveRegistry(ctx))).toBe(1);
  });
});
