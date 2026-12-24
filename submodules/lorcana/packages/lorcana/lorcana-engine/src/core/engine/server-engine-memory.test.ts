import { expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "../../testing";

it("keeps no past match states after they can't be undone", () => {
  const game = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 9 }, { deck: 9 });
  for (let turn = 0; turn < 4; turn += 1) {
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  }

  const server = game.getServerEngine().engine;
  const keptStates = Object.values(server)
    .filter(Array.isArray)
    .flat()
    .filter((entry) => typeof entry === "object" && entry !== null && "state" in entry);
  expect(keptStates.length).toBeLessThanOrEqual(1);
  expect(server.getMoveHistory().filter((entry) => entry.moveId === "passTurn")).toHaveLength(8);
});
