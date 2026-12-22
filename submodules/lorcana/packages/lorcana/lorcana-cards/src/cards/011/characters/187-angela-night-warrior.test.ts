import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { angelaNightWarrior } from "./187-angela-night-warrior";
import { hudsonDeterminedReader } from "../../010/characters/180-hudson-determined-reader";
import { brooklynSecondInCommand } from "../../010/characters/120-brooklyn-second-in-command";

const ally = createMockCharacter({
  id: "angela-ally",
  name: "Ally",
  cost: 2,
  strength: 2,
  willpower: 5,
});

const filler1 = createMockCharacter({ id: "angela-filler-1", name: "Filler 1", cost: 1 });
const filler2 = createMockCharacter({ id: "angela-filler-2", name: "Filler 2", cost: 1 });
const filler3 = createMockCharacter({ id: "angela-filler-3", name: "Filler 3", cost: 1 });
const filler4 = createMockCharacter({ id: "angela-filler-4", name: "Filler 4", cost: 1 });
const filler5 = createMockCharacter({ id: "angela-filler-5", name: "Filler 5", cost: 1 });

describe("Angela - Night Warrior", () => {
  describe("SHADOW POWER - When you play this character, you may give chosen character Challenger +2 and Resist +2 until the start of your next turn.", () => {
    it("gives the chosen character Challenger +2 and Resist +2", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [angelaNightWarrior],
          inkwell: angelaNightWarrior.cost,
          play: [ally],
          deck: 3,
        },
        { deck: 3 },
      );

      expect(testEngine.asPlayerOne().playCard(angelaNightWarrior)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(angelaNightWarrior, {
          resolveOptional: true,
          targets: [ally],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getKeywordValue(ally, "Challenger")).toBe(2);
      expect(testEngine.asPlayerOne().getKeywordValue(ally, "Resist")).toBe(2);
    });

    it("lasts through the opponent's turn and ends at the start of your next turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [angelaNightWarrior],
          inkwell: angelaNightWarrior.cost,
          play: [ally],
          deck: 3,
        },
        { deck: 3 },
      );

      expect(testEngine.asPlayerOne().playCard(angelaNightWarrior)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(angelaNightWarrior, {
          resolveOptional: true,
          targets: [ally],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getKeywordValue(ally, "Resist")).toBe(2);
      expect(testEngine.asPlayerOne().getKeywordValue(ally, "Challenger")).toBe(2);

      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().hasKeyword(ally, "Resist")).toBe(false);
      expect(testEngine.asPlayerOne().hasKeyword(ally, "Challenger")).toBe(false);
    });

    it("gives nothing when declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [angelaNightWarrior],
        inkwell: angelaNightWarrior.cost,
        play: [ally],
        deck: 3,
      });

      expect(testEngine.asPlayerOne().playCard(angelaNightWarrior)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(angelaNightWarrior, {
          resolveOptional: false,
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().hasKeyword(ally, "Challenger")).toBe(false);
      expect(testEngine.asPlayerOne().hasKeyword(ally, "Resist")).toBe(false);
    });
  });

  describe("ETERNAL NIGHT - Your Gargoyle characters lose the Stone by Day ability.", () => {
    it("lets your exerted Gargoyle ready with 3 or more cards in hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            angelaNightWarrior,
            { card: hudsonDeterminedReader, exerted: true, isDrying: false },
          ],
          hand: [filler1, filler2, filler3],
          deck: 5,
        },
        { deck: 5 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(hudsonDeterminedReader)).toBe(false);
    });

    it("does not remove Stone by Day from an opponent's Gargoyle", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [angelaNightWarrior], deck: 5 },
        {
          play: [{ card: brooklynSecondInCommand, exerted: true, isDrying: false }],
          hand: [filler3, filler4, filler5],
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().isExerted(brooklynSecondInCommand)).toBe(true);
    });
  });
});

describe("Angela - Night Warrior - scope", () => {
  it("SHADOW POWER can choose an opposing character", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [angelaNightWarrior], inkwell: angelaNightWarrior.cost, deck: 3 },
      { play: [ally], deck: 3 },
    );

    expect(testEngine.asPlayerOne().playCard(angelaNightWarrior)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(angelaNightWarrior, {
        resolveOptional: true,
        targets: [ally],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerTwo().getKeywordValue(ally, "Challenger")).toBe(2);
    expect(testEngine.asPlayerTwo().getKeywordValue(ally, "Resist")).toBe(2);
    expect(testEngine.asPlayerOne().hasKeyword(angelaNightWarrior, "Resist")).toBe(false);
  });

  it("without ETERNAL NIGHT the same Gargoyle stays exerted with 3 cards in hand", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: hudsonDeterminedReader, exerted: true, isDrying: false }],
        hand: [filler1, filler2, filler3],
        deck: 5,
      },
      { deck: 5 },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().isExerted(hudsonDeterminedReader)).toBe(true);
  });
});
