// CR 1.3.3: "if you have more cards in your hand than each opponent" needs more cards
// than every opponent, checked as the ability resolves (CR 6.2.4).
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { yzmaTransformedKitten } from "./059-yzma-transformed-kitten";

const attacker = createMockCharacter({
  id: "yzma-tk-3p-attacker",
  name: "Opposing Attacker",
  cost: 3,
  strength: 3,
  willpower: 3,
});

// Player one keeps 3 cards; player two starts with 1 and draws 1 (2 cards).
function banishYzma(playerThreeHand: number) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: yzmaTransformedKitten, exerted: true }], hand: 3, deck: 2 },
    { play: [attacker], hand: 1, deck: 2 },
    { additionalPlayers: { player_three: { hand: playerThreeHand, deck: 2 } } },
  );
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(g.asPlayerTwo().challenge(attacker, yzmaTransformedKitten)).toBeSuccessfulCommand();
  expect(
    g.asPlayerOne().resolvePendingByCard(yzmaTransformedKitten, { resolveOptional: true }),
  ).toBeSuccessfulCommand();
  return g;
}

describe("Yzma - Transformed Kitten - three players", () => {
  it("returns to hand with more cards in hand than every opponent", () => {
    const g = banishYzma(2);

    expect(g.asPlayerOne().getCardZone(yzmaTransformedKitten)).toBe("hand");
  });

  it("stays in the discard when the second opponent has as many cards in hand", () => {
    const g = banishYzma(3);

    expect(g.asPlayerOne().getCardZone(yzmaTransformedKitten)).toBe("discard");
  });
});
