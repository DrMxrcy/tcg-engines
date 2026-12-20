// CR 1.3.3: "while one or more opponents have no cards in their hands" holds when any
// one opponent's hand is empty, not only when every opponent's is.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  type TestInitialState,
} from "@tcg/lorcana-engine/testing";
import { gastonSchemingSuitor } from "./083-gaston-scheming-suitor";

function setup(playerThree: TestInitialState) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [gastonSchemingSuitor], hand: 1, deck: 2 },
    { hand: 1, deck: 2 },
    { additionalPlayers: { player_three: { ...playerThree, deck: 2 } } },
  );
}

describe("Gaston - Scheming Suitor - three players", () => {
  it("gets +3 strength when only the second opponent has an empty hand", () => {
    const g = setup({ hand: 0 });

    const cardId = g.findCardInstanceId(gastonSchemingSuitor, "play", PLAYER_ONE);
    expect(g.getBoard().cards[cardId]?.strength).toBe(gastonSchemingSuitor.strength + 3);
  });

  it("gets no bonus while every opponent has cards in hand", () => {
    const g = setup({ hand: 1 });

    const cardId = g.findCardInstanceId(gastonSchemingSuitor, "play", PLAYER_ONE);
    expect(g.getBoard().cards[cardId]?.strength).toBe(gastonSchemingSuitor.strength);
  });
});
