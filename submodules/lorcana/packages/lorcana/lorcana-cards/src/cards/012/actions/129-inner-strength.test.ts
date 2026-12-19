import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { innerStrength } from "./129-inner-strength";

const target = createMockCharacter({
  id: "inner-strength-target",
  name: "Target",
  cost: 2,
  strength: 2,
});

describe("Inner Strength", () => {
  describe("Chosen character gets +1 {S} this turn. Draw a card.", () => {
    it("gives the chosen character +1 strength this turn and draws a card", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [innerStrength], inkwell: innerStrength.cost, play: [target], deck: 3 },
        { deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(innerStrength, { targets: [target] }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().getCardStrength(target)).toBe(target.strength + 1);
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2 });
    });

    it("the strength bonus ends at the end of the turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [innerStrength], inkwell: innerStrength.cost, play: [target], deck: 3 },
        { deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(innerStrength, { targets: [target] }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardStrength(target)).toBe(target.strength);
    });
  });
});
