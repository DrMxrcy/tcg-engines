import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { rayaUnstoppableForce } from "./193-raya-unstoppable-force";

const fragileDefender = createMockCharacter({
  id: "raya-unstoppable-fragile-defender",
  name: "Fragile Defender",
  cost: 3,
  strength: 1,
  willpower: 5,
});

const toughDefender = createMockCharacter({
  id: "raya-unstoppable-tough-defender",
  name: "Tough Defender",
  cost: 4,
  strength: 1,
  willpower: 6,
});

const opposingAttacker = createMockCharacter({
  id: "raya-unstoppable-opposing-attacker",
  name: "Opposing Attacker",
  cost: 3,
  strength: 4,
  willpower: 3,
});

describe("Raya - Unstoppable Force", () => {
  describe("YOU GAVE IT YOUR BEST - During your turn, whenever this character banishes another character in a challenge, you may draw a card.", () => {
    it("may draw a card when she banishes a character in a challenge on your turn", () => {
      // Challenger +2 makes her deal 5 damage while challenging.
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: rayaUnstoppableForce, isDrying: false }], hand: [], deck: 3 },
        { play: [{ card: fragileDefender, exerted: true }], deck: 3 },
      );

      expect(
        testEngine.asPlayerOne().challenge(rayaUnstoppableForce, fragileDefender),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(fragileDefender)).toBe("discard");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(rayaUnstoppableForce, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2 });
    });

    it("does not trigger when the challenged character survives", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: rayaUnstoppableForce, isDrying: false }], hand: [], deck: 3 },
        { play: [{ card: toughDefender, exerted: true }], deck: 3 },
      );

      expect(
        testEngine.asPlayerOne().challenge(rayaUnstoppableForce, toughDefender),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(toughDefender)).toBe("play");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 3 });
    });

    it("does not trigger when she banishes a challenger during an opponent's turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: rayaUnstoppableForce, exerted: true }], hand: [], deck: 3 },
        { play: [{ card: opposingAttacker, isDrying: false }], deck: 3 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(opposingAttacker, rayaUnstoppableForce),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(opposingAttacker)).toBe("discard");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 3 });
    });
  });
});
