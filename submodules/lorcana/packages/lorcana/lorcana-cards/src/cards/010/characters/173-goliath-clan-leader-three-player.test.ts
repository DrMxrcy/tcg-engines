// "At the end of each player's turn, if they have more than 2 cards in their
// hand, they choose and discard cards until they have 2": "they" is the player
// whose turn ended. Three players: the turn that ends is player three's, while
// player two is the first opponent in seat order.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { goliathClanLeader } from "./173-goliath-clan-leader";

const third = "player_three";

// Player one keeps 2 cards (no effect at its own end); player two holds 1 and
// draws 1 (2 at its end); player three holds 4 and draws 1.
function endPlayerThreeTurn(playerThreeHand: number) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [goliathClanLeader], hand: 2, deck: 10 },
    { hand: 1, deck: 10 },
    { additionalPlayers: { [third]: { hand: playerThreeHand, deck: 10 } } },
  );
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  resolveBag(g);
  expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  resolveBag(g);
  expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(2);
  expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();
  resolveBag(g);
  return g;
}

// End-of-turn triggers wait in player one's bag until resolved.
function resolveBag(g: LorcanaMultiplayerTestEngine) {
  while (g.asPlayerOne().getBagCount() > 0) {
    expect(g.asPlayerOne().resolvePendingByCard(goliathClanLeader)).toBeSuccessfulCommand();
  }
}

describe("Goliath - Clan Leader - three players", () => {
  it("DUSK TO DAWN: the player whose turn ended discards down to 2", () => {
    const g = endPlayerThreeTurn(4);
    const hand = g.getCardInstanceIdsInZone("hand", third);
    expect(hand).toHaveLength(5);

    expect(
      g.asLorcanaPlayer(third).resolveNextPending({ targets: hand.slice(0, 3) }),
    ).toBeSuccessfulCommand();

    expect(g.getCardInstanceIdsInZone("hand", third)).toHaveLength(2);
    expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(2);
  });

  it("DUSK TO DAWN: the player whose turn ended draws up to 2", () => {
    const g = endPlayerThreeTurn(0);

    expect(g.getCardInstanceIdsInZone("hand", third)).toHaveLength(2);
    expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(2);
  });
});
