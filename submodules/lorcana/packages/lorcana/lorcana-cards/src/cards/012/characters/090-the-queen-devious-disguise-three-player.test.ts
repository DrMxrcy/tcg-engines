// CR 1.3.3: "while an opponent has more lore than you" holds when any one opponent
// does.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, type TestInitialState } from "@tcg/lorcana-engine/testing";
import { theQueenDeviousDisguise } from "./090-the-queen-devious-disguise";

function setup(playerThree: TestInitialState) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [theQueenDeviousDisguise], lore: 2, deck: 2 },
    { lore: 0, deck: 2 },
    { additionalPlayers: { player_three: { ...playerThree, deck: 2 } } },
  );
}

describe("The Queen - Devious Disguise - three players", () => {
  it("gets +2 lore when only the second opponent has more lore", () => {
    const g = setup({ lore: 5 });

    expect(g.asPlayerOne()).toHaveLore({
      card: theQueenDeviousDisguise,
      value: theQueenDeviousDisguise.lore + 2,
    });
  });

  it("gets no bonus when no opponent has more lore", () => {
    const g = setup({ lore: 2 });

    expect(g.asPlayerOne()).toHaveLore({
      card: theQueenDeviousDisguise,
      value: theQueenDeviousDisguise.lore,
    });
  });
});
