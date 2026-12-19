import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { robinHoodCreatedByTheVine } from "./159-robin-hood-created-by-the-vine";

const floodborn = createMockCharacter({
  id: "robin-hood-vine-floodborn",
  name: "Floodborn",
  cost: 2,
  classifications: ["Floodborn"],
});
const storyborn = createMockCharacter({
  id: "robin-hood-vine-storyborn",
  name: "Storyborn",
  cost: 2,
  classifications: ["Storyborn"],
});
const opposingFloodborn = createMockCharacter({
  id: "robin-hood-vine-opposing-floodborn",
  name: "Opposing Floodborn",
  cost: 2,
  classifications: ["Floodborn"],
});
const evasiveDefender = createMockCharacter({
  id: "robin-hood-vine-evasive",
  name: "Evasive Defender",
  cost: 2,
  strength: 1,
  willpower: 9,
  abilities: [{ id: "robin-hood-vine-evasive-kw", type: "keyword", keyword: "Evasive" }],
});

describe("Robin Hood - Created by the Vine", () => {
  describe("KEEN-EYED - Your Floodborn characters gain Alert.", () => {
    it("lets your Floodborn characters challenge Evasive characters", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [robinHoodCreatedByTheVine, { card: floodborn, isDrying: false }], deck: 2 },
        { play: [{ card: evasiveDefender, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().hasKeyword(floodborn, "Alert")).toBe(true);
      expect(
        testEngine.asPlayerOne().challenge(floodborn, evasiveDefender),
      ).toBeSuccessfulCommand();
    });

    it("applies to Robin Hood himself, a Floodborn character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: robinHoodCreatedByTheVine, isDrying: false }], deck: 2 },
        { play: [{ card: evasiveDefender, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().canChallenge(robinHoodCreatedByTheVine, evasiveDefender),
      ).toBe(true);
    });

    it("does not affect your non-Floodborn characters or opposing Floodborn characters", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [robinHoodCreatedByTheVine, { card: storyborn, isDrying: false }], deck: 2 },
        { play: [{ card: evasiveDefender, exerted: true }, opposingFloodborn], deck: 2 },
      );

      expect(testEngine.asPlayerOne().canChallenge(storyborn, evasiveDefender)).toBe(false);
      expect(testEngine.asPlayerTwo().hasKeyword(opposingFloodborn, "Alert")).toBe(false);
    });
  });
});
