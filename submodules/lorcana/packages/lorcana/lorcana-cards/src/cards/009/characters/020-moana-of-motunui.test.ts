import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { moanaOfMotunui } from "./020-moana-of-motunui";

const exertedPrincess = createMockCharacter({
  id: "moana-test-exerted-princess",
  name: "Exerted Princess",
  cost: 2,
  willpower: 3,
  lore: 1,
  classifications: ["Storyborn", "Princess"],
});

const readyPrincess = createMockCharacter({
  id: "moana-test-ready-princess",
  name: "Ready Princess",
  cost: 2,
  willpower: 3,
  lore: 2,
  classifications: ["Storyborn", "Princess"],
});

const exertedNonPrincess = createMockCharacter({
  id: "moana-test-exerted-non-princess",
  name: "Exerted Non Princess",
  cost: 2,
  willpower: 3,
  lore: 1,
  classifications: ["Storyborn", "Hero"],
});

function setup() {
  return LorcanaMultiplayerTestEngine.createWithFixture({
    deck: 2,
    play: [
      { card: moanaOfMotunui, isDrying: false },
      { card: exertedPrincess, isDrying: false, exerted: true },
      { card: readyPrincess, isDrying: false },
      { card: exertedNonPrincess, isDrying: false, exerted: true },
    ],
  });
}

describe("Moana - Of Motunui (set 9)", () => {
  describe("WE CAN FIX IT - Whenever this character quests, you may ready your other exerted Princess characters. If you do, they can't quest for the rest of this turn.", () => {
    it("readies only the other exerted Princesses, and only those can't quest", () => {
      const testEngine = setup();

      expect(testEngine.asPlayerOne().quest(moanaOfMotunui)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(moanaOfMotunui, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(exertedPrincess)).toBe(false);
      expect(testEngine.asPlayerOne().isExerted(exertedNonPrincess)).toBe(true);
      expect(testEngine.hasRestriction(exertedPrincess, "cant-quest")).toBe(true);
      expect(testEngine.hasRestriction(readyPrincess, "cant-quest")).toBe(false);

      expect(testEngine.asPlayerOne().quest(exertedPrincess).success).toBe(false);
      const loreBefore = testEngine.asPlayerOne().getLore("player_one");
      expect(testEngine.asPlayerOne().quest(readyPrincess)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getLore("player_one")).toBe(loreBefore + 2);
    });

    it("optional: declining readies nothing and restricts nothing", () => {
      const testEngine = setup();

      expect(testEngine.asPlayerOne().quest(moanaOfMotunui)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(moanaOfMotunui, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(exertedPrincess)).toBe(true);
      expect(testEngine.hasRestriction(readyPrincess, "cant-quest")).toBe(false);
      expect(testEngine.asPlayerOne().quest(readyPrincess)).toBeSuccessfulCommand();
    });
  });
});

describe("Moana - Of Motunui — official rulings (CHORE-121)", () => {
  it("ruling: We Can Fix It readies all of your other exerted Princess characters, not a chosen subset", () => {
    const secondExertedPrincess = createMockCharacter({
      id: "moana-test-second-exerted-princess",
      name: "Second Exerted Princess",
      cost: 2,
      willpower: 3,
      lore: 1,
      classifications: ["Storyborn", "Princess"],
    });

    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      deck: 2,
      play: [
        { card: moanaOfMotunui, isDrying: false },
        { card: exertedPrincess, isDrying: false, exerted: true },
        { card: secondExertedPrincess, isDrying: false, exerted: true },
      ],
    });

    expect(testEngine.asPlayerOne().quest(moanaOfMotunui)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(moanaOfMotunui, { resolveOptional: true }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().isExerted(exertedPrincess)).toBe(false);
    expect(testEngine.asPlayerOne().isExerted(secondExertedPrincess)).toBe(false);
    expect(testEngine.hasRestriction(exertedPrincess, "cant-quest")).toBe(true);
    expect(testEngine.hasRestriction(secondExertedPrincess, "cant-quest")).toBe(true);
  });
});
