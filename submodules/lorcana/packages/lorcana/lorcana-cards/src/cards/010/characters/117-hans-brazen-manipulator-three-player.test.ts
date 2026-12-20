// CR 1.3.3: "if an opponent has 2 or more ready characters in play" counts each
// opponent's characters on their own, not all opponents' characters together.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { hansBrazenManipulator } from "./117-hans-brazen-manipulator";

const opposingCharacter = createMockCharacter({
  id: "hans-brazen-3p-opponent",
  name: "Opposing Character",
  cost: 2,
});

// GROWING INFLUENCE triggers at the start of player one's next turn.
function reachPlayerOneNextTurn(playerThreeCharacters: number) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [hansBrazenManipulator], deck: 5 },
    { play: [opposingCharacter], deck: 5 },
    {
      additionalPlayers: {
        player_three: {
          play: Array.from({ length: playerThreeCharacters }, () => opposingCharacter),
          deck: 5,
        },
      },
    },
  );
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  expect(g.asLorcanaPlayer("player_three").passTurn()).toBeSuccessfulCommand();
  if (g.asPlayerOne().getBagCount() > 0) {
    g.asPlayerOne().resolvePendingByCard(hansBrazenManipulator);
  }
  return g;
}

describe("Hans - Brazen Manipulator - three players", () => {
  it("gains 2 lore when the second opponent alone has 2 ready characters", () => {
    const g = reachPlayerOneNextTurn(2);

    expect(g.getLore(PLAYER_ONE)).toBe(2);
  });

  it("gains nothing when two opponents have 1 ready character each", () => {
    const g = reachPlayerOneNextTurn(1);

    expect(g.getLore(PLAYER_ONE)).toBe(0);
  });
});
