import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { dragonFire } from "../../001/actions/130-dragon-fire";
import { ellieFredricksenAdventurePartner } from "./149-ellie-fredricksen-adventure-partner";

const strongAttacker = createMockCharacter({
  id: "ellie-fredricksen-adventure-partner-attacker",
  name: "Strong Attacker",
  cost: 3,
  strength: 5,
  willpower: 5,
});

function challengedAndBanished() {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: ellieFredricksenAdventurePartner, exerted: true }], deck: 2 },
    { play: [strongAttacker], deck: 2 },
  );

  expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(
    testEngine.asPlayerTwo().challenge(strongAttacker, ellieFredricksenAdventurePartner),
  ).toBeSuccessfulCommand();
  expect(testEngine.asPlayerOne().getCardZone(ellieFredricksenAdventurePartner)).toBe("discard");
  expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

  return testEngine;
}

describe("Ellie Fredricksen - Adventure Partner", () => {
  describe("ALWAYS WITH YOU - When this character is banished, you may put this card into your inkwell facedown and exerted.", () => {
    it("puts this card into your inkwell facedown and exerted when you accept", () => {
      const testEngine = challengedAndBanished();

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(ellieFredricksenAdventurePartner, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(ellieFredricksenAdventurePartner)).toBe(
        "inkwell",
      );
      expect(testEngine.asPlayerOne().isExerted(ellieFredricksenAdventurePartner)).toBe(true);
      expect(testEngine.getCardPublicFaceState(ellieFredricksenAdventurePartner, "inkwell")).toBe(
        "faceDown",
      );
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ inkwell: 1, discard: 0, play: 0 });
    });

    it("leaves this card in your discard when you decline", () => {
      const testEngine = challengedAndBanished();

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(ellieFredricksenAdventurePartner, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(ellieFredricksenAdventurePartner)).toBe(
        "discard",
      );
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ inkwell: 0, discard: 1 });
    });

    it("also triggers when banished by an action, not only in a challenge", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [ellieFredricksenAdventurePartner], deck: 2 },
        { hand: [dragonFire], inkwell: dragonFire.cost, deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerTwo()
          .playCard(dragonFire, { targets: [ellieFredricksenAdventurePartner] }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(ellieFredricksenAdventurePartner)).toBe(
        "discard",
      );
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(ellieFredricksenAdventurePartner, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(ellieFredricksenAdventurePartner)).toBe(
        "inkwell",
      );
      expect(testEngine.asPlayerOne().isExerted(ellieFredricksenAdventurePartner)).toBe(true);
    });
  });
});
