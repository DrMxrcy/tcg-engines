import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { liShangValorousGeneral } from "./112-li-shang-valorous-general";

const strongAlly = createMockCharacter({
  id: "li-shang-valorous-strong",
  name: "Strong Ally",
  cost: 4,
  strength: 4,
  lore: 1,
});
const weakAlly = createMockCharacter({
  id: "li-shang-valorous-weak",
  name: "Weak Ally",
  cost: 3,
  strength: 3,
  lore: 1,
});
const opposingStrong = createMockCharacter({
  id: "li-shang-valorous-opposing",
  name: "Opposing Strong",
  cost: 4,
  strength: 5,
  lore: 1,
});

describe("Li Shang - Valorous General", () => {
  describe("LEAD THE CHARGE - Your characters with 4 {S} or more get +1 {L}.", () => {
    it("gives +1 {L} to your characters with 4 {S} or more", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [liShangValorousGeneral, strongAlly, weakAlly], deck: 2 },
        { play: [opposingStrong], deck: 2 },
      );

      expect(testEngine.asPlayerOne().getCardLore(strongAlly)).toBe(2);
      expect(testEngine.asPlayerOne().getCardLore(weakAlly)).toBe(1);
      expect(testEngine.asPlayerOne().getCardLore(liShangValorousGeneral)).toBe(1);
      expect(testEngine.asPlayerTwo().getCardLore(opposingStrong)).toBe(1);
    });

    it("lets a 4 {S} character quest for the extra lore", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [liShangValorousGeneral, { card: strongAlly, isDrying: false }],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().quest(strongAlly)).toBeSuccessfulCommand();
      expect(testEngine.getLore(PLAYER_ONE)).toBe(2);
    });
  });
});
