import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { shift } from "../../../helpers/abilities/shift";
import { honeyLemonChemistryWhiz } from "./169-honey-lemon-chemistry-whiz";

const shiftBase = createMockCharacter({
  id: "honey-lemon-shift-base",
  name: "Shifty",
  cost: 2,
  classifications: ["Storyborn"],
});

const floodbornShifter = createMockCharacter({
  id: "honey-lemon-floodborn-shifter",
  name: "Shifty",
  version: "Floodborn Form",
  cost: 5,
  classifications: ["Floodborn"],
  abilities: [shift(2)],
});

const storybornShifter = createMockCharacter({
  id: "honey-lemon-storyborn-shifter",
  name: "Shifty",
  version: "Storyborn Form",
  cost: 5,
  classifications: ["Storyborn"],
  abilities: [shift(2)],
});

const damagedCharacter = createMockCharacter({
  id: "honey-lemon-damaged",
  name: "Damaged Character",
  cost: 3,
  willpower: 6,
});

describe("Honey Lemon - Chemistry Whiz", () => {
  describe("PRETTY GREAT, HUH? - Whenever you play a Floodborn character, if you used Shift to play them, you may remove up to 2 damage from chosen character.", () => {
    it("removes up to 2 damage when you shift a Floodborn character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [honeyLemonChemistryWhiz, shiftBase, { card: damagedCharacter, damage: 3 }],
        hand: [floodbornShifter],
        inkwell: 2,
        deck: 2,
      });

      const shiftTarget = testEngine.findCardInstanceId(shiftBase, "play", PLAYER_ONE);
      expect(
        testEngine
          .asPlayerOne()
          .playCard(floodbornShifter, { cost: { cost: "shift", shiftTarget } }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(honeyLemonChemistryWhiz, {
          resolveOptional: true,
          targets: [damagedCharacter],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(1);
    });

    it("does not trigger when a Floodborn character is played without Shift", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [honeyLemonChemistryWhiz, { card: damagedCharacter, damage: 3 }],
        hand: [floodbornShifter],
        inkwell: floodbornShifter.cost,
        deck: 2,
      });

      expect(testEngine.asPlayerOne().playCard(floodbornShifter)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(3);
    });

    it("does not trigger when a non-Floodborn character is shifted", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [honeyLemonChemistryWhiz, shiftBase, { card: damagedCharacter, damage: 3 }],
        hand: [storybornShifter],
        inkwell: 2,
        deck: 2,
      });

      const shiftTarget = testEngine.findCardInstanceId(shiftBase, "play", PLAYER_ONE);
      expect(
        testEngine
          .asPlayerOne()
          .playCard(storybornShifter, { cost: { cost: "shift", shiftTarget } }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne().getDamage(damagedCharacter)).toBe(3);
    });
  });
});
