import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { itsGonnaBeGreat } from "./138-its-gonna-be-great";

const exertedAlly = createMockCharacter({
  id: "gonna-be-great-exerted-ally",
  name: "Exerted Ally",
  cost: 2,
  strength: 3,
  willpower: 3,
});

const defender = createMockCharacter({
  id: "gonna-be-great-defender",
  name: "Defender",
  cost: 2,
  strength: 1,
  willpower: 2,
});

describe("It's Gonna Be Great!", () => {
  describe("Ready chosen character. They can't quest for the rest of this turn.", () => {
    it("readies the chosen character, which can challenge but can't quest this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [itsGonnaBeGreat],
          inkwell: itsGonnaBeGreat.cost,
          play: [{ card: exertedAlly, exerted: true, isDrying: false }],
          deck: 2,
        },
        { play: [{ card: defender, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(itsGonnaBeGreat, { targets: [exertedAlly] }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().isExerted(exertedAlly)).toBe(false);
      expect(testEngine.asPlayerOne().quest(exertedAlly)).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().challenge(exertedAlly, defender)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(defender)).toBe("discard");
    });

    it("the character can quest again on your next turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [itsGonnaBeGreat],
          inkwell: itsGonnaBeGreat.cost,
          play: [{ card: exertedAlly, exerted: true, isDrying: false }],
          deck: 2,
        },
        { deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(itsGonnaBeGreat, { targets: [exertedAlly] }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().quest(exertedAlly)).toBeSuccessfulCommand();
    });
  });
});
