import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import {
  type CardFormatData,
  type CharacterCard,
  LORCANA_FORMATS,
  validateDeckForFormat,
} from "@tcg/lorcana-types";
import { bigBookOfHunny } from "../items/174-big-book-of-hunny";
import { winnieThePoohHunnyArchmage } from "./040-winnie-the-pooh-hunny-archmage";
import { christopherRobinHunnySage } from "./061-christopher-robin-hunny-sage";
import { tiggerHunnyBarbarian } from "./126-tigger-hunny-barbarian";
import { pigletHunnyMageApprentice } from "./154-piglet-hunny-mage-apprentice";
import { owlHunnyRanger } from "./185-owl-hunny-ranger";

const hunnyCharacter = createMockCharacter({
  id: "christopher-robin-hunny-sage-hunny-character",
  name: "Hunny Friend",
  cost: 1,
  classifications: ["Storyborn", "Hunny"],
});

const nonHunnyCharacter = createMockCharacter({
  id: "christopher-robin-hunny-sage-non-hunny-character",
  name: "Non Hunny Friend",
  cost: 1,
});

const toFormatData = (card: CharacterCard): CardFormatData => ({
  canonicalId: card.canonicalId,
  fullName: card.version ? `${card.name} - ${card.version}` : card.name,
  sets: ["013"],
  inkTypes: card.inkType,
  cardType: card.cardType,
  classifications: card.classifications,
  deckConstructionRules: card.deckConstructionRules,
});

const rubyNonHunnyCharacter: CardFormatData = {
  canonicalId: "ci_christopher-robin-hunny-sage-ruby-non-hunny",
  fullName: "Ruby Non Hunny Friend",
  sets: ["013"],
  inkTypes: ["ruby"],
  cardType: "character",
  classifications: ["Storyborn", "Ally"],
};

const inkRuleFor = (cards: CardFormatData[]) => {
  const byId = new Map(cards.map((data) => [data.canonicalId, data]));
  const result = validateDeckForFormat(
    cards.map((data) => ({ cardId: data.canonicalId, quantity: 1 })),
    (id) => byId.get(id),
    LORCANA_FORMATS.infinity,
  );
  return result.rules.find((rule) => rule.kind === "INK_TYPES");
};

const otherHunnyCharacters = [
  tiggerHunnyBarbarian,
  owlHunnyRanger,
  pigletHunnyMageApprentice,
  winnieThePoohHunnyArchmage,
].map(toFormatData);

describe("Christopher Robin - Hunny Sage", () => {
  describe("GATHER THE PARTY", () => {
    it("counts the ink types of Hunny characters normally without Christopher Robin", () => {
      const inkRule = inkRuleFor(otherHunnyCharacters);

      expect(inkRule?.passed).toBe(false);
    });

    it("lets other Hunny characters in the deck regardless of ink type", () => {
      const inkRule = inkRuleFor([
        toFormatData(christopherRobinHunnySage),
        ...otherHunnyCharacters,
      ]);

      expect(inkRule?.passed).toBe(true);
      expect(inkRule?.details).toEqual({
        type: "INK_TYPES",
        inkTypes: ["amethyst", "sapphire"],
        maximum: 2,
      });
    });

    it("still counts the ink types of non-Hunny characters", () => {
      const inkRule = inkRuleFor([toFormatData(christopherRobinHunnySage), rubyNonHunnyCharacter]);

      expect(inkRule?.passed).toBe(false);
      expect(inkRule?.message).toContain("amethyst, sapphire, ruby");
    });
  });

  it("searches the deck for a Hunny card and puts it into hand", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [christopherRobinHunnySage],
      inkwell: christopherRobinHunnySage.cost,
      deck: [nonHunnyCharacter, hunnyCharacter],
    });

    expect(testEngine.asPlayerOne().playCard(christopherRobinHunnySage)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(christopherRobinHunnySage, {
        resolveOptional: true,
      }),
    ).toBeSuccessfulCommand();

    // A single match is still offered: the player may fail to find it (CR 7.1.4).
    expect(testEngine.asPlayerOne().respondWith(hunnyCharacter)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(hunnyCharacter)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(nonHunnyCharacter)).toBe("deck");
  });

  it("can search for a non-character Hunny card", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [christopherRobinHunnySage],
      inkwell: christopherRobinHunnySage.cost,
      deck: [nonHunnyCharacter, bigBookOfHunny],
    });

    expect(testEngine.asPlayerOne().playCard(christopherRobinHunnySage)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(christopherRobinHunnySage, {
        resolveOptional: true,
      }),
    ).toBeSuccessfulCommand();

    // A single match is still offered: the player may fail to find it (CR 7.1.4).
    expect(testEngine.asPlayerOne().respondWith(bigBookOfHunny)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(bigBookOfHunny)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(nonHunnyCharacter)).toBe("deck");
  });
});
