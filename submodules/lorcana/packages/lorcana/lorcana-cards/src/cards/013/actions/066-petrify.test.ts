import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { petrify } from "./066-petrify";

const opposing = createMockCharacter({ id: "petrify-opposing", name: "Opposing", cost: 2 });
const mine = createMockCharacter({ id: "petrify-mine", name: "Mine", cost: 2 });

describe("Petrify", () => {
  describe("Exert chosen opposing character.", () => {
    it("exerts the chosen opposing character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [petrify], inkwell: petrify.cost, deck: 2 },
        { play: [opposing], deck: 2 },
      );

      expect(testEngine.asPlayerTwo().isExerted(opposing)).toBe(false);
      expect(
        testEngine.asPlayerOne().playCard(petrify, { targets: [opposing] }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().isExerted(opposing)).toBe(true);
    });

    it("cannot exert your own character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [petrify], inkwell: petrify.cost, play: [mine], deck: 2 },
        { play: [opposing], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(petrify, { targets: [mine] }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().isExerted(mine)).toBe(false);
    });
  });
});
