import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { dragonFire } from "../../001/actions/130-dragon-fire";
import { ichabodCraneScaredOutOfHisMind } from "./152-ichabod-crane-scared-out-of-his-mind";

const strongAttacker = createMockCharacter({
  id: "ichabod-crane-scared-attacker",
  name: "Strong Attacker",
  cost: 3,
  strength: 5,
  willpower: 5,
});

function challengedAndBanished() {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: ichabodCraneScaredOutOfHisMind, exerted: true }], deck: 2 },
    { play: [strongAttacker], deck: 2 },
  );

  expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(
    testEngine.asPlayerTwo().challenge(strongAttacker, ichabodCraneScaredOutOfHisMind),
  ).toBeSuccessfulCommand();
  expect(testEngine.asPlayerOne().getCardZone(ichabodCraneScaredOutOfHisMind)).toBe("discard");
  expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

  return testEngine;
}

describe("Ichabod Crane - Scared Out of His Mind", () => {
  describe("CHILLING TALE - When this character is banished, you may put this card into your inkwell facedown and exerted.", () => {
    it("puts this card into your inkwell facedown and exerted when you accept", () => {
      const testEngine = challengedAndBanished();

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(ichabodCraneScaredOutOfHisMind, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(ichabodCraneScaredOutOfHisMind)).toBe("inkwell");
      expect(testEngine.asPlayerOne().isExerted(ichabodCraneScaredOutOfHisMind)).toBe(true);
      expect(testEngine.getCardPublicFaceState(ichabodCraneScaredOutOfHisMind, "inkwell")).toBe(
        "faceDown",
      );
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ inkwell: 1, discard: 0, play: 0 });
    });

    it("leaves this card in your discard when you decline", () => {
      const testEngine = challengedAndBanished();

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(ichabodCraneScaredOutOfHisMind, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(ichabodCraneScaredOutOfHisMind)).toBe("discard");
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ inkwell: 0, discard: 1 });
    });

    it("also triggers when banished by an action, not only in a challenge", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [ichabodCraneScaredOutOfHisMind], deck: 2 },
        { hand: [dragonFire], inkwell: dragonFire.cost, deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerTwo()
          .playCard(dragonFire, { targets: [ichabodCraneScaredOutOfHisMind] }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(ichabodCraneScaredOutOfHisMind)).toBe("discard");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(ichabodCraneScaredOutOfHisMind, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(ichabodCraneScaredOutOfHisMind)).toBe("inkwell");
      expect(testEngine.asPlayerOne().isExerted(ichabodCraneScaredOutOfHisMind)).toBe(true);
    });
  });
});
