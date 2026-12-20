import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockItem,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { narrowEscape } from "./069-narrow-escape";

const cheapCharacter = createMockCharacter({
  id: "narrow-escape-cheap-character",
  name: "Cheap Character",
  cost: 2,
});
const cheapItem = createMockItem({ id: "narrow-escape-cheap-item", name: "Cheap Item", cost: 1 });
const cheapLocation = createMockLocation({
  id: "narrow-escape-cheap-location",
  name: "Cheap Location",
  cost: 2,
});
const expensiveCharacter = createMockCharacter({
  id: "narrow-escape-expensive",
  name: "Expensive Character",
  cost: 3,
});
const ownCharacter = createMockCharacter({
  id: "narrow-escape-own",
  name: "Own Character",
  cost: 1,
});

describe("Narrow Escape", () => {
  describe("Return up to 2 chosen characters, items, or locations with cost 2 or less each to their player's hand.", () => {
    it("returns a chosen character and a chosen item with cost 2 or less", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [narrowEscape], inkwell: narrowEscape.cost, deck: 2 },
        { play: [cheapCharacter, cheapItem], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(narrowEscape, { targets: [cheapCharacter, cheapItem] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(cheapCharacter)).toBe("hand");
      expect(testEngine.asPlayerTwo().getCardZone(cheapItem)).toBe("hand");
    });

    it("can return a location and one of your own characters", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [narrowEscape], inkwell: narrowEscape.cost, play: [ownCharacter], deck: 2 },
        { play: [cheapLocation], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(narrowEscape, { targets: [cheapLocation, ownCharacter] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(cheapLocation)).toBe("hand");
      expect(testEngine.asPlayerOne().getCardZone(ownCharacter)).toBe("hand");
    });

    it("can return a single chosen card", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [narrowEscape], inkwell: narrowEscape.cost, deck: 2 },
        { play: [cheapCharacter, cheapItem], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(narrowEscape, { targets: [cheapItem] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(cheapItem)).toBe("hand");
      expect(testEngine.asPlayerTwo().getCardZone(cheapCharacter)).toBe("play");
    });

    it("cannot choose a card with cost 3 or more", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [narrowEscape], inkwell: narrowEscape.cost, deck: 2 },
        { play: [expensiveCharacter], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(narrowEscape, { targets: [expensiveCharacter] }),
      ).not.toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(expensiveCharacter)).toBe("play");
    });

    it("cannot choose a third card", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [narrowEscape], inkwell: narrowEscape.cost, deck: 2 },
        { play: [cheapCharacter, cheapItem, cheapLocation], deck: 2 },
      );

      expect(
        testEngine.asPlayerOne().playCard(narrowEscape, {
          targets: [cheapCharacter, cheapItem, cheapLocation],
        }),
      ).not.toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo()).toHaveZoneCounts({ play: 3, hand: 0 });
    });
  });
});
