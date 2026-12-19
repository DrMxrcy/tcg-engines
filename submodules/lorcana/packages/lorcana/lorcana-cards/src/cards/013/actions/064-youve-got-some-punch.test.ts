import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { youveGotSomePunch } from "./064-youve-got-some-punch";

const freshCharacter = createMockCharacter({
  id: "some-punch-fresh-character",
  name: "Fresh Character",
  cost: 1,
  strength: 1,
  willpower: 3,
});

const singer = createMockCharacter({
  id: "some-punch-singer",
  name: "Singer",
  cost: 2,
  strength: 1,
  willpower: 3,
});

const defender = createMockCharacter({
  id: "some-punch-defender",
  name: "Defender",
  cost: 3,
  strength: 1,
  willpower: 3,
});

describe("You've Got Some Punch", () => {
  describe("Chosen character gains Rush and Challenger +2 this turn.", () => {
    it("lets a character played this turn challenge with +2 strength", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [freshCharacter, youveGotSomePunch],
          inkwell: freshCharacter.cost + youveGotSomePunch.cost,
          deck: 2,
        },
        { play: [{ card: defender, exerted: true }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(freshCharacter)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().challenge(freshCharacter, defender),
      ).not.toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().playCard(youveGotSomePunch, { targets: [freshCharacter] }),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().challenge(freshCharacter, defender)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(defender)).toBe("discard");
    });

    it("can be sung, and the keywords end at the end of the turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [youveGotSomePunch],
          play: [{ card: singer, isDrying: false }, freshCharacter],
          deck: 2,
        },
        { deck: 2 },
      );

      const singerId = testEngine.findCardInstanceId(singer, "play", PLAYER_ONE);
      expect(
        testEngine.asPlayerOne().playCard(youveGotSomePunch, {
          cost: { cost: "sing", singer: singerId },
          targets: [freshCharacter],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().isExerted(singer)).toBe(true);
      expect(testEngine.asPlayerOne().hasKeyword(freshCharacter, "Rush")).toBe(true);
      expect(testEngine.asPlayerOne().getKeywordValue(freshCharacter, "Challenger")).toBe(2);

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().hasKeyword(freshCharacter, "Rush")).toBe(false);
      expect(testEngine.asPlayerOne().hasKeyword(freshCharacter, "Challenger")).toBe(false);
    });
  });
});
