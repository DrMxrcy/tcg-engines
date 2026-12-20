// CR 1.3.3: "if an opponent has more cards in their hand than you" holds when any one
// opponent does.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { mushuStealthyDragon } from "./097-mushu-stealthy-dragon";

const drawnCard = createMockCharacter({ id: "mushu-3p-drawn", name: "Drawn Card", cost: 1 });
const handCard = createMockCharacter({ id: "mushu-3p-hand", name: "Hand Card", cost: 1 });

function setup(playerThreeHand: number) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: mushuStealthyDragon, isDrying: false }], hand: [handCard], deck: [drawnCard] },
    { hand: 1, deck: 2 },
    { additionalPlayers: { player_three: { hand: playerThreeHand, deck: 2 } } },
  );
}

function trigger(g: LorcanaMultiplayerTestEngine) {
  expect(g.asPlayerOne().quest(mushuStealthyDragon)).toBeSuccessfulCommand();
  if (g.asPlayerOne().getBagCount() > 0) {
    g.asPlayerOne().resolvePendingByCard(mushuStealthyDragon, { resolveOptional: true });
  }
}

describe("Mushu - Stealthy Dragon - three players", () => {
  it("draws when only the second opponent has more cards in hand", () => {
    const g = setup(3);
    trigger(g);

    expect(g.asPlayerOne().getCardZone(drawnCard)).toBe("hand");
  });

  it("does not draw when no opponent has more cards in hand", () => {
    const g = setup(1);
    trigger(g);

    expect(g.asPlayerOne().getCardZone(drawnCard)).toBe("deck");
  });
});
