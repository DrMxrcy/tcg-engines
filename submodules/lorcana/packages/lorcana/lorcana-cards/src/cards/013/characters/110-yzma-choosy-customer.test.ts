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
      // No choice to make: the trigger resolves without waiting in the bag.
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);

      expect(testEngine.getLore(PLAYER_TWO)).toBe(2);
      expect(testEngine.getLore(PLAYER_ONE)).toBe(2);
    });

    it("does not reduce lore below 0", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [yzmaChoosyCustomer, yzmaChoosyCustomer],
          inkwell: yzmaChoosyCustomer.cost * 2,
          deck: 2,
        },
        { lore: 1, deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(yzmaChoosyCustomer)).toBeSuccessfulCommand();
      expect(testEngine.getLore(PLAYER_TWO)).toBe(0);

      const secondYzma = testEngine.findCardInstanceId(yzmaChoosyCustomer, "hand", PLAYER_ONE);
      expect(testEngine.asPlayerOne().playCard(secondYzma)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, play: 2 });
      expect(testEngine.getLore(PLAYER_TWO)).toBe(0);
    });
  });
});
