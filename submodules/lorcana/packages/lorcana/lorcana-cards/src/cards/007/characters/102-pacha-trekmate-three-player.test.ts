// CR 1.3.3: "while you have more cards in your hand than each opponent" needs more
// cards than every opponent.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, type TestInitialState } from "@tcg/lorcana-engine/testing";
import { pachaTrekmate } from "./102-pacha-trekmate";

function setup(playerThree: TestInitialState) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [pachaTrekmate], hand: 2, deck: 2 },
    { hand: 1, deck: 2 },
    { additionalPlayers: { player_three: { ...playerThree, deck: 2 } } },
  );
}

describe("Pacha - Trekmate - three players", () => {
  it("gets +2 lore with more cards in hand than every opponent", () => {
    const g = setup({ hand: 1 });

    expect(g.asPlayerOne()).toHaveLore({ card: pachaTrekmate, value: pachaTrekmate.lore + 2 });
  });

  it("gets no bonus when the second opponent has more cards in hand", () => {
    const g = setup({ hand: 3 });

    expect(g.asPlayerOne()).toHaveLore({ card: pachaTrekmate, value: pachaTrekmate.lore });
  });
});
