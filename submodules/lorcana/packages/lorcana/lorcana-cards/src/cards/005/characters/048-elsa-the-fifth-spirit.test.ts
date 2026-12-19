import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { elsaTheFifthSpirit } from "./048-elsa-the-fifth-spirit";

const opposingCharacter = createMockCharacter({
  id: "elsa-fifth-spirit-opposing",
  name: "Opposing Character",
  cost: 3,
  strength: 1,
  willpower: 2,
});

const ownCharacter = createMockCharacter({
  id: "elsa-fifth-spirit-own",
  name: "Own Character",
  cost: 2,
});

describe("Elsa - The Fifth Spirit", () => {
  describe("CRYSTALLIZE - When you play this character, exert chosen opposing character.", () => {
    it("exerts the chosen opposing character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [elsaTheFifthSpirit], inkwell: elsaTheFifthSpirit.cost, deck: 2 },
        { play: [{ card: opposingCharacter, isDrying: false }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(elsaTheFifthSpirit)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(elsaTheFifthSpirit, { targets: [opposingCharacter] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().isExerted(opposingCharacter)).toBe(true);
    });

    it("with Rush, Elsa can challenge the character she just exerted", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [elsaTheFifthSpirit], inkwell: elsaTheFifthSpirit.cost, deck: 2 },
        { play: [{ card: opposingCharacter, isDrying: false }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(elsaTheFifthSpirit)).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(elsaTheFifthSpirit, { targets: [opposingCharacter] }),
      ).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().challenge(elsaTheFifthSpirit, opposingCharacter),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(opposingCharacter)).toBe("discard");
    });

    it("cannot exert your own character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [elsaTheFifthSpirit],
          inkwell: elsaTheFifthSpirit.cost,
          play: [ownCharacter],
          deck: 2,
        },
        { play: [opposingCharacter], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(elsaTheFifthSpirit)).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(elsaTheFifthSpirit, { targets: [ownCharacter] }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().isExerted(ownCharacter)).toBe(false);
    });
  });
});
