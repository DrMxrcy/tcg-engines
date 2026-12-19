import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { elsaIceSurfer } from "./109-elsa-ice-surfer";

const anna = createMockCharacter({
  id: "elsa-ice-surfer-anna",
  name: "Anna",
  version: "Test Sister",
  cost: 1,
});
const notAnna = createMockCharacter({ id: "elsa-ice-surfer-not-anna", name: "Kristoff", cost: 1 });
const opposingAnna = createMockCharacter({
  id: "elsa-ice-surfer-opposing-anna",
  name: "Anna",
  version: "Opposing Sister",
  cost: 1,
});

describe("Elsa - Ice Surfer", () => {
  describe("THAT'S NO BLIZZARD - Whenever you play a character named Anna, ready this character. This character can't quest for the rest of this turn.", () => {
    it("readies Elsa when you play a character named Anna, and she can't quest this turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: elsaIceSurfer, exerted: true, isDrying: false }],
        hand: [anna],
        inkwell: anna.cost,
        deck: 3,
      });

      expect(testEngine.asPlayerOne().playCard(anna)).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().isExerted(elsaIceSurfer)).toBe(false);
      expect(testEngine.asPlayerOne().quest(elsaIceSurfer)).not.toBeSuccessfulCommand();
    });

    it("can quest again on your next turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: elsaIceSurfer, exerted: true, isDrying: false }],
          hand: [anna],
          inkwell: anna.cost,
          deck: 3,
        },
        { deck: 3 },
      );

      expect(testEngine.asPlayerOne().playCard(anna)).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().quest(elsaIceSurfer)).toBeSuccessfulCommand();
    });

    it("does not trigger for a character with another name", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: elsaIceSurfer, exerted: true, isDrying: false }],
        hand: [notAnna],
        inkwell: notAnna.cost,
        deck: 3,
      });

      expect(testEngine.asPlayerOne().playCard(notAnna)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne().isExerted(elsaIceSurfer)).toBe(true);
    });

    it("does not trigger when an opponent plays a character named Anna", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: elsaIceSurfer, exerted: true, isDrying: false }], deck: 3 },
        { hand: [opposingAnna], inkwell: opposingAnna.cost, deck: 3 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().playCard(opposingAnna)).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.asPlayerOne().isExerted(elsaIceSurfer)).toBe(true);
    });
  });
});
