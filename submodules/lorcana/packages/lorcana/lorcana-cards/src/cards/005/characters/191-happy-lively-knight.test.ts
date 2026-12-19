import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { happyLivelyKnight } from "./191-happy-lively-knight";

const evasiveDefender = createMockCharacter({
  id: "happy-lively-knight-evasive-defender",
  name: "Evasive Defender",
  cost: 2,
  strength: 1,
  willpower: 5,
  abilities: [{ id: "happy-evasive", type: "keyword", keyword: "Evasive" }],
});
const groundAttacker = createMockCharacter({
  id: "happy-lively-knight-ground-attacker",
  name: "Ground Attacker",
  cost: 2,
  strength: 1,
  willpower: 5,
});

describe("Happy - Lively Knight", () => {
  describe("BURST OF SPEED - During your turn, this character gains Evasive.", () => {
    it("has Evasive during your turn and can challenge an Evasive character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: happyLivelyKnight, isDrying: false }], deck: 2 },
        { play: [{ card: evasiveDefender, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().hasKeyword(happyLivelyKnight, "Evasive")).toBe(true);
      expect(testEngine.asPlayerOne().canChallenge(happyLivelyKnight, evasiveDefender)).toBe(true);
      expect(
        testEngine.asPlayerOne().challenge(happyLivelyKnight, evasiveDefender),
      ).toBeSuccessfulCommand();
    });

    it("does not have Evasive during an opponent's turn, so non-Evasive characters can challenge it", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: happyLivelyKnight, exerted: true }], deck: 2 },
        { play: [groundAttacker], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().hasKeyword(happyLivelyKnight, "Evasive")).toBe(false);
      expect(
        testEngine.asPlayerTwo().challenge(groundAttacker, happyLivelyKnight),
      ).toBeSuccessfulCommand();
    });
  });
});
