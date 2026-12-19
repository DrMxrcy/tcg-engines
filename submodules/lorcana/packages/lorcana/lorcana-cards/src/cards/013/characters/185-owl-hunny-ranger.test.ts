import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { owlHunnyRanger } from "./185-owl-hunny-ranger";

const hunnyFriend = createMockCharacter({
  id: "owl-hunny-ranger-hunny-friend",
  name: "Hunny Friend",
  cost: 2,
  classifications: ["Dreamborn", "Ally", "Hunny"],
});
const plainFriend = createMockCharacter({
  id: "owl-hunny-ranger-plain-friend",
  name: "Plain Friend",
  cost: 2,
  classifications: ["Storyborn", "Ally"],
});
const attacker = createMockCharacter({
  id: "owl-hunny-ranger-attacker",
  name: "Attacker",
  cost: 2,
  strength: 2,
  willpower: 5,
});

describe("Owl - Hunny Ranger", () => {
  describe("HUNNY ALLIANCE - While you have another Hunny character in play, this character gains Resist +2.", () => {
    it("has Resist +2 and takes no damage from a 2 {S} challenger while you have another Hunny character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: owlHunnyRanger, exerted: true }, hunnyFriend], deck: 2 },
        { play: [attacker], deck: 2 },
      );

      expect(testEngine.asPlayerOne().getKeywordValue(owlHunnyRanger, "Resist")).toBe(2);

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().challenge(attacker, owlHunnyRanger)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(owlHunnyRanger)).toBe("play");
      expect(testEngine.asPlayerOne().getDamage(owlHunnyRanger)).toBe(0);
    });

    it("does not count itself as the other Hunny character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: owlHunnyRanger, exerted: true }, plainFriend], deck: 2 },
        { play: [attacker], deck: 2 },
      );

      expect(testEngine.asPlayerOne().hasKeyword(owlHunnyRanger, "Resist")).toBe(false);

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().challenge(attacker, owlHunnyRanger)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(owlHunnyRanger)).toBe("discard");
    });

    it("does not count an opponent's Hunny character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [owlHunnyRanger], deck: 2 },
        { play: [hunnyFriend], deck: 2 },
      );

      expect(testEngine.asPlayerOne().hasKeyword(owlHunnyRanger, "Resist")).toBe(false);
    });
  });
});
