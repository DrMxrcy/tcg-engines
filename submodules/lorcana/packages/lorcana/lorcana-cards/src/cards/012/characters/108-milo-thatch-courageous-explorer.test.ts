import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockAction } from "@tcg/lorcana-engine/testing";
import { miloThatchCourageousExplorer } from "./108-milo-thatch-courageous-explorer";

const firstAction = createMockAction({
  id: "milo-thatch-courageous-first-action",
  name: "First Action",
  cost: 0,
});
const secondAction = createMockAction({
  id: "milo-thatch-courageous-second-action",
  name: "Second Action",
  cost: 0,
});

describe("Milo Thatch - Courageous Explorer", () => {
  describe("FASCINATING DISCOVERY - During your turn, if 2 or more cards were put into your discard this turn, this character gets +1 {L}.", () => {
    it("gets +1 {L} once 2 cards were put into your discard this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [miloThatchCourageousExplorer],
        hand: [firstAction, secondAction],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().getCardLore(miloThatchCourageousExplorer)).toBe(1);

      expect(testEngine.asPlayerOne().playCard(firstAction)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(firstAction)).toBe("discard");
      expect(testEngine.asPlayerOne().getCardLore(miloThatchCourageousExplorer)).toBe(1);

      expect(testEngine.asPlayerOne().playCard(secondAction)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardLore(miloThatchCourageousExplorer)).toBe(2);
    });

    it("loses the bonus on the opponent's turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [miloThatchCourageousExplorer], hand: [firstAction, secondAction], deck: 2 },
        { deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(firstAction)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().playCard(secondAction)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardLore(miloThatchCourageousExplorer)).toBe(2);

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardLore(miloThatchCourageousExplorer)).toBe(1);
    });
  });
});
