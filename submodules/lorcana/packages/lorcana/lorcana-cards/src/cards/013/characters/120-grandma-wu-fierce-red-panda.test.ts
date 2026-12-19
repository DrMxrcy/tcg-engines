import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { grandmaWuFierceRedPanda } from "./120-grandma-wu-fierce-red-panda";

const defender = createMockCharacter({
  id: "grandma-wu-fierce-defender",
  name: "Defender",
  cost: 2,
  strength: 1,
  willpower: 8,
});
const grandmaWuBase = createMockCharacter({
  id: "grandma-wu-fierce-base",
  name: "Grandma Wu",
  cost: 2,
});

describe("Grandma Wu - Fierce Red Panda", () => {
  describe("INTIMIDATING CHARGE - Whenever this character challenges another character, you gain 2 lore and each opponent loses 2 lore.", () => {
    it("gains you 2 lore and makes the opponent lose 2 lore when she challenges", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: grandmaWuFierceRedPanda, isDrying: false }], deck: 2 },
        { play: [{ card: defender, exerted: true }], lore: 5, deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(grandmaWuFierceRedPanda, defender),
      ).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(testEngine.asPlayerOne().resolveOnlyBag()).toBeSuccessfulCommand();
      }

      expect(testEngine.getLore(PLAYER_ONE)).toBe(2);
      expect(testEngine.getLore(PLAYER_TWO)).toBe(3);
    });

    it("cannot make the opponent's lore go below 0", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: grandmaWuFierceRedPanda, isDrying: false }], deck: 2 },
        { play: [{ card: defender, exerted: true }], lore: 1, deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(grandmaWuFierceRedPanda, defender),
      ).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(testEngine.asPlayerOne().resolveOnlyBag()).toBeSuccessfulCommand();
      }

      expect(testEngine.getLore(PLAYER_ONE)).toBe(2);
      expect(testEngine.getLore(PLAYER_TWO)).toBe(0);
    });

    it("does not trigger when she is challenged", () => {
      const attacker = createMockCharacter({
        id: "grandma-wu-fierce-attacker",
        name: "Attacker",
        cost: 2,
        strength: 1,
        willpower: 8,
      });
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: grandmaWuFierceRedPanda, exerted: true }], lore: 3, deck: 2 },
        { play: [attacker], lore: 3, deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(attacker, grandmaWuFierceRedPanda),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.getLore(PLAYER_ONE)).toBe(3);
      expect(testEngine.getLore(PLAYER_TWO)).toBe(3);
    });
  });

  describe("Temporary Shift 4 {I}", () => {
    it("returns only this card to your hand at the end of your turn after being shifted", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [grandmaWuFierceRedPanda], play: [grandmaWuBase], inkwell: 4, deck: 2 },
        { deck: 2 },
      );

      const shiftTarget = testEngine.findCardInstanceId(grandmaWuBase, "play", PLAYER_ONE);
      expect(
        testEngine.asPlayerOne().playCard(grandmaWuFierceRedPanda, {
          cost: { cost: "shift", shiftTarget },
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(grandmaWuFierceRedPanda)).toBe("play");

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(grandmaWuFierceRedPanda)).toBe("hand");
      expect(testEngine.asPlayerOne().getCardZone(grandmaWuBase)).toBe("play");
    });
  });
});
