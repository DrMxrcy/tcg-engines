import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { beastsCastleOverrunByTheVine } from "./141-beasts-castle-overrun-by-the-vine";

const floodborn = createMockCharacter({
  id: "beasts-castle-vine-floodborn",
  name: "Floodborn",
  cost: 1,
  classifications: ["Floodborn"],
});
const storyborn = createMockCharacter({
  id: "beasts-castle-vine-storyborn",
  name: "Storyborn",
  cost: 1,
  classifications: ["Storyborn"],
});
const defender = createMockCharacter({
  id: "beasts-castle-vine-defender",
  name: "Defender",
  cost: 2,
  strength: 0,
  willpower: 9,
});

describe("Beast's Castle - Overrun by the Vine", () => {
  describe("IMMINENT THREAT - Your Floodborn characters gain Rush.", () => {
    it("lets a Floodborn character challenge the turn it is played", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [floodborn],
          inkwell: floodborn.cost,
          play: [beastsCastleOverrunByTheVine],
          deck: 2,
        },
        { play: [{ card: defender, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(floodborn)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().hasKeyword(floodborn, "Rush")).toBe(true);
      expect(testEngine.asPlayerOne().challenge(floodborn, defender)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getDamage(defender)).toBe(floodborn.strength);
    });

    it("does not let a non-Floodborn character challenge the turn it is played", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [storyborn],
          inkwell: storyborn.cost,
          play: [beastsCastleOverrunByTheVine],
          deck: 2,
        },
        { play: [{ card: defender, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(storyborn)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().challenge(storyborn, defender)).not.toBeSuccessfulCommand();
    });

    it("does not give Rush without the location in play", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [floodborn], inkwell: floodborn.cost, deck: 2 },
        { play: [{ card: defender, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(floodborn)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().challenge(floodborn, defender)).not.toBeSuccessfulCommand();
    });
  });
});
