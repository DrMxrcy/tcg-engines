// CR 1.3.3: "if an opponent has more cards in their hand than you" holds when any one
// opponent does.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { clarabelleContentedWallflower } from "./090-clarabelle-contented-wallflower";

const drawnCard = createMockCharacter({ id: "clarabelle-3p-drawn", name: "Drawn Card", cost: 1 });

function setup(playerThreeHand: number) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    {
      hand: [clarabelleContentedWallflower],
      inkwell: clarabelleContentedWallflower.cost,
      deck: [drawnCard],
    },
    { hand: 0, deck: 2 },
    { additionalPlayers: { player_three: { hand: playerThreeHand, deck: 2 } } },
  );
}

function trigger(g: LorcanaMultiplayerTestEngine) {
  expect(g.asPlayerOne().playCard(clarabelleContentedWallflower)).toBeSuccessfulCommand();
  if (g.asPlayerOne().getBagCount() > 0) {
    g.asPlayerOne().resolvePendingByCard(clarabelleContentedWallflower, { resolveOptional: true });
  }
}

describe("Clarabelle - Contented Wallflower - three players", () => {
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
