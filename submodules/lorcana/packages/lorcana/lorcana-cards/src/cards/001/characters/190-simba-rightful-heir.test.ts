import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { simbaRightfulHeir } from "./190-simba-rightful-heir";

const weakDefender = createMockCharacter({
  id: "simba-rightful-heir-weak",
  name: "Weak Defender",
  cost: 2,
  strength: 1,
  willpower: 2,
});
const toughDefender = createMockCharacter({
  id: "simba-rightful-heir-tough",
  name: "Tough Defender",
  cost: 2,
  strength: 1,
  willpower: 9,
});
const weakAttacker = createMockCharacter({
  id: "simba-rightful-heir-weak-attacker",
  name: "Weak Attacker",
  cost: 2,
  strength: 1,
  willpower: 2,
});

describe("Simba - Rightful Heir", () => {
  describe("I KNOW WHAT I HAVE TO DO - During your turn, whenever this character banishes another character in a challenge, you gain 1 lore.", () => {
    it("gains 1 lore when he banishes a character in a challenge during your turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: simbaRightfulHeir, isDrying: false }], deck: 2 },
        { play: [{ card: weakDefender, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(simbaRightfulHeir, weakDefender),
      ).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(testEngine.asPlayerOne().resolveOnlyBag()).toBeSuccessfulCommand();
      }

      expect(testEngine.asPlayerTwo().getCardZone(weakDefender)).toBe("discard");
      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
    });

    it("gains no lore when the challenged character survives", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: simbaRightfulHeir, isDrying: false }], deck: 2 },
        { play: [{ card: toughDefender, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(simbaRightfulHeir, toughDefender),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });

    it("gains no lore when he banishes a challenger during an opponent's turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: simbaRightfulHeir, exerted: true }], deck: 2 },
        { play: [weakAttacker], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(weakAttacker, simbaRightfulHeir),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(weakAttacker)).toBe("discard");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });
  });
});
