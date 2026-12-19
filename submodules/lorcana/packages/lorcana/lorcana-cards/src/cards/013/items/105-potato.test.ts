import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockItem } from "@tcg/lorcana-engine/testing";
import { potato } from "./105-potato";

const otherItem = createMockItem({ id: "potato-other-item", name: "Other Item", cost: 1 });

describe("Potato", () => {
  describe("FULL OF POTENTIAL - This item enters play exerted.", () => {
    it("enters play exerted", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [potato],
        inkwell: potato.cost,
        deck: 2,
      });

      expect(testEngine.asPlayerOne().playCard(potato)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(potato)).toBe("play");
      expect(testEngine.asPlayerOne().isExerted(potato)).toBe(true);
    });

    it("does not make other items enter play exerted", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [otherItem],
        inkwell: otherItem.cost,
        play: [potato],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().playCard(otherItem)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().isExerted(otherItem)).toBe(false);
    });
  });
});
