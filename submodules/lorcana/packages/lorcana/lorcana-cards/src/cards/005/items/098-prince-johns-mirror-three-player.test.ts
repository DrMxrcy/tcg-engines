// "At the end of each opponent's turn, if they have more than 3 cards in their
// hand, they discard until they have 3": "they" is the opponent whose turn
// ended. Three players: the turn that ends is player three's, while player two
// is the first opponent in seat order.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { princeJohnsMirror } from "./098-prince-johns-mirror";

const third = "player_three";

// Player two holds 2 and draws 1 (3 at the end of its turn: no effect);
// player three draws 1 on top of its hand.
function setup(playerThreeHand: number) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [princeJohnsMirror], deck: 10 },
    { hand: 2, deck: 10 },
    { additionalPlayers: { [third]: { hand: playerThreeHand, deck: 10 } } },
  );
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  resolveBag(g);
  expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  resolveBag(g);
  expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();
  resolveBag(g);
  return g;
}

// End-of-turn triggers wait in player one's bag until resolved.
function resolveBag(g: LorcanaMultiplayerTestEngine) {
  while (g.asPlayerOne().getBagCount() > 0) {
    expect(g.asPlayerOne().resolvePendingByCard(princeJohnsMirror)).toBeSuccessfulCommand();
  }
}

describe("Prince John's Mirror - three players", () => {
  it("A FEELING OF POWER: the opponent whose turn ended discards down to 3", () => {
    const g = setup(4);
    const hand = g.getCardInstanceIdsInZone("hand", third);
    expect(hand).toHaveLength(5);

    expect(
      g.asLorcanaPlayer(third).resolveNextPending({ targets: hand.slice(0, 2) }),
    ).toBeSuccessfulCommand();

    expect(g.getCardInstanceIdsInZone("hand", third)).toHaveLength(3);
    expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(3);
  });

  it("A FEELING OF POWER: nothing happens when the opponent whose turn ended has 3 or fewer", () => {
    const g = setup(1);

    expect(g.getCardInstanceIdsInZone("hand", third)).toHaveLength(2);
    expect(g.asLorcanaPlayer(third).getPendingEffects()).toHaveLength(0);
  });
});
