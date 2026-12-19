import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { alphaPackLeader } from "./151-alpha-pack-leader";

const ally = createMockCharacter({
  id: "alpha-pack-leader-ally",
  name: "Treat Eater",
  cost: 2,
  strength: 2,
  willpower: 4,
});
const treat = createMockItem({ id: "alpha-pack-leader-treat", name: "Treat", cost: 1 });

describe("Alpha - Pack Leader", () => {
  describe("WHO WANTS A TREAT? - Whenever you play an item, chosen character gets +1 {S} and gains Resist +1 this turn.", () => {
    it("gives the chosen character +1 {S} and Resist +1 when you play an item", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [treat],
        inkwell: treat.cost,
        play: [alphaPackLeader, ally],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().playCard(treat)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(testEngine.asPlayerOne().resolveOnlyBag({ targets: [ally] })).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardStrength(ally)).toBe(ally.strength + 1);
      expect(testEngine.asPlayerOne().getKeywordValue(ally, "Resist")).toBe(1);
      expect(testEngine.asPlayerOne().getCardStrength(alphaPackLeader)).toBe(
        alphaPackLeader.strength,
      );
    });

    it("ends at the end of the turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [treat], inkwell: treat.cost, play: [alphaPackLeader, ally], deck: 2 },
        { deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(treat)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().resolveOnlyBag({ targets: [ally] })).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardStrength(ally)).toBe(ally.strength);
      expect(testEngine.asPlayerOne().hasKeyword(ally, "Resist")).toBe(false);
    });

    it("does not trigger when an opponent plays an item", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [alphaPackLeader, ally], deck: 2 },
        { hand: [treat], inkwell: treat.cost, deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().playCard(treat)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerTwo().getBagCount()).toBe(0);
    });

    it("does not trigger when you play a character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [ally],
        inkwell: ally.cost,
        play: [alphaPackLeader],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().playCard(ally)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    });
  });
});
