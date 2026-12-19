import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO } from "@tcg/lorcana-engine/testing";
import { thievery } from "./128-thievery";

describe("Thievery", () => {
  describe("Chosen opponent loses 1 lore. Gain 1 lore.", () => {
    it("makes the chosen opponent lose 1 lore and you gain 1 lore", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [thievery], inkwell: thievery.cost, lore: 2, deck: 2 },
        { lore: 3, deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(thievery)).toBeSuccessfulCommand();

      expect(testEngine.getLore(PLAYER_TWO)).toBe(2);
      expect(testEngine.getLore(PLAYER_ONE)).toBe(3);
    });

    it("still gains you 1 lore when the opponent has no lore", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [thievery], inkwell: thievery.cost, deck: 2 },
        { lore: 0, deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(thievery)).toBeSuccessfulCommand();

      expect(testEngine.getLore(PLAYER_TWO)).toBe(0);
      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
    });
  });
});
