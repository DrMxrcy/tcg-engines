// CR 1.3.3: "if an opponent has more cards in their inkwell than you" holds when any
// one opponent does.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { heiheiBumblingRooster } from "./075-heihei-bumbling-rooster";

function setup(playerThreeInkwell: number) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [heiheiBumblingRooster], inkwell: heiheiBumblingRooster.cost, deck: 5 },
    { inkwell: heiheiBumblingRooster.cost, deck: 2 },
    { additionalPlayers: { player_three: { inkwell: playerThreeInkwell, deck: 2 } } },
  );
}

function triggerAndAccept(g: LorcanaMultiplayerTestEngine) {
  expect(g.asPlayerOne().playCard(heiheiBumblingRooster)).toBeSuccessfulCommand();
  if (g.asPlayerOne().getBagCount() > 0) {
    g.asPlayerOne().resolvePendingByCard(heiheiBumblingRooster, { resolveOptional: true });
  }
}

describe("HeiHei - Bumbling Rooster - three players", () => {
  it("puts a card into the inkwell when only the second opponent has more ink", () => {
    const g = setup(heiheiBumblingRooster.cost + 2);
    triggerAndAccept(g);

    expect(g.asPlayerOne().getZonesCardCount().inkwell).toBe(heiheiBumblingRooster.cost + 1);
  });

  it("does nothing when no opponent has more ink", () => {
    const g = setup(heiheiBumblingRooster.cost);
    triggerAndAccept(g);

    expect(g.asPlayerOne().getZonesCardCount().inkwell).toBe(heiheiBumblingRooster.cost);
  });
});
