// CR 1.3.3: "if an opponent has more cards in their hand than you" holds when any one
// opponent does.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { robinHoodUnrivaledArcher } from "./157-robin-hood-unrivaled-archer";

const drawnCard = createMockCharacter({ id: "robin-hood-3p-drawn", name: "Drawn Card", cost: 1 });

function setup(playerThreeHand: number) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [robinHoodUnrivaledArcher], inkwell: robinHoodUnrivaledArcher.cost, deck: [drawnCard] },
    { hand: 0, deck: 2 },
    { additionalPlayers: { player_three: { hand: playerThreeHand, deck: 2 } } },
  );
}

function trigger(g: LorcanaMultiplayerTestEngine) {
  expect(g.asPlayerOne().playCard(robinHoodUnrivaledArcher)).toBeSuccessfulCommand();
  if (g.asPlayerOne().getBagCount() > 0) {
    g.asPlayerOne().resolvePendingByCard(robinHoodUnrivaledArcher);
  }
}

describe("Robin Hood - Unrivaled Archer - three players", () => {
  it("draws when only the second opponent has more cards in hand", () => {
    const g = setup(2);
    trigger(g);

    expect(g.asPlayerOne().getCardZone(drawnCard)).toBe("hand");
  });

  it("does not draw when no opponent has more cards in hand", () => {
    const g = setup(0);
    trigger(g);

    expect(g.asPlayerOne().getCardZone(drawnCard)).toBe("deck");
  });
});
