import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import { theGlassSlipper } from "../items/044-the-glass-slipper";
import { cinderellaTheRightOne } from "./015-cinderella-the-right-one";

describe("Cinderella - The Right One", () => {
  describe("IF THE SLIPPER FITS - When you play this character, you may put an item card named The Glass Slipper from your discard on the bottom of your deck to gain 3 lore.", () => {
    it("puts The Glass Slipper from your discard on the bottom of your deck and gains 3 lore", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [cinderellaTheRightOne],
        inkwell: cinderellaTheRightOne.cost,
        discard: [theGlassSlipper],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().playCard(cinderellaTheRightOne)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(cinderellaTheRightOne, {
          resolveOptional: true,
          targets: [testEngine.findCardInstanceId(theGlassSlipper, "discard", PLAYER_ONE)],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.getLore(PLAYER_ONE)).toBe(3);
      expect(testEngine.asPlayerOne().getCardZone(theGlassSlipper)).toBe("deck");
      const deck = testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE);
      // The engine stores the top card last, so the bottom card is first.
      expect(deck[0]).toBe(theGlassSlipper.id);
    });

    it("does not gain lore without The Glass Slipper in your discard", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [cinderellaTheRightOne],
        inkwell: cinderellaTheRightOne.cost,
        deck: 2,
      });

      expect(testEngine.asPlayerOne().playCard(cinderellaTheRightOne)).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(cinderellaTheRightOne, { resolveOptional: true });
      }

      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });

    it("does not gain lore when you decline", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [cinderellaTheRightOne],
        inkwell: cinderellaTheRightOne.cost,
        discard: [theGlassSlipper],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().playCard(cinderellaTheRightOne)).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(cinderellaTheRightOne, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
      expect(testEngine.asPlayerOne().getCardZone(theGlassSlipper)).toBe("discard");
    });
  });
});
