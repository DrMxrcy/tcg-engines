import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { aladdinDoingHisPart } from "./085-aladdin-doing-his-part";

const opposingItem = createMockItem({
  id: "aladdin-part-opposing-item",
  name: "Opposing Item",
  cost: 2,
});

describe("Aladdin - Doing His Part", () => {
  describe("CLEAR IT OUT - When you play this character, you may pay 1 {I} to banish chosen item.", () => {
    it("pays 1 ink to banish the chosen item", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [aladdinDoingHisPart], inkwell: aladdinDoingHisPart.cost + 1, deck: 2 },
        { play: [opposingItem], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(aladdinDoingHisPart)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(aladdinDoingHisPart, {
          resolveOptional: true,
          targets: [opposingItem],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(opposingItem)).toBe("discard");
      expect(testEngine.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);
    });

    it("keeps the ink and the item when declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [aladdinDoingHisPart], inkwell: aladdinDoingHisPart.cost + 1, deck: 2 },
        { play: [opposingItem], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(aladdinDoingHisPart)).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(aladdinDoingHisPart, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(opposingItem)).toBe("play");
      expect(testEngine.asServer().getAvailableInk(PLAYER_ONE)).toBe(1);
    });

    it("cannot banish the item without 1 ink to pay", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [aladdinDoingHisPart], inkwell: aladdinDoingHisPart.cost, deck: 2 },
        { play: [opposingItem], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(aladdinDoingHisPart)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(aladdinDoingHisPart, {
          resolveOptional: true,
          targets: [opposingItem],
        }),
      ).not.toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(opposingItem)).toBe("play");
    });
  });
});
