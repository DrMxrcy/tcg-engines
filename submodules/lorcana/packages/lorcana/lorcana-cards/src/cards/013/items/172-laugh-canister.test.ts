import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO } from "@tcg/lorcana-engine/testing";
import { laughCanister } from "./172-laugh-canister";

describe("Laugh Canister", () => {
  describe("COPYCAT - {E} - Put the top card of your deck into your inkwell facedown and exerted. Chosen opponent may put the top card of their deck into their inkwell facedown and exerted.", () => {
    it("puts your top card into your inkwell exerted, and the opponent may do the same", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [laughCanister], inkwell: 1, deck: 3 },
        { inkwell: 1, deck: 3 },
      );

      expect(testEngine.asPlayerOne().activateAbility(laughCanister)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().isExerted(laughCanister)).toBe(true);
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ inkwell: 2, deck: 2 });
      // The new ink card is exerted, so it adds no ink this turn.
      expect(testEngine.asServer().getAvailableInk(PLAYER_ONE)).toBe(1);

      expect(
        testEngine.asPlayerTwo().resolvePendingByCard(laughCanister, { resolveOptional: true }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo()).toHaveZoneCounts({ inkwell: 2, deck: 2 });
      expect(testEngine.asServer().getAvailableInk(PLAYER_TWO)).toBe(1);
    });

    it("the opponent may decline to put a card into their inkwell", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [laughCanister], inkwell: 1, deck: 3 },
        { inkwell: 1, deck: 3 },
      );

      expect(testEngine.asPlayerOne().activateAbility(laughCanister)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().resolvePendingByCard(laughCanister, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ inkwell: 2, deck: 2 });
      expect(testEngine.asPlayerTwo()).toHaveZoneCounts({ inkwell: 1, deck: 3 });
    });
  });
});
