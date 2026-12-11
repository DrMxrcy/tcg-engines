import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { lenaSabrewingMysteriousDuck } from "./042-lena-sabrewing-mysterious-duck";

const boostedCharacter = createMockCharacter({ id: "lena-boosted", name: "Boosted", cost: 1 });
const cardUnder = createMockCharacter({ id: "lena-card-under", name: "Card Under", cost: 1 });
const opposingBoosted = createMockCharacter({
  id: "lena-opp-boosted",
  name: "Opposing Boosted",
  cost: 1,
});

describe("Lena Sabrewing - Mysterious Duck", () => {
  describe("ARCANE CONNECTION - When you play this character, if you have a character or location in play with a card under them, gain 1 lore.", () => {
    it("gains 1 lore when you have a character with a card under it", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: boostedCharacter, cardsUnder: [cardUnder] }],
        hand: [lenaSabrewingMysteriousDuck],
        inkwell: lenaSabrewingMysteriousDuck.cost,
        deck: 3,
      });
      expect(testEngine.getCardsUnder(boostedCharacter).length).toBe(1);

      expect(
        testEngine.asPlayerOne().playCard(lenaSabrewingMysteriousDuck),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.getLore("player_one")).toBe(1);
    });

    it("does not gain lore when none of your cards has a card under it", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [boostedCharacter],
        hand: [lenaSabrewingMysteriousDuck],
        inkwell: lenaSabrewingMysteriousDuck.cost,
        deck: 3,
      });

      expect(
        testEngine.asPlayerOne().playCard(lenaSabrewingMysteriousDuck),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.getLore("player_one")).toBe(0);
    });

    it("does not count an opponent's character with a card under it", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [lenaSabrewingMysteriousDuck], inkwell: lenaSabrewingMysteriousDuck.cost, deck: 3 },
        { play: [{ card: opposingBoosted, cardsUnder: [cardUnder] }], deck: 3 },
      );

      expect(
        testEngine.asPlayerOne().playCard(lenaSabrewingMysteriousDuck),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.getLore("player_one")).toBe(0);
    });
  });
});
