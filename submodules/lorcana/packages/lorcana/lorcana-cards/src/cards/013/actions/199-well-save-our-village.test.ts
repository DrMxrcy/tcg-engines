import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { wellSaveOurVillage } from "./199-well-save-our-village";

const villager = createMockCharacter({
  id: "well-save-our-village-villager",
  name: "Villager",
  cost: 2,
  strength: 1,
  willpower: 5,
});
const village = createMockLocation({
  id: "well-save-our-village-village",
  name: "Village",
  cost: 2,
  willpower: 6,
});
const raider = createMockCharacter({
  id: "well-save-our-village-raider",
  name: "Raider",
  cost: 2,
  strength: 2,
  willpower: 9,
});
const opposing = createMockCharacter({
  id: "well-save-our-village-opposing",
  name: "Opposing",
  cost: 2,
});

describe("We'll Save Our Village", () => {
  describe("Your characters and locations gain Resist +1 until the start of your next turn.", () => {
    it("gives your characters and locations Resist +1 through the opponent's turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [wellSaveOurVillage],
          inkwell: wellSaveOurVillage.cost,
          play: [villager, village],
          deck: 3,
        },
        { play: [raider, opposing], deck: 3 },
      );

      expect(testEngine.asPlayerOne().playCard(wellSaveOurVillage)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getKeywordValue(villager, "Resist")).toBe(1);
      expect(testEngine.asPlayerOne().getKeywordValue(village, "Resist")).toBe(1);
      expect(testEngine.asPlayerTwo().hasKeyword(opposing, "Resist")).toBe(false);

      // locations can be challenged while ready: Resist +1 reduces the raider's 2 damage to 1
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getKeywordValue(villager, "Resist")).toBe(1);
      expect(testEngine.asPlayerTwo().challenge(raider, village)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getDamage(village)).toBe(1);
    });

    it("ends at the start of your next turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [wellSaveOurVillage],
          inkwell: wellSaveOurVillage.cost,
          play: [villager, village],
          deck: 3,
        },
        { deck: 3 },
      );

      expect(testEngine.asPlayerOne().playCard(wellSaveOurVillage)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().hasKeyword(villager, "Resist")).toBe(false);
      expect(testEngine.asPlayerOne().hasKeyword(village, "Resist")).toBe(false);
    });
  });
});
