import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { mrsIncredibleHelenParr } from "./179-mrs-incredible-helen-parr";

const ally = createMockCharacter({
  id: "mrs-incredible-helen-parr-ally",
  name: "Ally",
  cost: 2,
  strength: 2,
  willpower: 5,
});
const defender = createMockCharacter({
  id: "mrs-incredible-helen-parr-defender",
  name: "Defender",
  cost: 2,
  strength: 0,
  willpower: 9,
});

describe("Mrs. Incredible - Helen Parr", () => {
  describe("PEP TALK - When you play this character, chosen character gains Challenger +2 this turn.", () => {
    it("gives the chosen character Challenger +2, adding 2 {S} while it challenges", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [mrsIncredibleHelenParr],
          inkwell: mrsIncredibleHelenParr.cost,
          play: [{ card: ally, isDrying: false }],
          deck: 2,
        },
        { play: [{ card: defender, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(mrsIncredibleHelenParr)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(mrsIncredibleHelenParr, { targets: [ally] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getKeywordValue(ally, "Challenger")).toBe(2);
      expect(testEngine.asPlayerOne().challenge(ally, defender)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getDamage(defender)).toBe(ally.strength + 2);
    });

    it("ends at the end of the turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [mrsIncredibleHelenParr],
          inkwell: mrsIncredibleHelenParr.cost,
          play: [ally],
          deck: 2,
        },
        { deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(mrsIncredibleHelenParr)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(mrsIncredibleHelenParr, { targets: [ally] }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().hasKeyword(ally, "Challenger")).toBe(false);
    });
  });
});
