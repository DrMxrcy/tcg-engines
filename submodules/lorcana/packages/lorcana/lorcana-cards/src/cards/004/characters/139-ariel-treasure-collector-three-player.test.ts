// CR 1.3.3: "while you have more items in play than each opponent" needs more items
// than every opponent.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockItem,
  type TestInitialState,
} from "@tcg/lorcana-engine/testing";
import { arielTreasureCollector } from "./139-ariel-treasure-collector";

const item = createMockItem({ id: "ariel-tc-3p-item", name: "Trinket", cost: 1 });

function setup(playerThree: TestInitialState) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [arielTreasureCollector, item, item], deck: 2 },
    { play: [item], deck: 2 },
    { additionalPlayers: { player_three: { ...playerThree, deck: 2 } } },
  );
}

describe("Ariel - Treasure Collector - three players", () => {
  it("gets +2 lore with more items than every opponent", () => {
    const g = setup({ play: [item] });

    expect(g.asPlayerOne()).toHaveLore({
      card: arielTreasureCollector,
      value: arielTreasureCollector.lore + 2,
    });
  });

  it("gets no bonus when the second opponent has more items", () => {
    const g = setup({ play: [item, item, item] });

    expect(g.asPlayerOne()).toHaveLore({
      card: arielTreasureCollector,
      value: arielTreasureCollector.lore,
    });
  });
});
