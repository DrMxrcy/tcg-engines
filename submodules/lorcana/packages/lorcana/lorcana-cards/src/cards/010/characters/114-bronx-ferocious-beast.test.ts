import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { bronxFerociousBeast } from "./114-bronx-ferocious-beast";

const filler1 = createMockCharacter({ id: "bronx-beast-filler-1", name: "Filler 1", cost: 1 });
const filler2 = createMockCharacter({ id: "bronx-beast-filler-2", name: "Filler 2", cost: 1 });
const filler3 = createMockCharacter({ id: "bronx-beast-filler-3", name: "Filler 3", cost: 1 });

describe("Bronx - Ferocious Beast", () => {
  describe("Reckless - This character can't quest and must challenge each turn if able.", () => {
    it("cannot quest", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: bronxFerociousBeast, isDrying: false }],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().quest(bronxFerociousBeast)).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().isExerted(bronxFerociousBeast)).toBe(false);
    });
  });

  describe("STONE BY DAY - If you have 3 or more cards in your hand, this character can't ready.", () => {
    it("stays exerted through your ready step while you have 3 cards in hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: bronxFerociousBeast, exerted: true, isDrying: false }],
          hand: [filler1, filler2, filler3],
          deck: 5,
        },
        { deck: 5 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(bronxFerociousBeast)).toBe(true);
    });

    it("readies normally with 2 cards in hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: bronxFerociousBeast, exerted: true, isDrying: false }],
          hand: [filler1, filler2],
          deck: 5,
        },
        { deck: 5 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(bronxFerociousBeast)).toBe(false);
    });
  });
});
