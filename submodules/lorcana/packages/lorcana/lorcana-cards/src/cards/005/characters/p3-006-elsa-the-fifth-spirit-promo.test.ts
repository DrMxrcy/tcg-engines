import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { elsaTheFifthSpiritP3Promo } from "./p3-006-elsa-the-fifth-spirit-promo";

const opposingCharacter = createMockCharacter({
  id: "elsa-fifth-spirit-promo-opposing",
  name: "Opposing Character",
  cost: 3,
  strength: 1,
  willpower: 2,
});

const ownCharacter = createMockCharacter({
  id: "elsa-fifth-spirit-promo-own",
  name: "Own Character",
  cost: 2,
});

describe("Elsa - The Fifth Spirit", () => {
  describe("CRYSTALLIZE - When you play this character, exert chosen opposing character.", () => {
    it("exerts the chosen opposing character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [elsaTheFifthSpiritP3Promo], inkwell: elsaTheFifthSpiritP3Promo.cost, deck: 2 },
        { play: [{ card: opposingCharacter, isDrying: false }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(elsaTheFifthSpiritP3Promo)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(elsaTheFifthSpiritP3Promo, { targets: [opposingCharacter] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().isExerted(opposingCharacter)).toBe(true);
    });

    it("with Rush, Elsa can challenge the character she just exerted", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [elsaTheFifthSpiritP3Promo], inkwell: elsaTheFifthSpiritP3Promo.cost, deck: 2 },
        { play: [{ card: opposingCharacter, isDrying: false }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(elsaTheFifthSpiritP3Promo)).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(elsaTheFifthSpiritP3Promo, { targets: [opposingCharacter] }),
      ).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().challenge(elsaTheFifthSpiritP3Promo, opposingCharacter),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(opposingCharacter)).toBe("discard");
    });

    it("cannot exert your own character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [elsaTheFifthSpiritP3Promo],
          inkwell: elsaTheFifthSpiritP3Promo.cost,
          play: [ownCharacter],
          deck: 2,
        },
        { play: [opposingCharacter], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(elsaTheFifthSpiritP3Promo)).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(elsaTheFifthSpiritP3Promo, { targets: [ownCharacter] }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().isExerted(ownCharacter)).toBe(false);
    });
  });
});
