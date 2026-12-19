import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { lexingtonSmallInStature } from "./183-lexington-small-in-stature";

const filler1 = createMockCharacter({
  id: "lexington-stature-filler-1",
  name: "Filler 1",
  cost: 1,
});
const filler2 = createMockCharacter({
  id: "lexington-stature-filler-2",
  name: "Filler 2",
  cost: 1,
});
const filler3 = createMockCharacter({
  id: "lexington-stature-filler-3",
  name: "Filler 3",
  cost: 1,
});

const evasiveDefender = createMockCharacter({
  id: "lexington-stature-evasive-defender",
  name: "Evasive Defender",
  cost: 3,
  strength: 1,
  willpower: 4,
  abilities: [
    { id: "lexington-stature-evasive-defender-evasive", type: "keyword", keyword: "Evasive" },
  ],
});

describe("Lexington - Small in Stature", () => {
  describe("Alert - This character can challenge as if they had Evasive.", () => {
    it("can challenge a character with Evasive", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: lexingtonSmallInStature, isDrying: false }], deck: 2 },
        { play: [{ card: evasiveDefender, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(lexingtonSmallInStature, evasiveDefender),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(evasiveDefender)).toBe("discard");
    });
  });

  describe("STONE BY DAY - If you have 3 or more cards in your hand, this character can't ready.", () => {
    it("stays exerted through your ready step while you have 3 cards in hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: lexingtonSmallInStature, exerted: true, isDrying: false }],
          hand: [filler1, filler2, filler3],
          deck: 5,
        },
        { deck: 5 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(lexingtonSmallInStature)).toBe(true);
    });

    it("readies normally with 2 cards in hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: lexingtonSmallInStature, exerted: true, isDrying: false }],
          hand: [filler1, filler2],
          deck: 5,
        },
        { deck: 5 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(lexingtonSmallInStature)).toBe(false);
    });
  });
});
