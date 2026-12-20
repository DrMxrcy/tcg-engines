import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { bromBonesBurlyBully } from "./127-brom-bones-burly-bully";

const weakDefender = createMockCharacter({
  id: "brom-bones-burly-bully-weak",
  name: "Weak Defender",
  cost: 2,
  strength: 2,
  willpower: 9,
});
const strongDefender = createMockCharacter({
  id: "brom-bones-burly-bully-strong",
  name: "Strong Defender",
  cost: 3,
  strength: 3,
  willpower: 9,
});

describe("Brom Bones - Burly Bully", () => {
  describe("ROUGH AND TUMBLE - Whenever this character challenges a character with 2 {S} or less, each opponent loses 1 lore.", () => {
    it("makes each opponent lose 1 lore when he challenges a character with 2 {S}", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: bromBonesBurlyBully, isDrying: false }], deck: 2 },
        { play: [{ card: weakDefender, exerted: true }], lore: 3, deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(bromBonesBurlyBully, weakDefender),
      ).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(testEngine.asPlayerOne().resolveOnlyBag()).toBeSuccessfulCommand();
      }

      expect(testEngine.getLore(PLAYER_TWO)).toBe(2);
    });

    it("does not trigger when he challenges a character with 3 {S}", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: bromBonesBurlyBully, isDrying: false }], deck: 2 },
        { play: [{ card: strongDefender, exerted: true }], lore: 3, deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(bromBonesBurlyBully, strongDefender),
      ).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        testEngine.asPlayerOne().resolveOnlyBag();
      }

      expect(testEngine.getLore(PLAYER_TWO)).toBe(3);
    });
  });
});
