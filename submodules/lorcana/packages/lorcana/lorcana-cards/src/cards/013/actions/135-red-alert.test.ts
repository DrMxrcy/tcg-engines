import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { redAlert } from "./135-red-alert";

const monster = createMockCharacter({
  id: "red-alert-monster",
  name: "Monster Ally",
  cost: 3,
  classifications: ["Storyborn", "Monster"],
});

const nonMonster = createMockCharacter({
  id: "red-alert-non-monster",
  name: "Plain Ally",
  cost: 3,
  classifications: ["Storyborn"],
});

const weakTarget = createMockCharacter({
  id: "red-alert-weak-target",
  name: "Weak Target",
  cost: 3,
  strength: 3,
  willpower: 5,
});

const strongTarget = createMockCharacter({
  id: "red-alert-strong-target",
  name: "Strong Target",
  cost: 4,
  strength: 4,
  willpower: 5,
});

describe("Red Alert", () => {
  describe("Banish chosen character with 3 {S} or less. If you have a Monster character in play, chosen opponent loses 1 lore.", () => {
    it("banishes a character with 3 strength and the opponent loses 1 lore with a Monster in play", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [redAlert], inkwell: redAlert.cost, play: [monster], deck: 2 },
        { play: [weakTarget], lore: 3, deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(redAlert, { targets: [weakTarget] }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects({ playerTargets: PLAYER_TWO });

      expect(testEngine.asPlayerTwo().getCardZone(weakTarget)).toBe("discard");
      expect(testEngine.getLore(PLAYER_TWO)).toBe(2);
    });

    it("banishes without lore loss when you have no Monster character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [redAlert], inkwell: redAlert.cost, play: [nonMonster], deck: 2 },
        { play: [weakTarget], lore: 3, deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(redAlert, { targets: [weakTarget] }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects({ playerTargets: PLAYER_TWO });

      expect(testEngine.asPlayerTwo().getCardZone(weakTarget)).toBe("discard");
      expect(testEngine.getLore(PLAYER_TWO)).toBe(3);
    });

    it("cannot choose a character with 4 strength", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [redAlert], inkwell: redAlert.cost, play: [monster], deck: 2 },
        { play: [strongTarget], lore: 3, deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(redAlert, { targets: [strongTarget] }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(strongTarget)).toBe("play");
    });
  });
});
