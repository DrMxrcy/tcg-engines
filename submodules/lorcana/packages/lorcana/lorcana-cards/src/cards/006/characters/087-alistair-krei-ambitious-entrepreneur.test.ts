import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockItem } from "@tcg/lorcana-engine/testing";
import { alistairKreiAmbitiousEntrepreneur } from "./087-alistair-krei-ambitious-entrepreneur";

const opposingItem = createMockItem({
  id: "alistair-krei-opposing-item",
  name: "Opposing Item",
  cost: 1,
});

const ownItem = createMockItem({
  id: "alistair-krei-own-item",
  name: "Own Item",
  cost: 1,
});

describe("Alistair Krei - Ambitious Entrepreneur", () => {
  describe("AN EYE FOR TECH - When you play this character, if an opponent has an item in play, gain 1 lore.", () => {
    it("gains 1 lore when an opponent has an item in play", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [alistairKreiAmbitiousEntrepreneur],
          inkwell: alistairKreiAmbitiousEntrepreneur.cost,
          deck: 3,
        },
        { play: [opposingItem], deck: 3 },
      );

      expect(
        testEngine.asPlayerOne().playCard(alistairKreiAmbitiousEntrepreneur),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.getLore("player_one")).toBe(1);
    });

    it("does not gain lore when no opponent has an item in play", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [alistairKreiAmbitiousEntrepreneur],
          inkwell: alistairKreiAmbitiousEntrepreneur.cost,
          deck: 3,
        },
        { deck: 3 },
      );

      expect(
        testEngine.asPlayerOne().playCard(alistairKreiAmbitiousEntrepreneur),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.getLore("player_one")).toBe(0);
    });

    it("does not count your own items", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [alistairKreiAmbitiousEntrepreneur],
          play: [ownItem],
          inkwell: alistairKreiAmbitiousEntrepreneur.cost,
          deck: 3,
        },
        { deck: 3 },
      );

      expect(
        testEngine.asPlayerOne().playCard(alistairKreiAmbitiousEntrepreneur),
      ).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();

      expect(testEngine.getLore("player_one")).toBe(0);
    });
  });
});
