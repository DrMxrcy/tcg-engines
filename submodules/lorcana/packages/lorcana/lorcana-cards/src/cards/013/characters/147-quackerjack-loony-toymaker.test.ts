import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { quackerjackLoonyToymaker } from "./147-quackerjack-loony-toymaker";

const deckItem1 = createMockItem({ id: "quackerjack-deck-item-1", name: "Deck Item 1", cost: 1 });
const deckItem2 = createMockItem({ id: "quackerjack-deck-item-2", name: "Deck Item 2", cost: 1 });
const deckChar1 = createMockCharacter({
  id: "quackerjack-deck-char-1",
  name: "Deck Char 1",
  cost: 1,
});
const deckChar2 = createMockCharacter({
  id: "quackerjack-deck-char-2",
  name: "Deck Char 2",
  cost: 1,
});
const deckChar3 = createMockCharacter({
  id: "quackerjack-deck-char-3",
  name: "Deck Char 3",
  cost: 1,
});

const target = createMockCharacter({
  id: "quackerjack-target",
  name: "Target",
  cost: 4,
  strength: 2,
  willpower: 6,
});

describe("Quackerjack - Loony Toymaker", () => {
  describe("EVIL DESIGN - When you play this character and whenever he quests, put the top 4 cards of your deck into your discard. You may deal 1 damage to chosen character for each item card put into your discard this way.", () => {
    it("on play, discards the top 4 cards and deals 1 damage per item card", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [quackerjackLoonyToymaker],
          inkwell: quackerjackLoonyToymaker.cost,
          deck: [deckItem1, deckChar1, deckItem2, deckChar2],
        },
        { play: [target], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(quackerjackLoonyToymaker)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(quackerjackLoonyToymaker, {
          resolveOptional: true,
          targets: [target],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ deck: 0, discard: 4 });
      expect(testEngine.asPlayerTwo().getDamage(target)).toBe(2);
    });

    it("whenever he quests, discards the top 4 cards and deals 1 damage for the single item", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: quackerjackLoonyToymaker, isDrying: false }],
          deck: [deckChar1, deckItem1, deckChar2, deckChar3],
        },
        { play: [target], deck: 2 },
      );

      expect(testEngine.asPlayerOne().quest(quackerjackLoonyToymaker)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(quackerjackLoonyToymaker, {
          resolveOptional: true,
          targets: [target],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ deck: 0, discard: 4 });
      expect(testEngine.asPlayerTwo().getDamage(target)).toBe(1);
    });

    it("still discards the cards when the damage is declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [quackerjackLoonyToymaker],
          inkwell: quackerjackLoonyToymaker.cost,
          deck: [deckItem1, deckChar1, deckItem2, deckChar2],
        },
        { play: [target], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(quackerjackLoonyToymaker)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(quackerjackLoonyToymaker, {
          resolveOptional: false,
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ deck: 0, discard: 4 });
      expect(testEngine.asPlayerTwo().getDamage(target)).toBe(0);
    });

    it("deals no damage when no item cards are discarded", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [quackerjackLoonyToymaker],
          inkwell: quackerjackLoonyToymaker.cost,
          deck: [deckChar1, deckChar2, deckChar3],
        },
        { play: [target], deck: 2 },
      );

      expect(testEngine.asPlayerOne().playCard(quackerjackLoonyToymaker)).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolvePendingByCard(quackerjackLoonyToymaker, {
        resolveOptional: true,
        targets: [target],
      });

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ deck: 0, discard: 3 });
      expect(testEngine.asPlayerTwo().getDamage(target)).toBe(0);
    });
  });
});
