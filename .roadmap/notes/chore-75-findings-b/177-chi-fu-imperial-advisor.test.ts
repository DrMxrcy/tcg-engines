import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
} from "@tcg/lorcana-engine/testing";
import { chifuImperialAdvisor } from "./177-chi-fu-imperial-advisor";

describe("Chi-Fu - Imperial Advisor", () => {
  describe("OVERLY CAUTIOUS - While this character has no damage, he gets +2 {L}.", () => {
    it("gets +2 {L} while he has no damage", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [chifuImperialAdvisor],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().getCardLore(chifuImperialAdvisor)).toBe(
        chifuImperialAdvisor.lore + 2,
      );
    });

    it("has base {L} while damaged", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: chifuImperialAdvisor, damage: 1 }],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().getCardLore(chifuImperialAdvisor)).toBe(
        chifuImperialAdvisor.lore,
      );
    });

    it("quests for 1 lore while damaged", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: chifuImperialAdvisor, damage: 1, isDrying: false }],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().quest(chifuImperialAdvisor)).toBeSuccessfulCommand();
      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
    });
  });
});
