import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { hotPotato } from "./195-hot-potato";

const target = createMockCharacter({
  id: "hot-potato-target",
  name: "Target",
  cost: 3,
  willpower: 5,
});

const targetItem = createMockItem({ id: "hot-potato-item", name: "Target Item", cost: 2 });

describe("Hot Potato", () => {
  describe("Choose one: - Deal 2 damage to chosen character. - Banish chosen item.", () => {
    it("deals 2 damage to the chosen character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [hotPotato], inkwell: hotPotato.cost, deck: 2 },
        { play: [target, targetItem], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCardWithChoice(hotPotato, 0, { targets: [target] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getDamage(target)).toBe(2);
      expect(testEngine.asPlayerTwo().getCardZone(targetItem)).toBe("play");
    });

    it("banishes the chosen item", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [hotPotato], inkwell: hotPotato.cost, deck: 2 },
        { play: [target, targetItem], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCardWithChoice(hotPotato, 1, { targets: [targetItem] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(targetItem)).toBe("discard");
      expect(testEngine.asPlayerTwo().getDamage(target)).toBe(0);
    });
  });
});
