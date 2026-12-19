import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { mickeyMouseExperiencedTraveler } from "./052-mickey-mouse-experienced-traveler";

const newCharacter = createMockCharacter({
  id: "mickey-traveler-new-character",
  name: "New Character",
  cost: 1,
});
const newItem = createMockItem({ id: "mickey-traveler-new-item", name: "New Item", cost: 1 });

describe("Mickey Mouse - Experienced Traveler", () => {
  describe("LIGHTING THE WAY - Whenever this character quests, if you played another character this turn, you may draw a card.", () => {
    it("draws a card when you played another character this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: mickeyMouseExperiencedTraveler, isDrying: false }],
        hand: [newCharacter],
        inkwell: newCharacter.cost,
        deck: 3,
      });

      expect(testEngine.asPlayerOne().playCard(newCharacter)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().quest(mickeyMouseExperiencedTraveler),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(mickeyMouseExperiencedTraveler, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2 });
    });

    it("does not draw when you played no character this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: mickeyMouseExperiencedTraveler, isDrying: false }],
        hand: [],
        deck: 3,
      });

      expect(
        testEngine.asPlayerOne().quest(mickeyMouseExperiencedTraveler),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects({ resolveOptional: true });

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 3 });
    });

    it("does not draw when you only played an item this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: mickeyMouseExperiencedTraveler, isDrying: false }],
        hand: [newItem],
        inkwell: newItem.cost,
        deck: 3,
      });

      expect(testEngine.asPlayerOne().playCard(newItem)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().quest(mickeyMouseExperiencedTraveler),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects({ resolveOptional: true });

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 3 });
    });
  });
});
