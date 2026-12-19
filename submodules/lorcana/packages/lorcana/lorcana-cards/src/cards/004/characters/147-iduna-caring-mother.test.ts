import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { dragonFire } from "../../001/actions/130-dragon-fire";
import { idunaCaringMother } from "./147-iduna-caring-mother";

const strongAttacker = createMockCharacter({
  id: "iduna-caring-mother-attacker",
  name: "Strong Attacker",
  cost: 3,
  strength: 5,
  willpower: 5,
});

function challengedAndBanished() {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: idunaCaringMother, exerted: true }], deck: 2 },
    { play: [strongAttacker], deck: 2 },
  );

  expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(
    testEngine.asPlayerTwo().challenge(strongAttacker, idunaCaringMother),
  ).toBeSuccessfulCommand();
  expect(testEngine.asPlayerOne().getCardZone(idunaCaringMother)).toBe("discard");
  expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

  return testEngine;
}

describe("Iduna - Caring Mother", () => {
  describe("ENDURING LOVE - When this character is banished, you may put this card into your inkwell facedown and exerted.", () => {
    it("puts this card into your inkwell facedown and exerted when you accept", () => {
      const testEngine = challengedAndBanished();

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(idunaCaringMother, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(idunaCaringMother)).toBe("inkwell");
      expect(testEngine.asPlayerOne().isExerted(idunaCaringMother)).toBe(true);
      expect(testEngine.getCardPublicFaceState(idunaCaringMother, "inkwell")).toBe("faceDown");
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ inkwell: 1, discard: 0, play: 0 });
    });

    it("leaves this card in your discard when you decline", () => {
      const testEngine = challengedAndBanished();

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(idunaCaringMother, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(idunaCaringMother)).toBe("discard");
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ inkwell: 0, discard: 1 });
    });

    it("also triggers when banished by an action, not only in a challenge", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [idunaCaringMother], deck: 2 },
        { hand: [dragonFire], inkwell: dragonFire.cost, deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().playCard(dragonFire, { targets: [idunaCaringMother] }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(idunaCaringMother)).toBe("discard");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(idunaCaringMother, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(idunaCaringMother)).toBe("inkwell");
      expect(testEngine.asPlayerOne().isExerted(idunaCaringMother)).toBe(true);
    });
  });
});
