import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { mushuStealthyDragonD23 } from "./d23-012-mushu-stealthy-dragon";

const card1 = createMockCharacter({ id: "mushu-stealthy-d23-card-1", name: "Card 1", cost: 1 });
const card2 = createMockCharacter({ id: "mushu-stealthy-d23-card-2", name: "Card 2", cost: 1 });
const card3 = createMockCharacter({ id: "mushu-stealthy-d23-card-3", name: "Card 3", cost: 1 });
const card4 = createMockCharacter({ id: "mushu-stealthy-d23-card-4", name: "Card 4", cost: 1 });

describe("Mushu - Stealthy Dragon", () => {
  describe("TIP THE SCALES - Whenever this character quests, if an opponent has more cards in their hand than you, you may draw a card.", () => {
    it("draws a card when an opponent has more cards in hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: mushuStealthyDragonD23, isDrying: false }], hand: [card1], deck: 3 },
        { hand: [card2, card3], deck: 3 },
      );

      expect(testEngine.asPlayerOne().quest(mushuStealthyDragonD23)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(mushuStealthyDragonD23, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 2, deck: 2 });
    });

    it("draws nothing when declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: mushuStealthyDragonD23, isDrying: false }], hand: [card1], deck: 3 },
        { hand: [card2, card3], deck: 3 },
      );

      expect(testEngine.asPlayerOne().quest(mushuStealthyDragonD23)).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(mushuStealthyDragonD23, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 3 });
    });

    it("does not draw when hands are equal", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: mushuStealthyDragonD23, isDrying: false }],
          hand: [card1, card4],
          deck: 3,
        },
        { hand: [card2, card3], deck: 3 },
      );

      expect(testEngine.asPlayerOne().quest(mushuStealthyDragonD23)).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects({ resolveOptional: true });

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 2, deck: 3 });
    });
  });
});
