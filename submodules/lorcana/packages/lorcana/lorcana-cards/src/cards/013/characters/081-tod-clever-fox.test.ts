import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { todCleverFox } from "./081-tod-clever-fox";

const drawOne = createMockCharacter({ id: "tod-clever-fox-draw-one", name: "Draw One", cost: 1 });
const drawTwo = createMockCharacter({ id: "tod-clever-fox-draw-two", name: "Draw Two", cost: 1 });

describe("Tod - Clever Fox", () => {
  describe("PROBLEM SOLVING - When you play this character, draw 2 cards, then choose and discard a card.", () => {
    it("draws 2 cards, then discards the chosen card", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [todCleverFox],
        inkwell: todCleverFox.cost,
        deck: [drawOne, drawTwo],
      });

      expect(testEngine.asPlayerOne().playCard(todCleverFox)).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(testEngine.asPlayerOne().resolveOnlyBag()).toBeSuccessfulCommand();
      }
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 2, deck: 0 });

      expect(
        testEngine
          .asPlayerOne()
          .resolveNextPending({
            targets: [testEngine.findCardInstanceId(drawOne, "hand", PLAYER_ONE)],
          }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(drawOne)).toBe("discard");
      expect(testEngine.asPlayerOne().getCardZone(drawTwo)).toBe("hand");
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, discard: 1, play: 1 });
    });
  });
});
