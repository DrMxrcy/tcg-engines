import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { theQueenEvilRuler } from "./075-the-queen-evil-ruler";

const opposing = createMockCharacter({
  id: "the-queen-evil-ruler-opposing",
  name: "Opposing",
  cost: 2,
  willpower: 5,
});
const mine = createMockCharacter({
  id: "the-queen-evil-ruler-mine",
  name: "Mine",
  cost: 2,
  willpower: 5,
});

describe("The Queen - Evil Ruler", () => {
  describe("UNEQUALED CRUELTY - While an opposing damaged character is in play, this character gets +2 {S}.", () => {
    it("gets +2 {S} while an opposing character is damaged", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [theQueenEvilRuler], deck: 2 },
        { play: [{ card: opposing, damage: 1 }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().getCardStrength(theQueenEvilRuler)).toBe(
        theQueenEvilRuler.strength + 2,
      );
    });

    it("has base {S} when no opposing character is damaged", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [theQueenEvilRuler], deck: 2 },
        { play: [opposing], deck: 2 },
      );

      expect(testEngine.asPlayerOne().getCardStrength(theQueenEvilRuler)).toBe(
        theQueenEvilRuler.strength,
      );
    });

    it("ignores your own damaged characters", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [theQueenEvilRuler, { card: mine, damage: 2 }], deck: 2 },
        { play: [opposing], deck: 2 },
      );

      expect(testEngine.asPlayerOne().getCardStrength(theQueenEvilRuler)).toBe(
        theQueenEvilRuler.strength,
      );
    });

    it("gains the bonus as soon as an opposing character is damaged", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [theQueenEvilRuler], deck: 2 },
        { play: [opposing], deck: 2 },
      );

      testEngine
        .asServer()
        .manualSetDamage(testEngine.findCardInstanceId(opposing, "play", "player_two"), 1);

      expect(testEngine.asPlayerOne().getCardStrength(theQueenEvilRuler)).toBe(
        theQueenEvilRuler.strength + 2,
      );
    });
  });
});
