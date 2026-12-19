import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { diabloObedientRaven } from "./049-diablo-obedient-raven";

const attacker = createMockCharacter({
  id: "diablo-obedient-raven-attacker",
  name: "Attacker",
  cost: 2,
  strength: 2,
  willpower: 5,
});

function banishDiablo() {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: diabloObedientRaven, exerted: true }], deck: 3 },
    { play: [attacker], deck: 2 },
  );

  expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(testEngine.asPlayerTwo().challenge(attacker, diabloObedientRaven)).toBeSuccessfulCommand();
  expect(testEngine.asPlayerOne().getCardZone(diabloObedientRaven)).toBe("discard");
  expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
  return testEngine;
}

describe("Diablo - Obedient Raven", () => {
  describe("FLY, MY PET! - When this character is banished, you may draw a card.", () => {
    it("draws a card when banished and you accept", () => {
      const testEngine = banishDiablo();

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(diabloObedientRaven, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2 });
    });

    it("draws nothing when you decline", () => {
      const testEngine = banishDiablo();

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(diabloObedientRaven, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 3 });
    });
  });
});
