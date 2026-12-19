import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockItem } from "@tcg/lorcana-engine/testing";
import { dugGoodBoy } from "./144-dug-good-boy";

const toy = createMockItem({ id: "dug-good-boy-toy", name: "Toy", cost: 1 });

describe("Dug - Good Boy", () => {
  describe("FETCH! - When you play this character, if you have an item in play, draw a card.", () => {
    it("draws a card when you have an item in play", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [dugGoodBoy],
        inkwell: dugGoodBoy.cost,
        play: [toy],
        deck: 3,
      });

      expect(testEngine.asPlayerOne().playCard(dugGoodBoy)).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(testEngine.asPlayerOne().resolveOnlyBag()).toBeSuccessfulCommand();
      }

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2 });
    });

    it("does not draw without an item in play", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [dugGoodBoy],
        inkwell: dugGoodBoy.cost,
        deck: 3,
      });

      expect(testEngine.asPlayerOne().playCard(dugGoodBoy)).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        testEngine.asPlayerOne().resolveOnlyBag();
      }

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 3 });
    });

    it("does not count an opponent's item", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [dugGoodBoy], inkwell: dugGoodBoy.cost, deck: 3 },
        { play: [toy], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(dugGoodBoy)).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        testEngine.asPlayerOne().resolveOnlyBag();
      }

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 3 });
    });
  });
});
