import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { lumpyHunnyDruid } from "./042-lumpy-hunny-druid";

const woundedAlly = createMockCharacter({
  id: "lumpy-hunny-druid-wounded-ally",
  name: "Wounded Ally",
  cost: 2,
  willpower: 6,
});
const opponent = createMockCharacter({
  id: "lumpy-hunny-druid-opponent",
  name: "Opposing Character",
  cost: 2,
  willpower: 6,
});

describe("Lumpy - Hunny Druid", () => {
  describe("WELCOME HEALING - When you play this character, you may move up to 2 damage from chosen character to chosen opposing character.", () => {
    it("moves 2 damage from the chosen character to the chosen opposing character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [lumpyHunnyDruid],
          inkwell: lumpyHunnyDruid.cost,
          play: [{ card: woundedAlly, damage: 3 }],
          deck: 2,
        },
        { play: [opponent], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(lumpyHunnyDruid)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(lumpyHunnyDruid, {
          resolveOptional: true,
          targets: [woundedAlly, opponent],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(woundedAlly)).toBe(1);
      expect(testEngine.asPlayerTwo().getDamage(opponent)).toBe(2);
    });

    it("moves only the damage the chosen character has when it has less than 2", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [lumpyHunnyDruid],
          inkwell: lumpyHunnyDruid.cost,
          play: [{ card: woundedAlly, damage: 1 }],
          deck: 2,
        },
        { play: [opponent], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(lumpyHunnyDruid)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(lumpyHunnyDruid, {
          resolveOptional: true,
          targets: [woundedAlly, opponent],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(woundedAlly)).toBe(0);
      expect(testEngine.asPlayerTwo().getDamage(opponent)).toBe(1);
    });

    it("moves no damage when declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [lumpyHunnyDruid],
          inkwell: lumpyHunnyDruid.cost,
          play: [{ card: woundedAlly, damage: 3 }],
          deck: 2,
        },
        { play: [opponent], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(lumpyHunnyDruid)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(lumpyHunnyDruid, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(woundedAlly)).toBe(3);
      expect(testEngine.asPlayerTwo().getDamage(opponent)).toBe(0);
    });
  });
});
