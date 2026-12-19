import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO } from "@tcg/lorcana-engine/testing";
import { yzmaChoosyCustomer } from "./110-yzma-choosy-customer";

describe("Yzma - Choosy Customer", () => {
  describe("GET THIS RIGHT - When you play this character, each opponent loses 1 lore.", () => {
    it("makes each opponent lose 1 lore when played", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [yzmaChoosyCustomer], inkwell: yzmaChoosyCustomer.cost, lore: 2, deck: 2 },
        { lore: 3, deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(yzmaChoosyCustomer)).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(testEngine.asPlayerOne().resolveOnlyBag()).toBeSuccessfulCommand();
      }

      expect(testEngine.getLore(PLAYER_TWO)).toBe(2);
      expect(testEngine.getLore(PLAYER_ONE)).toBe(2);
    });

    it("does not reduce lore below 0", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [yzmaChoosyCustomer], inkwell: yzmaChoosyCustomer.cost, deck: 2 },
        { lore: 0, deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(yzmaChoosyCustomer)).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(testEngine.asPlayerOne().resolveOnlyBag()).toBeSuccessfulCommand();
      }

      expect(testEngine.getLore(PLAYER_TWO)).toBe(0);
    });
  });
});
