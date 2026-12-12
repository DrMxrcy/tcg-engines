import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  PLAYER_ONE,
} from "@tcg/lorcana-engine/testing";
import { annaTrustingSisterCC1Promo } from "./cc1-005-anna-trusting-sister-promo";

const elsaMock = createMockCharacter({
  id: "elsa-mock-cc1",
  name: "Elsa",
  cost: 3,
  strength: 2,
  willpower: 3,
  lore: 1,
});

describe("Anna - Trusting Sister (CC1 promo)", () => {
  describe("WE CAN DO THIS TOGETHER is optional ('you may')", () => {
    const setup = () =>
      LorcanaMultiplayerTestEngine.createWithFixture({
        play: [elsaMock],
        hand: [annaTrustingSisterCC1Promo],
        deck: 5,
        inkwell: 3,
      });

    it("accepting puts the top card of the deck into the inkwell", () => {
      const testEngine = setup();
      const inkwellBefore = testEngine.asPlayerOne().getCardsInZone("inkwell", PLAYER_ONE).count;

      expect(testEngine.asPlayerOne().playCard(annaTrustingSisterCC1Promo)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(annaTrustingSisterCC1Promo, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardsInZone("inkwell", PLAYER_ONE).count).toBe(
        inkwellBefore + 1,
      );
    });

    it("declining leaves the inkwell and the deck unchanged", () => {
      const testEngine = setup();
      const inkwellBefore = testEngine.asPlayerOne().getCardsInZone("inkwell", PLAYER_ONE).count;
      const deckBefore = testEngine.asPlayerOne().getCardsInZone("deck", PLAYER_ONE).count;

      expect(testEngine.asPlayerOne().playCard(annaTrustingSisterCC1Promo)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(annaTrustingSisterCC1Promo, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardsInZone("inkwell", PLAYER_ONE).count).toBe(
        inkwellBefore,
      );
      expect(testEngine.asPlayerOne().getCardsInZone("deck", PLAYER_ONE).count).toBe(deckBefore);
    });
  });
});
