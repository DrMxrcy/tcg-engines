import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { grandmaWuFierceRedPanda } from "./120-grandma-wu-fierce-red-panda";
import { grandmaWuWiseGrandmother } from "./053-grandma-wu-wise-grandmother";

const otherCharacter = createMockCharacter({
  id: "grandma-wu-wise-other",
  name: "Other Character",
  cost: 2,
});
const otherGrandmaWu = createMockCharacter({
  id: "grandma-wu-wise-other-base",
  name: "Grandma Wu",
  cost: 2,
});

describe("Grandma Wu - Wise Grandmother", () => {
  describe("ANCESTRAL UNDERSTANDING - When you shift a character on top of this character, gain 1 lore.", () => {
    it("gains 1 lore when you shift a character on top of her", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [grandmaWuFierceRedPanda],
        play: [grandmaWuWiseGrandmother],
        inkwell: 4,
        deck: 2,
      });

      const shiftTarget = testEngine.findCardInstanceId(
        grandmaWuWiseGrandmother,
        "play",
        PLAYER_ONE,
      );
      expect(
        testEngine.asPlayerOne().playCard(grandmaWuFierceRedPanda, {
          cost: { cost: "shift", shiftTarget },
        }),
      ).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(testEngine.asPlayerOne().resolveOnlyBag()).toBeSuccessfulCommand();
      }

      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
    });

    it("does not gain lore when a character is shifted onto another character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [grandmaWuFierceRedPanda],
        play: [grandmaWuWiseGrandmother, otherGrandmaWu],
        inkwell: 4,
        deck: 2,
      });

      const shiftTarget = testEngine.findCardInstanceId(otherGrandmaWu, "play", PLAYER_ONE);
      expect(
        testEngine.asPlayerOne().playCard(grandmaWuFierceRedPanda, {
          cost: { cost: "shift", shiftTarget },
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });

    it("does not gain lore when you play a character normally", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [otherCharacter],
        play: [grandmaWuWiseGrandmother],
        inkwell: otherCharacter.cost,
        deck: 2,
      });

      expect(testEngine.asPlayerOne().playCard(otherCharacter)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });
  });
});
