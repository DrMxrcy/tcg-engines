import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { chernabogCreatureOfTheNight } from "./050-chernabog-creature-of-the-night";

const opponentCharacterOne = createMockCharacter({
  id: "chernabog-cotn-opp-char-1",
  name: "Opponent Character One",
  cost: 2,
  strength: 2,
  willpower: 3,
  lore: 1,
});

const opponentCharacterTwo = createMockCharacter({
  id: "chernabog-cotn-opp-char-2",
  name: "Opponent Character Two",
  cost: 3,
  strength: 3,
  willpower: 4,
  lore: 1,
});

describe("Chernabog - Creature of the Night", () => {
  describe("MIDNIGHT REVEL - When you play this character, each opponent chooses and exerts one of their ready characters. They can't ready at the start of their next turn.", () => {
    it("opponent chooses and exerts one of their ready characters", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [chernabogCreatureOfTheNight],
          inkwell: chernabogCreatureOfTheNight.cost,
          deck: 3,
        },
        {
          play: [opponentCharacterOne, opponentCharacterTwo],
          deck: 3,
        },
      );

      expect(
        testEngine.asPlayerOne().playCard(chernabogCreatureOfTheNight),
      ).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerTwo().resolveNextPending({ targets: [opponentCharacterTwo] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.isExerted(opponentCharacterOne)).toBe(false);
      expect(testEngine.isExerted(opponentCharacterTwo)).toBe(true);
    });

    it("the exerted character can't ready at the start of its controller's next turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [chernabogCreatureOfTheNight],
          inkwell: chernabogCreatureOfTheNight.cost,
          deck: 3,
        },
        {
          play: [opponentCharacterOne, opponentCharacterTwo],
          deck: 3,
        },
      );

      expect(
        testEngine.asPlayerOne().playCard(chernabogCreatureOfTheNight),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().resolveNextPending({ targets: [opponentCharacterTwo] }),
      ).toBeSuccessfulCommand();

      // Opponent's next turn: the chosen character stays exerted
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo()).toHaveRestriction({
        card: opponentCharacterTwo,
        restriction: "cant-ready",
      });
      expect(testEngine.isExerted(opponentCharacterTwo)).toBe(true);
      expect(testEngine.isExerted(opponentCharacterOne)).toBe(false);
      expect(testEngine.hasRestriction(opponentCharacterOne, "cant-ready")).toBe(false);

      // The restriction lasts only for that one Ready step
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.isExerted(opponentCharacterTwo)).toBe(false);
    });

    it("Chernabog himself gets no restriction", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [chernabogCreatureOfTheNight],
          inkwell: chernabogCreatureOfTheNight.cost,
          deck: 3,
        },
        {
          play: [opponentCharacterOne],
          deck: 3,
        },
      );

      expect(
        testEngine.asPlayerOne().playCard(chernabogCreatureOfTheNight),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().resolveNextPending({ targets: [opponentCharacterOne] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.hasRestriction(chernabogCreatureOfTheNight, "cant-ready")).toBe(false);
      expect(testEngine.isExerted(opponentCharacterOne)).toBe(true);
    });

    it("does nothing when the opponent has no ready characters", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [chernabogCreatureOfTheNight],
          inkwell: chernabogCreatureOfTheNight.cost,
          deck: 3,
        },
        {
          play: [{ card: opponentCharacterOne, exerted: true }],
          deck: 3,
        },
      );

      expect(
        testEngine.asPlayerOne().playCard(chernabogCreatureOfTheNight),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getBagCount()).toBe(0);
      expect(testEngine.hasRestriction(chernabogCreatureOfTheNight, "cant-ready")).toBe(false);
      expect(testEngine.hasRestriction(opponentCharacterOne, "cant-ready")).toBe(false);
    });
  });
});
