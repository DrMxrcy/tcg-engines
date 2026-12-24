import { describe, expect, it } from "bun:test";
import { createPlayerId, type MatchState } from "#core";
import { initializeMatchState } from "../core/runtime/match-runtime.init";
import { createRecordCardCatalog, createRecordCardInstanceRegistry } from "../core/runtime";
import {
  CANONICAL_PLAYER_ONE,
  CANONICAL_PLAYER_TWO,
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
} from "../testing";
import { lorcanaRuntimeConfig } from "./definition";

const PLAYER_ONE = createPlayerId("player_one");
const PLAYER_TWO = createPlayerId("player_two");

describe("lorcanaRuntimeConfig.boardSetup", () => {
  it("seeds starting decks into owner-scoped deck zones", () => {
    const { state } = initializeMatchState({
      config: lorcanaRuntimeConfig,
      players: [{ id: PLAYER_ONE }, { id: PLAYER_TWO }],
      seed: "definition-board-setup-test",
      staticResources: {
        cards: createRecordCardCatalog("test-cards", {}),
        instances: createRecordCardInstanceRegistry("test-instances", {
          "p1-card-1": {
            instanceId: "p1-card-1",
            definitionId: "missing-definition",
            ownerID: PLAYER_ONE,
          },
          "p1-card-2": {
            instanceId: "p1-card-2",
            definitionId: "missing-definition",
            ownerID: PLAYER_ONE,
          },
          "p2-card-1": {
            instanceId: "p2-card-1",
            definitionId: "missing-definition",
            ownerID: PLAYER_TWO,
          },
          "p2-card-2": {
            instanceId: "p2-card-2",
            definitionId: "missing-definition",
            ownerID: PLAYER_TWO,
          },
        }),
        zoneDefinitions: {},
      },
    });

    expect(state.ctx.zones.private.zoneCards[`deck:${PLAYER_ONE}`]).toHaveLength(2);
    expect(state.ctx.zones.private.zoneCards[`deck:${PLAYER_TWO}`]).toHaveLength(2);
    expect(state.ctx.zones.private.zoneCards.deck).toEqual([]);
    expect(state.ctx.zones.public.zoneSummaries[`deck:${PLAYER_ONE}`]).toMatchObject({
      revision: 1,
      count: 2,
    });
    expect(state.ctx.zones.public.zoneSummaries[`deck:${PLAYER_TWO}`]).toMatchObject({
      revision: 1,
      count: 2,
    });

    for (const cardId of state.ctx.zones.private.zoneCards[`deck:${PLAYER_ONE}`] ?? []) {
      expect(state.ctx.zones.private.cardIndex[cardId]?.zoneKey).toBe(`deck:${PLAYER_ONE}`);
      expect(state.ctx.zones.private.cardIndex[cardId]?.ownerID).toBe(PLAYER_ONE);
    }

    for (const cardId of state.ctx.zones.private.zoneCards[`deck:${PLAYER_TWO}`] ?? []) {
      expect(state.ctx.zones.private.cardIndex[cardId]?.zoneKey).toBe(`deck:${PLAYER_TWO}`);
      expect(state.ctx.zones.private.cardIndex[cardId]?.ownerID).toBe(PLAYER_TWO);
    }
  });
});

it("a match starts with 2 to 4 seats in the given order and refuses a single seat", () => {
  const seats = ["player_one", "player_two", "player_three", "player_four"].map(createPlayerId);
  const initialize = (seatIds: typeof seats) =>
    initializeMatchState({
      config: lorcanaRuntimeConfig,
      players: seatIds.map((id) => ({ id })),
      seed: "seat-count",
      staticResources: {
        cards: createRecordCardCatalog("empty", {}),
        instances: createRecordCardInstanceRegistry("empty", {}),
        zoneDefinitions: {},
      },
    }).state;

  for (const count of [2, 3, 4]) {
    const state = initialize(seats.slice(0, count));
    expect(state.ctx.playerIds).toEqual(seats.slice(0, count));
    expect(Object.keys((state.G as { lore: object }).lore)).toEqual(seats.slice(0, count));
  }
  expect(() => initialize(seats.slice(0, 1))).toThrow("at least 2 players");
});

describe("lorcanaRuntimeConfig.playerView", () => {
  const secretTop = createMockCharacter({
    id: "pv-private-top",
    name: "PvPrivateTopName",
    cost: 5,
  });
  const secretSecond = createMockCharacter({
    id: "pv-private-second",
    name: "PvPrivateSecondName",
    cost: 6,
  });

  it("keeps another player's suspended scry choice out of the opponent's and spectator's G", () => {
    const looker = createMockCharacter({
      id: "pv-private-looker",
      name: "Private Looker",
      cost: 1,
      abilities: [
        {
          type: "triggered",
          trigger: { event: "play", on: "SELF", timing: "when" },
          effect: {
            type: "scry",
            amount: 2,
            destinations: [
              { zone: "hand", min: 0, max: 1 },
              { zone: "deck-bottom", remainder: true },
            ],
          },
        },
      ] as never,
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [looker], inkwell: 1, deck: [secretTop, secretSecond] },
      { deck: 3 },
    );
    const lookedAtIds = [
      testEngine.findCardInstanceId(secretTop, "deck", CANONICAL_PLAYER_ONE),
      testEngine.findCardInstanceId(secretSecond, "deck", CANONICAL_PLAYER_ONE),
    ];

    expect(testEngine.asPlayerOne().playCard(looker)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().resolvePendingByCard(looker)).toBeSuccessfulCommand();

    const runtime = testEngine.getServerEngine().getRuntime();
    const authoritativeG = testEngine.getAuthoritativeState().G;
    expect(authoritativeG.pendingEffects.length).toBeGreaterThan(0);

    // The chooser keeps the full choice.
    const chooserG = runtime.getFilteredView({ role: "player", playerID: CANONICAL_PLAYER_ONE }).G;
    const chooserJson = JSON.stringify(chooserG.pendingEffects);
    for (const id of lookedAtIds) {
      expect(chooserJson).toContain(id);
    }

    for (const viewerG of [
      runtime.getFilteredView({ role: "player", playerID: CANONICAL_PLAYER_TWO }).G,
      runtime.getFilteredView({ role: "spectator" }).G,
    ]) {
      // The pending choice stays visible; the looked-at cards do not.
      expect(viewerG.pendingEffects.length).toBe(authoritativeG.pendingEffects.length);
      const viewerJson = JSON.stringify(viewerG);
      for (const id of lookedAtIds) {
        expect(viewerJson).not.toContain(id);
      }
      expect(viewerJson).not.toContain("zonesAtTrigger");
    }

    // The judge sees G unchanged.
    expect(runtime.getFilteredView({ role: "judge" }).G).toEqual(authoritativeG);
  });

  it("keeps an opponent's hidden drawn card out of the trigger controller's G bag", () => {
    const drawWatcher = createMockCharacter({
      id: "pv-draw-watcher",
      name: "Pv Draw Watcher",
      cost: 3,
      strength: 2,
      willpower: 2,
      lore: 1,
      abilities: [
        {
          id: "pv-draw-watcher-1",
          name: "Watch the Draw",
          text: "During each opponent's turn, whenever they draw a card while this character is exerted, you may draw a card.",
          type: "triggered",
          condition: { target: "SELF", type: "exerted" },
          trigger: {
            event: "draw",
            on: "OPPONENT",
            timing: "whenever",
            restrictions: [{ type: "during-turn", whose: "opponent" }],
          },
          effect: {
            chooser: "CONTROLLER",
            effect: { amount: 1, target: "CONTROLLER", type: "draw" },
            type: "optional",
          },
        },
      ],
    });
    const hiddenDrawnCard = createMockCharacter({
      id: "pv-hidden-drawn-card",
      name: "Pv Hidden Drawn Card",
      cost: 2,
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: drawWatcher, exerted: true }], deck: 5 },
      { deck: [hiddenDrawnCard] },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    const hiddenDrawnId = testEngine.findCardInstanceId(
      hiddenDrawnCard,
      "hand",
      CANONICAL_PLAYER_TWO,
    );
    const authoritativeG = testEngine.getAuthoritativeState().G;
    expect(JSON.stringify(authoritativeG.triggeredAbilities.bag.items)).toContain(hiddenDrawnId);

    const runtime = testEngine.getServerEngine().getRuntime();
    const playerOneG = runtime.getFilteredView({
      role: "player",
      playerID: CANONICAL_PLAYER_ONE,
    }).G;
    expect(playerOneG.triggeredAbilities.bag.items).toHaveLength(1);
    expect(JSON.stringify(playerOneG)).not.toContain(hiddenDrawnId);
    const spectatorG = runtime.getFilteredView({ role: "spectator" }).G;
    expect(spectatorG.triggeredAbilities.bag.items).toHaveLength(1);
    expect(JSON.stringify(spectatorG)).not.toContain(hiddenDrawnId);

    // The drawing player still sees their own card.
    const playerTwoG = runtime.getFilteredView({
      role: "player",
      playerID: CANONICAL_PLAYER_TWO,
    }).G;
    expect(JSON.stringify(playerTwoG.triggeredAbilities.bag.items)).toContain(hiddenDrawnId);
  });

  it("drops hidden-source trigger registrations and usage-ledger keys from other viewers' G", () => {
    const handCard = createMockCharacter({ id: "pv-hand-source", name: "Pv Hand Source", cost: 4 });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [handCard], deck: 3 },
      { deck: 3 },
    );
    const handId = testEngine.findCardInstanceId(handCard, "hand", CANONICAL_PLAYER_ONE);
    const state = JSON.parse(JSON.stringify(testEngine.getAuthoritativeState())) as MatchState;
    // A floating trigger whose source card is in its owner's hand, plus its usage-ledger entry.
    state.G.triggeredAbilities.registrations.push({
      id: "pv-registration",
      abilityId: "pv-secret-ability",
      sourceId: handId,
      controllerId: CANONICAL_PLAYER_ONE,
      cardPlayed: { playerId: CANONICAL_PLAYER_ONE, cardId: handId },
      ability: { name: "PvSecretAbilityName" },
      lifecycle: { kind: "floating", startsAtTurn: 1, expiresAtTurn: 2 },
      resolutionInput: {},
    } as never);
    state.G.triggeredAbilities.usageLedger.occurrences[`1:${handId}:pv-secret-ability`] = 1;
    state.G.replacementEffects.usageLedger.perTurn[`1:${handId}:pv-secret-replacement`] = 1;

    const view = (roleCtx: Parameters<typeof lorcanaRuntimeConfig.playerView>[1]) =>
      JSON.stringify(lorcanaRuntimeConfig.playerView(state, roleCtx).G);

    const owner = view({ role: "player", playerID: CANONICAL_PLAYER_ONE });
    for (const needle of [handId, "PvSecretAbilityName", "pv-secret-replacement"]) {
      expect(owner).toContain(needle);
    }

    for (const viewer of [
      view({ role: "player", playerID: CANONICAL_PLAYER_TWO }),
      view({ role: "spectator" }),
    ]) {
      for (const needle of [
        handId,
        "PvSecretAbilityName",
        "pv-secret-ability",
        "pv-secret-replacement",
      ]) {
        expect(viewer).not.toContain(needle);
      }
    }
    expect(view({ role: "judge" })).toContain("PvSecretAbilityName");
  });

  it("keeps hidden ids outside the choice itself out of the chooser's own pending effect", () => {
    const looker = createMockCharacter({
      id: "pv-chooser-looker",
      name: "Chooser Looker",
      cost: 1,
      abilities: [
        {
          type: "triggered",
          trigger: { event: "play", on: "SELF", timing: "when" },
          effect: {
            type: "scry",
            amount: 2,
            destinations: [
              { zone: "hand", min: 0, max: 1 },
              { zone: "deck-bottom", remainder: true },
            ],
          },
        },
      ] as never,
    });
    const opponentHandCard = createMockCharacter({
      id: "pv-opponent-hand-card",
      name: "Pv Opponent Hand Card",
      cost: 3,
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [looker], inkwell: 1, deck: [secretTop, secretSecond] },
      { hand: [opponentHandCard], deck: 3 },
    );
    const lookedAtIds = [
      testEngine.findCardInstanceId(secretTop, "deck", CANONICAL_PLAYER_ONE),
      testEngine.findCardInstanceId(secretSecond, "deck", CANONICAL_PLAYER_ONE),
    ];
    const opponentHandId = testEngine.findCardInstanceId(
      opponentHandCard,
      "hand",
      CANONICAL_PLAYER_TWO,
    );

    expect(testEngine.asPlayerOne().playCard(looker)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().resolvePendingByCard(looker)).toBeSuccessfulCommand();

    const state = JSON.parse(JSON.stringify(testEngine.getAuthoritativeState())) as MatchState;
    const pending = state.G.pendingEffects[0] as unknown as Record<string, unknown>;
    expect(pending).toBeDefined();
    pending.eventCardPlayed = { cardId: opponentHandId };

    const chooserJson = JSON.stringify(
      lorcanaRuntimeConfig.playerView(state, { role: "player", playerID: CANONICAL_PLAYER_ONE }).G
        .pendingEffects,
    );
    for (const id of lookedAtIds) {
      expect(chooserJson).toContain(id);
    }
    expect(chooserJson).not.toContain(opponentHandId);
  });
});
