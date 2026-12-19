import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { superRelocationProgram } from "./063-super-relocation-program";

const heroCharacter = createMockCharacter({
  id: "super-relocation-hero",
  name: "Hero Character",
  cost: 3,
  classifications: ["Storyborn", "Hero"],
});

const villainCharacter = createMockCharacter({
  id: "super-relocation-villain",
  name: "Villain Character",
  cost: 3,
  classifications: ["Storyborn", "Villain"],
});

const opposingHero = createMockCharacter({
  id: "super-relocation-opposing-hero",
  name: "Opposing Hero",
  cost: 3,
  classifications: ["Storyborn", "Hero"],
});

describe("Super Relocation Program", () => {
  describe("Return chosen character of yours to your hand. If you returned a Hero character this way, draw 2 cards.", () => {
    it("returns your Hero character and draws 2 cards", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [superRelocationProgram],
        inkwell: superRelocationProgram.cost,
        play: [heroCharacter],
        deck: 5,
      });

      expect(
        testEngine.asPlayerOne().playCard(superRelocationProgram, { targets: [heroCharacter] }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().getCardZone(heroCharacter)).toBe("hand");
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 3, deck: 3 });
    });

    it("returns a non-Hero character without drawing", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [superRelocationProgram],
        inkwell: superRelocationProgram.cost,
        play: [villainCharacter],
        deck: 5,
      });

      expect(
        testEngine.asPlayerOne().playCard(superRelocationProgram, { targets: [villainCharacter] }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().getCardZone(villainCharacter)).toBe("hand");
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 5 });
    });

    it("cannot return an opposing character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [superRelocationProgram],
          inkwell: superRelocationProgram.cost,
          play: [heroCharacter],
          deck: 5,
        },
        { play: [opposingHero], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(superRelocationProgram, { targets: [opposingHero] }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(opposingHero)).toBe("play");
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ deck: 5 });
    });
  });
});
