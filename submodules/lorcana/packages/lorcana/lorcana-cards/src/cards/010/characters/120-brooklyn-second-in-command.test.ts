import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { brooklynSecondInCommand } from "./120-brooklyn-second-in-command";

const filler1 = createMockCharacter({ id: "brooklyn-second-filler-1", name: "Filler 1", cost: 1 });
const filler2 = createMockCharacter({ id: "brooklyn-second-filler-2", name: "Filler 2", cost: 1 });
const filler3 = createMockCharacter({ id: "brooklyn-second-filler-3", name: "Filler 3", cost: 1 });

const plainAttacker = createMockCharacter({
  id: "brooklyn-second-plain-attacker",
  name: "Plain Attacker",
  cost: 3,
  strength: 3,
  willpower: 5,
});

const evasiveAttacker = createMockCharacter({
  id: "brooklyn-second-evasive-attacker",
  name: "Evasive Attacker",
  cost: 3,
  strength: 3,
  willpower: 5,
  abilities: [
    { id: "brooklyn-second-evasive-attacker-evasive", type: "keyword", keyword: "Evasive" },
  ],
});

describe("Brooklyn - Second in Command", () => {
  describe("Evasive - Only characters with Evasive can challenge this character.", () => {
    it("cannot be challenged by a character without Evasive", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: brooklynSecondInCommand, exerted: true }], deck: 2 },
        { play: [{ card: plainAttacker, isDrying: false }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(plainAttacker, brooklynSecondInCommand),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(brooklynSecondInCommand)).toBe("play");
    });

    it("can be challenged by a character with Evasive", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: brooklynSecondInCommand, exerted: true }], deck: 2 },
        { play: [{ card: evasiveAttacker, isDrying: false }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(evasiveAttacker, brooklynSecondInCommand),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(brooklynSecondInCommand)).toBe("discard");
    });
  });

  describe("STONE BY DAY - If you have 3 or more cards in your hand, this character can't ready.", () => {
    it("stays exerted through your ready step while you have 3 cards in hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: brooklynSecondInCommand, exerted: true, isDrying: false }],
          hand: [filler1, filler2, filler3],
          deck: 5,
        },
        { deck: 5 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(brooklynSecondInCommand)).toBe(true);
    });

    it("readies normally with 2 cards in hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: brooklynSecondInCommand, exerted: true, isDrying: false }],
          hand: [filler1, filler2],
          deck: 5,
        },
        { deck: 5 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(brooklynSecondInCommand)).toBe(false);
    });
  });
});
