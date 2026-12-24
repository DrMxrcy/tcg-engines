import { describe, expect, it } from "bun:test";
import { createMockCharacter } from "./card-mocks";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO } from "./index";

const quester = createMockCharacter({
  id: "undo-finished-quester",
  name: "Quester",
  cost: 1,
  lore: 1,
});
const winner = createMockCharacter({
  id: "undo-finished-winner",
  name: "Winner",
  cost: 1,
  lore: 20,
});

function expectNoUndo(engine: LorcanaMultiplayerTestEngine) {
  const server = engine.asServer();
  const stateID = server.getStateID();
  for (const player of [PLAYER_ONE, PLAYER_TWO]) {
    expect(server.canUndo(player)).toBe(false);
    expect(engine.getServerEngine().canUndoToTurnStart(player)).toBe(false);
  }
  expect(engine.asPlayerOne().undo().success).toBe(false);
  expect(server.getStateID()).toBe(stateID);
  expect(server.getWinner()).toBeDefined();
}

// Plan 291: once the game has ended, no undo brings it back.
describe("undo after the end of the game", () => {
  it("a winning quest can't be undone", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        { card: quester, isDrying: false },
        { card: winner, isDrying: false },
      ],
      deck: 2,
    });
    expect(engine.asPlayerOne().quest(quester)).toBeSuccessfulCommand();
    expect(engine.asServer().canUndo(PLAYER_ONE)).toBe(true);
    expect(engine.asPlayerOne().quest(winner)).toBeSuccessfulCommand();
    expect(engine.asServer().getWinner()).toBe(PLAYER_ONE);
    expectNoUndo(engine);
  });

  for (const loser of [PLAYER_ONE, PLAYER_TWO]) {
    it(`a concede by ${loser} can't be undone`, () => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: quester, isDrying: false }],
        deck: 2,
      });
      expect(engine.asPlayerOne().quest(quester)).toBeSuccessfulCommand();
      expect(engine.asLorcanaPlayer(loser).concede(loser)).toBeSuccessfulCommand();
      expectNoUndo(engine);
    });
  }

  it("the players left in a 3-player game can still undo after a concede", () => {
    const third = "player_three";
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: quester, isDrying: false }], deck: 5 },
      { deck: 5 },
      { additionalPlayers: { [third]: { deck: 5 } } },
    );
    expect(engine.asLorcanaPlayer(third).concede(third)).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().quest(quester)).toBeSuccessfulCommand();
    expect(engine.asServer().canUndo(PLAYER_ONE)).toBe(true);
    expect(engine.asPlayerOne().undo()).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().isExerted(quester)).toBe(false);
  });
});
