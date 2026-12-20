import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { aladdinCreatedByTheVine } from "./177-aladdin-created-by-the-vine";

const floodbornAlly = createMockCharacter({
  id: "aladdin-vine-floodborn-ally",
  name: "Floodborn Ally",
  cost: 2,
  classifications: ["Floodborn"],
});

const storybornAlly = createMockCharacter({
  id: "aladdin-vine-storyborn-ally",
  name: "Storyborn Ally",
  cost: 2,
  classifications: ["Storyborn"],
});

const opposingFloodborn = createMockCharacter({
  id: "aladdin-vine-opposing-floodborn",
  name: "Opposing Floodborn",
  cost: 2,
  classifications: ["Floodborn"],
});

const handCard = createMockCharacter({ id: "aladdin-vine-hand-card", name: "Hand Card", cost: 1 });
const deckCard = createMockCharacter({ id: "aladdin-vine-deck-card", name: "Deck Card", cost: 1 });

describe("Aladdin - Created by the Vine", () => {
  describe("THE VINE PROVIDES - Whenever one of your Floodborn characters quests, you may draw a card, then choose and discard a card.", () => {
    it("draws then discards the chosen card when Aladdin quests", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: aladdinCreatedByTheVine, isDrying: false }],
        hand: [handCard],
        deck: [deckCard],
      });

      expect(testEngine.asPlayerOne().quest(aladdinCreatedByTheVine)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(aladdinCreatedByTheVine, { resolveOptional: true }),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(aladdinCreatedByTheVine, {
          targets: [handCard],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(deckCard)).toBe("hand");
      expect(testEngine.asPlayerOne().getCardZone(handCard)).toBe("discard");
    });

    it("triggers when another Floodborn character of yours quests", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [aladdinCreatedByTheVine, { card: floodbornAlly, isDrying: false }],
        hand: [handCard],
        deck: [deckCard],
      });

      expect(testEngine.asPlayerOne().quest(floodbornAlly)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(aladdinCreatedByTheVine, { resolveOptional: true }),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(aladdinCreatedByTheVine, {
          targets: [deckCard],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(deckCard)).toBe("discard");
      expect(testEngine.asPlayerOne().getCardZone(handCard)).toBe("hand");
    });

    it("does not trigger when a non-Floodborn character quests", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [aladdinCreatedByTheVine, { card: storybornAlly, isDrying: false }],
        hand: [handCard],
        deck: [deckCard],
      });

      expect(testEngine.asPlayerOne().quest(storybornAlly)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 1, discard: 0 });
    });

    it("does not trigger when an opponent's Floodborn character quests", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [aladdinCreatedByTheVine], hand: [handCard], deck: [deckCard] },
        { play: [{ card: opposingFloodborn, isDrying: false }], deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().quest(opposingFloodborn)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerTwo().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 1, discard: 0 });
    });

    it("draws and discards nothing when declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: aladdinCreatedByTheVine, isDrying: false }],
        hand: [handCard],
        deck: [deckCard],
      });

      expect(testEngine.asPlayerOne().quest(aladdinCreatedByTheVine)).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(aladdinCreatedByTheVine, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 1, discard: 0 });
    });
  });
});
