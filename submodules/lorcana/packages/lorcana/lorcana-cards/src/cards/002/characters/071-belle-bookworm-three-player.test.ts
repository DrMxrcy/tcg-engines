// CR 1.3.3: "while an opponent has no cards in their hand" holds when any one
// opponent's hand is empty, not only when every opponent's is.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, type TestInitialState } from "@tcg/lorcana-engine/testing";
import { belleBookworm } from "./071-belle-bookworm";

function setup(playerThree: TestInitialState) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [belleBookworm], hand: 1, deck: 2 },
    { hand: 1, deck: 2 },
    { additionalPlayers: { player_three: { ...playerThree, deck: 2 } } },
  );
}

describe("Belle - Bookworm - three players", () => {
  it("gets +2 lore when only the second opponent has an empty hand", () => {
    const g = setup({ hand: 0 });

    expect(g.asPlayerOne()).toHaveLore({ card: belleBookworm, value: belleBookworm.lore + 2 });
  });

  it("gets no bonus while every opponent has cards in hand", () => {
    const g = setup({ hand: 1 });

    expect(g.asPlayerOne()).toHaveLore({ card: belleBookworm, value: belleBookworm.lore });
  });
});
