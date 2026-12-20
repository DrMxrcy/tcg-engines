// CR 1.3.3: "while an opponent has 10 or more lore" holds when any one opponent does.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  type TestInitialState,
} from "@tcg/lorcana-engine/testing";
import { donaldDuckPieSlinger } from "./107-donald-duck-pie-slinger";

function setup(playerThree: TestInitialState) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [donaldDuckPieSlinger], lore: 0, deck: 2 },
    { lore: 9, deck: 2 },
    { additionalPlayers: { player_three: { ...playerThree, deck: 2 } } },
  );
}

describe("Donald Duck - Pie Slinger - three players", () => {
  it("gets +6 strength when only the second opponent has 10 lore", () => {
    const g = setup({ lore: 10 });

    const cardId = g.findCardInstanceId(donaldDuckPieSlinger, "play", PLAYER_ONE);
    expect(g.getBoard().cards[cardId]?.strength).toBe(donaldDuckPieSlinger.strength + 6);
  });

  it("gets no bonus when no opponent has 10 lore", () => {
    const g = setup({ lore: 9 });

    const cardId = g.findCardInstanceId(donaldDuckPieSlinger, "play", PLAYER_ONE);
    expect(g.getBoard().cards[cardId]?.strength).toBe(donaldDuckPieSlinger.strength);
  });
});
