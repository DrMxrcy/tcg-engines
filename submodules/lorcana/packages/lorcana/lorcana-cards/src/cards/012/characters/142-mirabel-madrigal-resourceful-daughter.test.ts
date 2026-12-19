import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { mirabelMadrigalResourcefulDaughter } from "./142-mirabel-madrigal-resourceful-daughter";

const damagedCharacter = createMockCharacter({
  id: "mirabel-resourceful-damaged",
  name: "Damaged Character",
  cost: 3,
  willpower: 6,
});

describe("Mirabel Madrigal - Resourceful Daughter", () => {
  describe("THIS WILL HELP - When you play this character, remove up to 2 damage from chosen character.", () => {
    it("removes 2 damage from the chosen character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [mirabelMadrigalResourcefulDaughter],
        inkwell: mirabelMadrigalResourcefulDaughter.cost,
        play: [{ card: damagedCharacter, damage: 3 }],
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().playCard(mirabelMadrigalResourcefulDaughter),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(mirabelMadrigalResourcefulDaughter, {
          resolveOptional: true,
          targets: [damagedCharacter],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(1);
    });

    it("removes only the damage there is", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [mirabelMadrigalResourcefulDaughter],
        inkwell: mirabelMadrigalResourcefulDaughter.cost,
        play: [{ card: damagedCharacter, damage: 1 }],
        deck: 2,
      });

      expect(
        testEngine.asPlayerOne().playCard(mirabelMadrigalResourcefulDaughter),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(mirabelMadrigalResourcefulDaughter, {
          resolveOptional: true,
          targets: [damagedCharacter],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(0);
    });
  });
});
