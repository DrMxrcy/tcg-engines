import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { chiefBogoCallingTheShots } from "./185-chief-bogo-calling-the-shots";
import { judyHoppsLeadDetective } from "./150-judy-hopps-lead-detective";

const sturdyDefender = createMockCharacter({
  id: "chief-bogo-sturdy-defender",
  name: "Sturdy Defender",
  cost: 3,
  strength: 3,
  willpower: 6,
});

const opposingAttacker = createMockCharacter({
  id: "chief-bogo-opposing-attacker",
  name: "Opposing Attacker",
  cost: 3,
  strength: 2,
  willpower: 6,
});

const ally = createMockCharacter({
  id: "chief-bogo-ally",
  name: "Ally",
  cost: 2,
  strength: 2,
  willpower: 5,
  classifications: ["Storyborn"],
});

describe("Chief Bogo - Calling the Shots", () => {
  describe("MY JURISDICTION - During your turn, this character can't be dealt damage.", () => {
    it("takes no damage when challenging during your turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: chiefBogoCallingTheShots, isDrying: false }], deck: 2 },
        { play: [{ card: sturdyDefender, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(chiefBogoCallingTheShots, sturdyDefender),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(chiefBogoCallingTheShots)).toBe("play");
      expect(testEngine.asPlayerOne().getDamage(chiefBogoCallingTheShots)).toBe(0);
      expect(testEngine.asPlayerTwo().getDamage(sturdyDefender)).toBe(4);
    });

    it("can be dealt damage during an opponent's turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: chiefBogoCallingTheShots, exerted: true }], deck: 2 },
        { play: [{ card: opposingAttacker, isDrying: false }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(opposingAttacker, chiefBogoCallingTheShots),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(chiefBogoCallingTheShots)).toBe("discard");
    });
  });

  describe("DEPUTIZE - Your other characters gain the Detective classification.", () => {
    it("makes your other characters Detectives for Detective-matters effects", () => {
      // Judy Hopps - Lead Detective: during your turn, your Detective characters gain Alert and Resist +2.
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [chiefBogoCallingTheShots, judyHoppsLeadDetective, { card: ally, isDrying: false }],
          deck: 2,
        },
        { play: [{ card: sturdyDefender, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().getKeywordValue(ally, "Resist")).toBe(2);
      expect(testEngine.asPlayerOne().challenge(ally, sturdyDefender)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getDamage(ally)).toBe(1);
    });

    it("does not make your characters Detectives without Chief Bogo", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [judyHoppsLeadDetective, { card: ally, isDrying: false }], deck: 2 },
        { play: [{ card: sturdyDefender, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().hasKeyword(ally, "Resist")).toBe(false);
      expect(testEngine.asPlayerOne().challenge(ally, sturdyDefender)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getDamage(ally)).toBe(3);
    });

    it("does not make opposing characters Detectives", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [chiefBogoCallingTheShots], deck: 2 },
        { play: [judyHoppsLeadDetective, { card: opposingAttacker, isDrying: false }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().hasKeyword(opposingAttacker, "Resist")).toBe(false);
    });
  });
});
