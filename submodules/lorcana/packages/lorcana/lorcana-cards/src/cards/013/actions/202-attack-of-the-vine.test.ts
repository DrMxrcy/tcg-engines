import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { attackOfTheVine } from "./202-attack-of-the-vine";

const floodborn = createMockCharacter({
  id: "attack-of-the-vine-floodborn",
  name: "Test Floodborn",
  cost: 3,
  strength: 2,
  willpower: 5,
  classifications: ["Floodborn", "Villain"],
});
const storyborn = createMockCharacter({
  id: "attack-of-the-vine-storyborn",
  name: "Test Storyborn",
  cost: 3,
  strength: 2,
  willpower: 5,
  classifications: ["Storyborn", "Hero"],
});
const opposingFloodborn = createMockCharacter({
  id: "attack-of-the-vine-opposing-floodborn",
  name: "Opposing Floodborn",
  cost: 3,
  strength: 3,
  willpower: 5,
  classifications: ["Floodborn"],
});
const readyDefender = createMockCharacter({
  id: "attack-of-the-vine-ready-defender",
  name: "Ready Defender",
  cost: 3,
  strength: 3,
  willpower: 5,
});

describe("Attack of the Vine!", () => {
  describe("Your Floodborn characters gain Resist +2 and can challenge ready characters this turn.", () => {
    it("lets your Floodborn characters challenge a ready character with Resist +2", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [attackOfTheVine],
          inkwell: attackOfTheVine.cost,
          play: [{ card: floodborn, isDrying: false }],
          deck: 2,
        },
        { play: [readyDefender], deck: 2 },
      );

      expect(testEngine.asPlayerOne().canChallenge(floodborn, readyDefender)).toBe(false);
      expect(testEngine.asPlayerOne().playCard(attackOfTheVine)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getKeywordValue(floodborn, "Resist")).toBe(2);
      expect(testEngine.asPlayerOne().canChallenge(floodborn, readyDefender)).toBe(true);
      expect(testEngine.asPlayerOne().challenge(floodborn, readyDefender)).toBeSuccessfulCommand();

      // 3 strength defender minus Resist +2
      expect(testEngine.asPlayerOne().getDamage(floodborn)).toBe(1);
      expect(testEngine.asPlayerTwo().getDamage(readyDefender)).toBe(2);
    });

    it("does not affect your non-Floodborn characters or opposing Floodborn characters", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [attackOfTheVine],
          inkwell: attackOfTheVine.cost,
          play: [{ card: storyborn, isDrying: false }],
          deck: 2,
        },
        { play: [opposingFloodborn, readyDefender], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(attackOfTheVine)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().hasKeyword(storyborn, "Resist")).toBe(false);
      expect(testEngine.asPlayerOne().canChallenge(storyborn, readyDefender)).toBe(false);
      expect(testEngine.asPlayerTwo().hasKeyword(opposingFloodborn, "Resist")).toBe(false);
    });

    it("ends at the end of the turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [attackOfTheVine],
          inkwell: attackOfTheVine.cost,
          play: [{ card: floodborn, isDrying: false }],
          deck: 2,
        },
        { play: [readyDefender], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(attackOfTheVine)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().hasKeyword(floodborn, "Resist")).toBe(false);
      expect(testEngine.asPlayerOne().canChallenge(floodborn, readyDefender)).toBe(false);
    });
  });
});
