import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { hudsonDeterminedReader } from "./180-hudson-determined-reader";

const handCard = createMockCharacter({ id: "hudson-hand-card", name: "Hand Card", cost: 1 });
const deckCard = createMockCharacter({ id: "hudson-deck-card", name: "Deck Card", cost: 1 });
const filler1 = createMockCharacter({ id: "hudson-filler-1", name: "Filler 1", cost: 1 });
const filler2 = createMockCharacter({ id: "hudson-filler-2", name: "Filler 2", cost: 1 });
const filler3 = createMockCharacter({ id: "hudson-filler-3", name: "Filler 3", cost: 1 });

describe("Hudson - Determined Reader", () => {
  describe("FINDING ANSWERS - When you play this character, you may draw a card, then choose and discard a card.", () => {
    it("draws a card, then discards the chosen card", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [hudsonDeterminedReader, handCard],
        inkwell: hudsonDeterminedReader.cost,
        deck: [deckCard],
      });

      expect(testEngine.asPlayerOne().playCard(hudsonDeterminedReader)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(hudsonDeterminedReader, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(deckCard)).toBe("hand");
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(hudsonDeterminedReader, {
          targets: [handCard],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(handCard)).toBe("discard");
      expect(testEngine.asPlayerOne().getCardZone(deckCard)).toBe("hand");
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 0, discard: 1 });
    });

    it("draws and discards nothing when declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [hudsonDeterminedReader, handCard],
        inkwell: hudsonDeterminedReader.cost,
        deck: [deckCard],
      });

      expect(testEngine.asPlayerOne().playCard(hudsonDeterminedReader)).toBeSuccessfulCommand();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(hudsonDeterminedReader, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 1, discard: 0 });
      expect(testEngine.asPlayerOne().getCardZone(handCard)).toBe("hand");
    });
  });

  describe("STONE BY DAY - If you have 3 or more cards in your hand, this character can't ready.", () => {
    it("stays exerted through your ready step while you have 3 cards in hand", () => {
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

    it("readies normally with 2 cards in hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: hudsonDeterminedReader, exerted: true, isDrying: false }],
          hand: [filler1, filler2],
          deck: 5,
        },
        { deck: 5 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().isExerted(hudsonDeterminedReader)).toBe(false);
    });
  });
});
