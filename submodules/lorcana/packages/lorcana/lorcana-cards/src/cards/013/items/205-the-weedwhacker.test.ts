import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { theWeedwhacker } from "./205-the-weedwhacker";

const ally = createMockCharacter({
  id: "weedwhacker-ally",
  name: "Ally",
  cost: 2,
  strength: 2,
  willpower: 5,
});

const exertedDefender = createMockCharacter({
  id: "weedwhacker-defender",
  name: "Defender",
  cost: 3,
  strength: 1,
  willpower: 4,
});

const vineling = createMockCharacter({
  id: "weedwhacker-vineling",
  name: "Vineling Target",
  cost: 4,
  classifications: ["Floodborn", "Vineling"],
});

const nonVineling = createMockCharacter({
  id: "weedwhacker-non-vineling",
  name: "Plain Target",
  cost: 4,
  classifications: ["Floodborn"],
});

describe("The Weedwhacker", () => {
  describe("FULL POWER - {E}, 1 {I} - Chosen character gains Challenger +2 this turn.", () => {
    it("gives the chosen character +2 strength while challenging this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [theWeedwhacker, { card: ally, isDrying: false }],
          inkwell: 1,
          deck: 2,
        },
        { play: [{ card: exertedDefender, exerted: true }], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(theWeedwhacker, {
          ability: "FULL POWER",
          targets: [ally],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().isExerted(theWeedwhacker)).toBe(true);
      expect(testEngine.asPlayerOne().getKeywordValue(ally, "Challenger")).toBe(2);

      expect(testEngine.asPlayerOne().challenge(ally, exertedDefender)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(exertedDefender)).toBe("discard");
    });

    it("Challenger +2 ends at the end of the turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [theWeedwhacker, { card: ally, isDrying: false }],
          inkwell: 1,
          deck: 2,
        },
        { deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(theWeedwhacker, {
          ability: "FULL POWER",
          targets: [ally],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().hasKeyword(ally, "Challenger")).toBe(true);

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().hasKeyword(ally, "Challenger")).toBe(false);
    });
  });

  describe("CLEAR-CUT - 2 {I}, Banish this item - Banish chosen Vineling character.", () => {
    it("banishes this item and a chosen Vineling character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [theWeedwhacker], inkwell: 2, deck: 2 },
        { play: [vineling], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(theWeedwhacker, {
          ability: "CLEAR-CUT",
          targets: [vineling],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(vineling)).toBe("discard");
      expect(testEngine.asPlayerOne().getCardZone(theWeedwhacker)).toBe("discard");
    });

    it("cannot banish a non-Vineling character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [theWeedwhacker], inkwell: 2, deck: 2 },
        { play: [nonVineling], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(theWeedwhacker, {
          ability: "CLEAR-CUT",
          targets: [nonVineling],
        }),
      ).not.toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(nonVineling)).toBe("play");
      expect(testEngine.asPlayerOne().getCardZone(theWeedwhacker)).toBe("play");
    });

    it("cannot be activated with only 1 ink", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [theWeedwhacker], inkwell: 1, deck: 2 },
        { play: [vineling], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().activateAbility(theWeedwhacker, {
          ability: "CLEAR-CUT",
          targets: [vineling],
        }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(vineling)).toBe("play");
    });
  });
});
