import { describe, expect, it } from "bun:test";
import {
  CANONICAL_PLAYER_ONE,
  CANONICAL_PLAYER_TWO,
  LorcanaMultiplayerTestEngine,
} from "./lorcana-multiplayer-test-engine";
import { createMockCharacter } from "./card-mocks";
import { buildFixtureSeedBundle } from "./lorcana-multiplayer-test-engine-helpers";

describe("LorcanaMultiplayerTestEngine", () => {
  it("applies fixtures from a cloned authoritative state when runtime containers are non-extensible", async () => {
    const playerOneState = { hand: 2, lore: 3 };
    const playerTwoState = { discard: 1, lore: 4 };
    const bundle = buildFixtureSeedBundle(playerOneState, playerTwoState);
    const testEngine = await LorcanaMultiplayerTestEngine.createEmpty({
      staticResources: bundle.staticResources,
    });
    const runtimeState = testEngine.getServerEngine().getRuntime().getState();

    Object.preventExtensions(runtimeState.ctx.zones.public.zoneSummaries);
    Object.preventExtensions(runtimeState.ctx.zones.private.zoneCards);
    Object.preventExtensions(runtimeState.ctx.zones.private.cardIndex);
    Object.preventExtensions(runtimeState.ctx.zones.private.cardMeta);
    Object.preventExtensions(runtimeState.G.lore);

    expect(() =>
      testEngine.applyFixtureState(playerOneState, playerTwoState, {}, bundle),
    ).not.toThrow();

    const state = testEngine.getAuthoritativeState();
    expect(state.ctx.zones.private.zoneCards["hand:player_one"]).toHaveLength(2);
    expect(state.ctx.zones.private.zoneCards["discard:player_two"]).toHaveLength(1);
    expect(state.G.lore[CANONICAL_PLAYER_ONE as keyof typeof state.G.lore]).toBe(3);
    expect(state.G.lore[CANONICAL_PLAYER_TWO as keyof typeof state.G.lore]).toBe(4);
  });

  it("reports a move the server refuses as failed, and undoes it on the client", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 2 }, { deck: 2 });
    const serverRuntime = testEngine.getServerEngine().getRuntime();
    const processCommand = serverRuntime.processCommand;
    const stateID = testEngine.asPlayerOne().getStateID();
    serverRuntime.processCommand = () => ({
      success: false,
      error: "Refused by the server",
      errorCode: "TEST_REFUSED",
      currentStateID: stateID,
    });

    const refused = testEngine.asPlayerOne().passTurn();
    expect(refused).toMatchObject({ success: false, error: "Refused by the server" });
    expect(testEngine.asPlayerOne().getStateID()).toBe(stateID);

    // The refusal belongs to that one move.
    serverRuntime.processCommand = processCommand;
    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  });

  // Plan 351
  it("reports an undo the server refuses as failed", () => {
    const card = createMockCharacter({ id: "refused-undo", name: "Refused Undo", cost: 1 });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [card], inkwell: 1, deck: 2 },
      { deck: 2 },
    );
    const player = testEngine.asPlayerOne();
    expect(player.playCard(card)).toBeSuccessfulCommand();
    expect(player.canUndo()).toBe(true);
    // A new clock after a skip ends the undo history, and the client is not told.
    testEngine.getServerEngine().resetPlayerTimeAfterSkip(CANONICAL_PLAYER_ONE);
    expect(player.canUndo()).toBe(true);
    expect(player.undo().success).toBe(false);
    expect(player.getCardZone(card)).toBe("play");
    expect(player.passTurn()).toBeSuccessfulCommand();
  });
});
