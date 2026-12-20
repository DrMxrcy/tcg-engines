import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { chiefBogoCallingTheShots } from "./185-chief-bogo-calling-the-shots";
import { flashRecordsSpecialist } from "./014-flash-records-specialist";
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
    it("makes your other characters valid Detective targets", () => {
      // Flash - Records Specialist: whenever he quests, you may give chosen Detective character +2 {S} this turn.
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [chiefBogoCallingTheShots, { card: flashRecordsSpecialist, isDrying: false }, ally],
          deck: 2,
        },
        { deck: 2 },
      );

      expect(testEngine.asPlayerOne().quest(flashRecordsSpecialist)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(flashRecordsSpecialist, {
          resolveOptional: true,
          targets: [ally],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardStrength(ally)).toBe(ally.strength + 2);
    });

    it("your characters are not Detectives without Chief Bogo", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: flashRecordsSpecialist, isDrying: false }, ally], deck: 2 },
        { deck: 2 },
      );

      expect(testEngine.asPlayerOne().quest(flashRecordsSpecialist)).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolvePendingByCard(flashRecordsSpecialist, {
        resolveOptional: true,
        targets: [ally],
      });

      expect(testEngine.asPlayerOne().getCardStrength(ally)).toBe(ally.strength);
    });

    it("makes your other characters Detectives for other static abilities", () => {
      // Judy Hopps - Lead Detective: during your turn, your Detective characters gain Alert and Resist +2.
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [chiefBogoCallingTheShots, judyHoppsLeadDetective, { card: ally, isDrying: false }],
          deck: 2,
        },
        { play: [{ card: sturdyDefender, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().hasKeyword(ally, "Alert")).toBe(true);
      expect(testEngine.asPlayerOne().getKeywordValue(ally, "Resist")).toBe(2);
      expect(testEngine.asPlayerOne().challenge(ally, sturdyDefender)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getDamage(ally)).toBe(1);
    });

    it("without Chief Bogo, other static abilities do not see your characters as Detectives", () => {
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
        {
          play: [chiefBogoCallingTheShots, { card: flashRecordsSpecialist, isDrying: false }],
          deck: 2,
        },
        { play: [opposingAttacker], deck: 2 },
      );

      expect(testEngine.asPlayerOne().quest(flashRecordsSpecialist)).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolvePendingByCard(flashRecordsSpecialist, {
        resolveOptional: true,
        targets: [opposingAttacker],
      });

      expect(testEngine.asPlayerTwo().getCardStrength(opposingAttacker)).toBe(
        opposingAttacker.strength,
      );
    });
  });
});
