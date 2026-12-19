import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { helgaSinclairToughAsNails } from "./183-helga-sinclair-tough-as-nails";

const evasiveDefender = createMockCharacter({
  id: "helga-nails-evasive-defender",
  name: "Evasive Defender",
  cost: 3,
  strength: 1,
  willpower: 3,
  abilities: [{ id: "helga-nails-evasive-defender-evasive", type: "keyword", keyword: "Evasive" }],
});

const plainAttacker = createMockCharacter({
  id: "helga-nails-plain-attacker",
  name: "Plain Attacker",
  cost: 3,
  strength: 1,
  willpower: 5,
});

describe("Helga Sinclair - Tough as Nails", () => {
  describe("QUICK REFLEXES - During your turn, this character gains Evasive.", () => {
    it("can challenge an Evasive character during your turn, dealing 3 damage with Challenger +3", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: helgaSinclairToughAsNails, isDrying: false }], deck: 2 },
        { play: [{ card: evasiveDefender, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().challenge(helgaSinclairToughAsNails, evasiveDefender),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(evasiveDefender)).toBe("discard");
    });

    it("does not have Evasive during the opponent's turn, so non-Evasive characters can challenge her", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: helgaSinclairToughAsNails, exerted: true }], deck: 2 },
        { play: [{ card: plainAttacker, isDrying: false }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().hasKeyword(helgaSinclairToughAsNails, "Evasive")).toBe(false);
      expect(
        testEngine.asPlayerTwo().challenge(plainAttacker, helgaSinclairToughAsNails),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getDamage(helgaSinclairToughAsNails)).toBe(1);
    });
  });
});
