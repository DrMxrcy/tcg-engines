import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { lefouOpportunisticFlunky } from "./181-lefou-opportunistic-flunky";

const attacker = createMockCharacter({
  id: "lefou-opportunistic-flunky-attacker",
  name: "Attacker",
  cost: 3,
  strength: 4,
  willpower: 5,
});
const weakAttacker = createMockCharacter({
  id: "lefou-opportunistic-flunky-weak-attacker",
  name: "Weak Attacker",
  cost: 1,
  strength: 1,
  willpower: 1,
});
const victim = createMockCharacter({
  id: "lefou-opportunistic-flunky-victim",
  name: "Victim",
  cost: 2,
  strength: 4,
  willpower: 2,
});

describe("LeFou - Opportunistic Flunky", () => {
  describe("I LEARNED FROM THE BEST - During your turn, you may play this character for free if an opposing character was banished in a challenge this turn.", () => {
    it("can be played for free after an opposing character was banished in a challenge this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [lefouOpportunisticFlunky],
          inkwell: 0,
          play: [{ card: attacker, isDrying: false }],
          deck: 2,
        },
        { play: [{ card: victim, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().challenge(attacker, victim)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(victim)).toBe("discard");

      expect(testEngine.asPlayerOne().playCard(lefouOpportunisticFlunky)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(lefouOpportunisticFlunky)).toBe("play");
    });

    it("cannot be played for free when no opposing character was banished in a challenge", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [lefouOpportunisticFlunky], inkwell: 0, deck: 2 },
        { play: [victim], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(lefouOpportunisticFlunky),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(lefouOpportunisticFlunky)).toBe("hand");
    });

    it("cannot be played for free when only your own character was banished in a challenge", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [lefouOpportunisticFlunky],
          inkwell: 0,
          play: [{ card: weakAttacker, isDrying: false }],
          deck: 2,
        },
        { play: [{ card: victim, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().challenge(weakAttacker, victim)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(weakAttacker)).toBe("discard");
      expect(testEngine.asPlayerTwo().getCardZone(victim)).toBe("play");

      expect(
        testEngine.asPlayerOne().playCard(lefouOpportunisticFlunky),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(lefouOpportunisticFlunky)).toBe("hand");
    });
  });
});
