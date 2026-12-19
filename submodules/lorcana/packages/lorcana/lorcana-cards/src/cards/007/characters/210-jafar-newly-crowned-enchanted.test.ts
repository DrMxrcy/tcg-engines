import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { jafarNewlyCrownedEnchanted } from "./210-jafar-newly-crowned-enchanted";

const illusion = createMockCharacter({
  id: "jafar-newly-crowned-illusion",
  name: "Test Illusion",
  cost: 2,
  strength: 1,
  willpower: 2,
  classifications: ["Dreamborn", "Illusion"],
});
const nonIllusion = createMockCharacter({
  id: "jafar-newly-crowned-non-illusion",
  name: "Test Non Illusion",
  cost: 2,
  strength: 1,
  willpower: 2,
  classifications: ["Storyborn", "Ally"],
});
const bruiser = createMockCharacter({
  id: "jafar-newly-crowned-bruiser",
  name: "Bruiser",
  cost: 4,
  strength: 5,
  willpower: 6,
});

describe("Jafar - Newly Crowned", () => {
  describe("THIS IS NOT DONE YET - During an opponent's turn, whenever one of your Illusion characters is banished, you may return that card to your hand.", () => {
    it("returns your banished Illusion character to your hand during an opponent's turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [jafarNewlyCrownedEnchanted, { card: illusion, exerted: true }], deck: 2 },
        { play: [bruiser], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().challenge(bruiser, illusion)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(jafarNewlyCrownedEnchanted, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(illusion)).toBe("hand");
    });

    it("leaves the Illusion in the discard when you decline", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [jafarNewlyCrownedEnchanted, { card: illusion, exerted: true }], deck: 2 },
        { play: [bruiser], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().challenge(bruiser, illusion)).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(jafarNewlyCrownedEnchanted, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(illusion)).toBe("discard");
    });

    it("does not trigger when a non-Illusion character is banished", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [jafarNewlyCrownedEnchanted, { card: nonIllusion, exerted: true }], deck: 2 },
        { play: [bruiser], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().challenge(bruiser, nonIllusion)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne().getCardZone(nonIllusion)).toBe("discard");
    });

    it("does not trigger when your Illusion is banished during your own turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [jafarNewlyCrownedEnchanted, { card: illusion, isDrying: false }], deck: 2 },
        { play: [{ card: bruiser, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().challenge(illusion, bruiser)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne().getCardZone(illusion)).toBe("discard");
    });
  });
});
