// Static effect registry cache: a registry is reused only for the same
// committed state inputs (or the same move draft and key), and any change to
// an input the registry reads gives a new, freshly built registry.
import { describe, expect, it } from "bun:test";
import type { CardInstanceId, PlayerId } from "#core";
import { createRuntimeState } from "../core/runtime/mutative";
import { isCommittedState, markCommittedState } from "../core/runtime/committed-state";
import { createLorcanaMatchTemplate } from "../automation/headless-match";
import { createRecordCardCatalog } from "#core";
import { invalidateStaticEffects } from "../runtime-moves/rules/static-effects-invalidation";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "../testing";
import type { LorcanaCardMeta, LorcanaMatchState } from "../types";
import { buildStaticEffectRegistry, type StaticEffectRegistry } from "./static-effect-registry";
import {
  assertSameStaticEffectRegistry,
  getOrBuildCommittedStateRegistry,
  getOrBuildDraftStateRegistry,
  serializeStaticEffectRegistry,
} from "./static-effect-registry-cache";

const aura = createMockCharacter({
  id: "registry-cache-aura",
  name: "Registry Aura",
  cost: 1,
  strength: 1,
  willpower: 3,
  abilities: [
    {
      type: "static",
      effect: { type: "modify-stat", stat: "strength", modifier: 1, target: "YOUR_CHARACTERS" },
    },
  ],
});
const secondAura = createMockCharacter({
  id: "registry-cache-second-aura",
  name: "Second Aura",
  cost: 1,
  strength: 1,
  willpower: 3,
  abilities: [
    {
      type: "static",
      effect: { type: "modify-stat", stat: "strength", modifier: 2, target: "YOUR_CHARACTERS" },
    },
  ],
});
const filler = createMockCharacter({
  id: "registry-cache-filler",
  name: "Filler",
  cost: 1,
  strength: 1,
  willpower: 2,
});
const ally = createMockCharacter({
  id: "registry-cache-ally",
  name: "Ally",
  cost: 2,
  strength: 2,
  willpower: 4,
});

const ragingDuck = createMockCharacter({
  id: "registry-cache-raging-duck",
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
const generousGiant = createMockCharacter({
  id: "registry-cache-generous-giant",
  name: "Generous Giant",
  cost: 4,
  strength: 7,
  willpower: 7,
  abilities: [
    {
      // Willie the Giant - Ghost of Christmas Present (011/126), THE FOOD OF GENEROSITY
      name: "THE FOOD OF GENEROSITY",
      type: "static",
      effect: { type: "restriction", restriction: "cant-quest-or-challenge", target: "SELF" },
      condition: { type: "not", condition: { type: "put-card-under-self-this-turn" } },
    },
  ],
});

type Setup = {
  engine: LorcanaMultiplayerTestEngine;
  getDefinitionByInstanceId: (
    id: CardInstanceId,
  ) => ReturnType<LorcanaMultiplayerTestEngine["getCardDefinition"]>;
  state: () => LorcanaMatchState;
};

/** A fixture after one move, so the server's current state is a committed one. */
function setUp(): Setup {
  const engine = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [aura, secondAura, filler], inkwell: 6, play: [ally], deck: 5 },
    { play: [ally], deck: 5 },
  );
  expect(engine.asPlayerOne().playCard(filler)).toBeSuccessfulCommand();
  const server = engine.getServerEngine();
  return {
    engine,
    getDefinitionByInstanceId: (id) => server.getCardDefinitionByInstanceId(id),
    state: () => engine.getServerState() as LorcanaMatchState,
  };
}

function registryOf(setup: Setup, state: LorcanaMatchState): StaticEffectRegistry {
  return getOrBuildCommittedStateRegistry({
    state,
    definitionsKey: setup.engine,
    getDefinitionByInstanceId: setup.getDefinitionByInstanceId,
  });
}

function freshText(setup: Setup, state: LorcanaMatchState): string {
  return serializeStaticEffectRegistry(
    buildStaticEffectRegistry(state, setup.getDefinitionByInstanceId),
  );
}

/** A new committed state, as the runtime makes one: Mutative, then marked. */
function commit(
  state: LorcanaMatchState,
  recipe: (draft: LorcanaMatchState) => void,
): LorcanaMatchState {
  return markCommittedState(
    createRuntimeState(state, (draft) => recipe(draft as unknown as LorcanaMatchState)),
  );
}

function metaOf(state: LorcanaMatchState, cardId: CardInstanceId): LorcanaCardMeta {
  const meta = (state.ctx.zones.private.cardMeta[cardId] ?? {}) as LorcanaCardMeta;
  state.ctx.zones.private.cardMeta[cardId] = meta;
  return meta;
}

/**
 * `before` keeps its registry; `after` (one input changed) gets a new one that
 * equals a fresh build. A cache keyed on staticEffectsVersion alone, or never
 * invalidated, returns `before`'s registry for `after` and fails here.
 */
function expectRebuilt(
  setup: Setup,
  before: LorcanaMatchState,
  after: LorcanaMatchState,
): StaticEffectRegistry {
  const registryBefore = registryOf(setup, before);
  expect(registryOf(setup, before)).toBe(registryBefore);
  const registryAfter = registryOf(setup, after);
  expect(registryAfter).not.toBe(registryBefore);
  expect(serializeStaticEffectRegistry(registryAfter)).toBe(freshText(setup, after));
  expect(registryOf(setup, after)).toBe(registryAfter);
  expect(registryOf(setup, before)).toBe(registryBefore);
  return registryAfter;
}

function auraEffects(registry: StaticEffectRegistry, auraId: CardInstanceId): number {
  return registry.bySource.get(auraId)?.length ?? 0;
}

describe("static effect registry cache", () => {
  it("shares one registry per committed state and builds fresh for other states", () => {
    const setup = setUp();
    const state = setup.state();
    expect(isCommittedState(state)).toBe(true);
    const registry = registryOf(setup, state);
    expect(registryOf(setup, state)).toBe(registry);
    expect(serializeStaticEffectRegistry(registry)).toBe(freshText(setup, state));

    // Same inputs, another definition lookup: its own entry.
    const otherLookup = getOrBuildCommittedStateRegistry({
      state,
      definitionsKey: {},
      getDefinitionByInstanceId: setup.getDefinitionByInstanceId,
    });
    expect(otherLookup).not.toBe(registry);

    // A copy the runtime never committed is never cached.
    const copy = structuredClone(state);
    expect(isCommittedState(copy)).toBe(false);
    expect(registryOf(setup, copy)).not.toBe(registryOf(setup, copy));
  });

  it("rebuilds when a card enters play and when it leaves play", () => {
    const setup = setUp();
    const before = setup.state();
    expect(setup.engine.asPlayerOne().playCard(aura)).toBeSuccessfulCommand();
    const inPlay = setup.state();
    const auraId = setup.engine.findCardInstanceId(aura, "play", PLAYER_ONE);
    const registryInPlay = expectRebuilt(setup, before, inPlay);
    expect(auraEffects(registryOf(setup, before), auraId)).toBe(0);
    expect(auraEffects(registryInPlay, auraId)).toBeGreaterThan(0);

    // Out of play without a staticEffectsVersion bump.
    const left = commit(inPlay, (draft) => {
      const index = draft.ctx.zones.private.cardIndex[auraId]!;
      const playKey = index.zoneKey!;
      const discardKey = playKey.replace(/^play/, "discard");
      const zoneCards = draft.ctx.zones.private.zoneCards;
      zoneCards[playKey] = (zoneCards[playKey] ?? []).filter((id) => id !== auraId);
      zoneCards[discardKey] = [...(zoneCards[discardKey] ?? []), auraId];
      index.zoneKey = discardKey;
    });
    expect(left.G.staticEffectsVersion).toBe(inPlay.G.staticEffectsVersion);
    expect(auraEffects(expectRebuilt(setup, inPlay, left), auraId)).toBe(0);
  });

  it("rebuilds when card meta changes (damage, exerted)", () => {
    const setup = setUp();
    const before = setup.state();
    const allyId = setup.engine.findCardInstanceId(ally, "play", PLAYER_ONE);
    const damaged = commit(before, (draft) => {
      metaOf(draft, allyId).damage = 2;
    });
    expectRebuilt(setup, before, damaged);
    const exerted = commit(damaged, (draft) => {
      metaOf(draft, allyId).state = "exerted";
    });
    expectRebuilt(setup, damaged, exerted);
  });

  it("rebuilds when a temporary effect is added and when it expires", () => {
    const setup = setUp();
    const before = setup.state();
    const allyId = setup.engine.findCardInstanceId(ally, "play", PLAYER_ONE);
    const turn = before.ctx.status.turn ?? 1;
    const granted = commit(before, (draft) => {
      const meta = metaOf(draft, allyId);
      meta.temporaryKeywords = { Evasive: turn + 1 };
      meta.temporaryKeywordStarts = { Evasive: turn };
    });
    expectRebuilt(setup, before, granted);
    const expired = commit(granted, (draft) => {
      const meta = metaOf(draft, allyId);
      delete meta.temporaryKeywords;
      delete meta.temporaryKeywordStarts;
    });
    expectRebuilt(setup, granted, expired);
  });

  it("rebuilds on a turn change", () => {
    const setup = setUp();
    const before = setup.state();
    const nextTurn = commit(before, (draft) => {
      draft.ctx.status.turn = (draft.ctx.status.turn ?? 1) + 1;
    });
    expectRebuilt(setup, before, nextTurn);
    expect(setup.engine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expectRebuilt(setup, before, setup.state());
  });

  it("rebuilds on a lore change", () => {
    const setup = setUp();
    const before = setup.state();
    const moreLore = commit(before, (draft) => {
      draft.G.lore[PLAYER_ONE as PlayerId] = (draft.G.lore[PLAYER_ONE as PlayerId] ?? 0) + 1;
    });
    expect(moreLore.G.staticEffectsVersion).toBe(before.G.staticEffectsVersion);
    expectRebuilt(setup, before, moreLore);
  });

  it("rebuilds when a shift stack changes (cardsUnder)", () => {
    const setup = setUp();
    const before = setup.state();
    const allyId = setup.engine.findCardInstanceId(ally, "play", PLAYER_ONE);
    const fillerId = setup.engine.findCardInstanceId(filler, "play", PLAYER_ONE);
    const stacked = commit(before, (draft) => {
      metaOf(draft, allyId).cardsUnder = [fillerId];
      metaOf(draft, fillerId).stackParentId = allyId;
    });
    expectRebuilt(setup, before, stacked);
  });

  it("never serves a newer registry after undo", () => {
    const setup = setUp();
    const before = setup.state();
    const registryBefore = registryOf(setup, before);
    const player = setup.engine.asPlayerOne();

    expect(player.playCard(aura)).toBeSuccessfulCommand();
    const withAura = setup.state();
    const auraId = setup.engine.findCardInstanceId(aura, "play", PLAYER_ONE);
    const registryWithAura = registryOf(setup, withAura);
    expect(auraEffects(registryWithAura, auraId)).toBeGreaterThan(0);

    // Undo, then a different line with the same staticEffectsVersion.
    expect(player.undo()).toBeSuccessfulCommand();
    const undone = setup.state();
    expect(player.playCard(secondAura)).toBeSuccessfulCommand();
    const withSecond = setup.state();
    expect(withSecond.G.staticEffectsVersion).toBe(withAura.G.staticEffectsVersion);
    const secondId = setup.engine.findCardInstanceId(secondAura, "play", PLAYER_ONE);
    const registrySecond = registryOf(setup, withSecond);
    expect(registrySecond).not.toBe(registryWithAura);
    expect(auraEffects(registrySecond, auraId)).toBe(0);
    expect(auraEffects(registrySecond, secondId)).toBeGreaterThan(0);
    expect(serializeStaticEffectRegistry(registrySecond)).toBe(freshText(setup, withSecond));

    // The restored (older) state gets its own registry, never a newer one.
    const registryUndone = registryOf(setup, undone);
    expect(registryUndone).not.toBe(registryWithAura);
    expect(registryUndone).not.toBe(registrySecond);
    expect(serializeStaticEffectRegistry(registryUndone)).toBe(freshText(setup, undone));
    expect(serializeStaticEffectRegistry(registryUndone)).toBe(
      serializeStaticEffectRegistry(registryBefore),
    );
  });

  it("does not share entries between servers from one match template", () => {
    const roster = [aura, ally, filler];
    const catalog = createRecordCardCatalog(
      "registry-cache-cards",
      Object.fromEntries(roster.map((card) => [card.id, card])),
    );
    const decks = [PLAYER_ONE, PLAYER_TWO].map((playerId) => ({
      playerId: playerId as PlayerId,
      cards: Array.from({ length: 40 }, (_, index) => roster[index % roster.length]!.id),
    }));
    const template = createLorcanaMatchTemplate({ cardCatalog: catalog, decks });
    const servers = [
      template.createServer({ seed: "same" }),
      template.createServer({ seed: "same" }),
    ];
    const registries = servers.map((server) => {
      expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
      const state = server.getState() as LorcanaMatchState;
      expect(isCommittedState(state)).toBe(true);
      const getDefinitionByInstanceId = (id: CardInstanceId) =>
        server.getCardDefinitionByInstanceId(id);
      const registry = getOrBuildCommittedStateRegistry({
        state,
        definitionsKey: template.staticResources,
        getDefinitionByInstanceId,
      });
      expect(serializeStaticEffectRegistry(registry)).toBe(
        serializeStaticEffectRegistry(buildStaticEffectRegistry(state, getDefinitionByInstanceId)),
      );
      return { state, registry };
    });
    expect(registries[0]!.state.G).not.toBe(registries[1]!.state.G);
    expect(registries[0]!.registry).not.toBe(registries[1]!.registry);
  });

  it("reuses a registry within a move draft until its key changes", () => {
    const setup = setUp();
    const state = setup.state();
    const definitionsKey = {};
    const args = (draft: LorcanaMatchState) => ({
      state: draft,
      definitionsKey,
      getDefinitionByInstanceId: setup.getDefinitionByInstanceId,
    });
    createRuntimeState(state, (draft) => {
      const draftState = draft as unknown as LorcanaMatchState;
      const first = getOrBuildDraftStateRegistry(args(draftState));
      expect(getOrBuildDraftStateRegistry(args(draftState))).toBe(first);
      invalidateStaticEffects(draftState);
      const bumped = getOrBuildDraftStateRegistry(args(draftState));
      expect(bumped).not.toBe(first);
      draftState.ctx._stateID += 1;
      expect(getOrBuildDraftStateRegistry(args(draftState))).not.toBe(bumped);
    });
    // Not a draft and not committed: always fresh.
    const copy = structuredClone(state);
    expect(getOrBuildDraftStateRegistry(args(copy))).not.toBe(
      getOrBuildDraftStateRegistry(args(copy)),
    );
  });

  it("sees a lore change within a move (Donald Duck - Pie Slinger)", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [ragingDuck], deck: 5 },
      { play: [ally], deck: 5, lore: 9 },
    );
    const server = engine.getServerEngine();
    const duckId = engine.findCardInstanceId(ragingDuck, "play", PLAYER_ONE);
    const definitionsKey = {};
    const strengthBoosts = (registry: StaticEffectRegistry) =>
      (registry.byTarget.get(duckId) ?? []).filter((effect) => effect.kind === "modify-stat")
        .length;
    createRuntimeState(engine.getServerState() as LorcanaMatchState, (draft) => {
      const draftState = draft as unknown as LorcanaMatchState;
      const args = {
        state: draftState,
        definitionsKey,
        getDefinitionByInstanceId: (id: CardInstanceId) => server.getCardDefinitionByInstanceId(id),
      };
      expect(strengthBoosts(getOrBuildDraftStateRegistry(args))).toBe(0);
      const version = draftState.G.staticEffectsVersion;
      draftState.G.lore[PLAYER_TWO as PlayerId] = 10;
      expect(draftState.G.staticEffectsVersion).toBe(version);
      expect(strengthBoosts(getOrBuildDraftStateRegistry(args))).toBe(1);
    });
  });

  it("sees a card put under within a move (Willie the Giant - Ghost of Christmas Present)", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [generousGiant, filler], deck: 5 },
      { play: [ally], deck: 5 },
    );
    const server = engine.getServerEngine();
    const giantId = engine.findCardInstanceId(generousGiant, "play", PLAYER_ONE);
    const fillerId = engine.findCardInstanceId(filler, "play", PLAYER_ONE);
    const definitionsKey = {};
    const restrictions = (registry: StaticEffectRegistry) =>
      (registry.byTarget.get(giantId) ?? []).filter((effect) => effect.kind === "restriction")
        .length;
    createRuntimeState(engine.getServerState() as LorcanaMatchState, (draft) => {
      const draftState = draft as unknown as LorcanaMatchState;
      const args = {
        state: draftState,
        definitionsKey,
        getDefinitionByInstanceId: (id: CardInstanceId) => server.getCardDefinitionByInstanceId(id),
      };
      expect(restrictions(getOrBuildDraftStateRegistry(args))).toBe(1);
      const version = draftState.G.staticEffectsVersion;
      draftState.G.turnMetadata.cardsUnderThisTurn = { [giantId]: [fillerId] };
      expect(draftState.G.staticEffectsVersion).toBe(version);
      expect(restrictions(getOrBuildDraftStateRegistry(args))).toBe(0);
    });
  });

  it("reports a stale registry with its key in verify mode", () => {
    const setup = setUp();
    const before = setup.state();
    expect(setup.engine.asPlayerOne().playCard(aura)).toBeSuccessfulCommand();
    const after = setup.state();
    expect(() =>
      assertSameStaticEffectRegistry(registryOf(setup, before), registryOf(setup, after), "test"),
    ).toThrow(/stale registry \(test\): first difference/);
    expect(() =>
      assertSameStaticEffectRegistry(registryOf(setup, after), registryOf(setup, after), "test"),
    ).not.toThrow();
  });
});
