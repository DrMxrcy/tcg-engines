import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { marchingOffToBattle } from "./129-marching-off-to-battle";

// Handoff 3 "checked, no action" extra. "If a character was banished this turn, draw
// 2 cards." Any character counts, including your own attacker banished in a
// challenge (CR 4.6.6.2 challenge damage, CR 1.8.1.4 banish on lethal damage).
const weakAttacker = createMockCharacter({
  id: "marching-weak-attacker",
  name: "Weak Attacker",
  cost: 1,
  strength: 1,
  willpower: 1,
});
const toughDefender = createMockCharacter({
  id: "marching-tough-defender",
  name: "Tough Defender",
  cost: 4,
  strength: 3,
  willpower: 6,
});
const deckCard = createMockCharacter({ id: "marching-deck-card", name: "Deck Card", cost: 1 });

describe("Marching Off to Battle - your own character banished in a challenge", () => {
  it("draws 2 after your attacker is banished by challenge damage", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [marchingOffToBattle],
        inkwell: marchingOffToBattle.cost,
        play: [{ card: weakAttacker, isDrying: false }],
        deck: [deckCard, deckCard, deckCard],
      },
      { play: [{ card: toughDefender, exerted: true }], deck: 3 },
    );

    expect(g.asPlayerOne().challenge(weakAttacker, toughDefender)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(weakAttacker)).toBe("discard");
    expect(g.asPlayerTwo().getCardZone(toughDefender)).toBe("play");

    expect(g.asPlayerOne().playCard(marchingOffToBattle)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getZonesCardCount().hand).toBe(2);
  });
});
