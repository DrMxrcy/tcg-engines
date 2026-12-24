import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { almaMadrigalFamilyMatriarch } from "./002-alma-madrigal-family-matriarch";

const madrigalCharacter = createMockCharacter({
  id: "alma-fm-madrigal",
  name: "Madrigal Character",
  cost: 2,
  classifications: ["Storyborn", "Madrigal"],
});

const secondMadrigalCharacter = createMockCharacter({
  id: "alma-fm-madrigal-2",
  name: "Second Madrigal Character",
  cost: 3,
  classifications: ["Storyborn", "Madrigal"],
});

const otherCharacterA = createMockCharacter({
  id: "alma-fm-other-a",
  name: "Other Character A",
  cost: 2,
});

const otherCharacterB = createMockCharacter({
  id: "alma-fm-other-b",
  name: "Other Character B",
  cost: 2,
});

function playAlmaAndAccept(deck: (typeof madrigalCharacter)[]) {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
    hand: [almaMadrigalFamilyMatriarch],
    inkwell: almaMadrigalFamilyMatriarch.cost,
    deck,
  });

  expect(testEngine.asPlayerOne().playCard(almaMadrigalFamilyMatriarch)).toBeSuccessfulCommand();
  expect(
    testEngine.asPlayerOne().resolvePendingByCard(almaMadrigalFamilyMatriarch, {
      resolveOptional: true,
    }),
  ).toBeSuccessfulCommand();

  return testEngine;
}

describe("Alma Madrigal - Family Matriarch", () => {
  describe("TO THE TABLE - search your deck for a Madrigal character card and reveal that card to all players. Shuffle your deck and put that card on top of it.", () => {
    it("only offers Madrigal character cards", () => {
      const testEngine = playAlmaAndAccept([
        otherCharacterA,
        madrigalCharacter,
        otherCharacterB,
        secondMadrigalCharacter,
      ]);

      const pending = testEngine.asPlayerOne().getPendingEffects() as Array<{
        selectionContext?: { cardCandidateIds?: string[] };
      }>;
      const candidates = pending[0]?.selectionContext?.cardCandidateIds ?? [];

      expect([...candidates].sort()).toEqual(
        [
          testEngine.findCardInstanceId(madrigalCharacter, "deck", "player_one"),
          testEngine.findCardInstanceId(secondMadrigalCharacter, "deck", "player_one"),
        ].sort(),
      );
    });

    it("puts the chosen Madrigal character on top of the deck after the shuffle", () => {
      const testEngine = playAlmaAndAccept([
        madrigalCharacter,
        otherCharacterA,
        secondMadrigalCharacter,
        otherCharacterB,
      ]);
      const chosenId = testEngine.findCardInstanceId(madrigalCharacter, "deck", "player_one");

      expect(testEngine.asPlayerOne().respondWith(madrigalCharacter)).toBeSuccessfulCommand();

      expect(testEngine.getCardInstanceIdsInZone("deck", "player_one").at(-1)).toBe(chosenId);
      expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(0);
      expect(testEngine.asPlayerOne().getZonesCardCount().deck).toBe(4);
    });

    it("cannot take a non-Madrigal card", () => {
      const testEngine = playAlmaAndAccept([
        otherCharacterA,
        madrigalCharacter,
        otherCharacterB,
        secondMadrigalCharacter,
      ]);

      testEngine.asPlayerOne().respondWith(otherCharacterA);

      expect(testEngine.asPlayerOne().getCardZone(otherCharacterA)).toBe("deck");
      expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(0);
    });

    it("with a single Madrigal in the deck, that card ends on top and nothing goes to hand", () => {
      const testEngine = playAlmaAndAccept([otherCharacterA, madrigalCharacter, otherCharacterB]);
      const madrigalId = testEngine.findCardInstanceId(madrigalCharacter, "deck", "player_one");

      expect(testEngine.asPlayerOne().respondWith(madrigalCharacter)).toBeSuccessfulCommand();
      expect(testEngine.getCardInstanceIdsInZone("deck", "player_one").at(-1)).toBe(madrigalId);
      expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(0);
    });
  });
});

// LEGACY IMPLEMENTATION: FOR REFERENCE ONLY. AFTER MIGRATION REMOVE THIS!
// /**
//  * @jest-environment node
//  */
//
// Import { describe, expect, it } from "@jest/globals";
// Import {
//   LiloMakingAWish,
//   StichtNewDog,
// } from "@lorcanito/lorcana-engine/cards/001/characters/characters";
// Import {
//   AladdinBraveRescuer,
//   AlmaMadrigalFamilyMatriarch,
// } from "@lorcanito/lorcana-engine/cards/004/characters/characters";
// Import { luisaMadrigalEntertainingMuscle } from "@lorcanito/lorcana-engine/cards/005/characters/characters";
// Import { TestStore } from "@lorcanito/lorcana-engine/rules/testStore";
//
// Describe("Alma Madrigal - Family Matriarch", () => {
//   It("**ALL AT THE TABLE** When you play this character, look at your deck. You may reveal a Madrigal character card. Shuffle your deck and put that card on top of your deck.", () => {
//     Const testStore = new TestStore({
//       Inkwell: almaMadrigalFamilyMatriarch.cost,
//       Hand: [almaMadrigalFamilyMatriarch],
//       Deck: [
//         LiloMakingAWish,
//         StichtNewDog,
//         LuisaMadrigalEntertainingMuscle,
//         AladdinBraveRescuer,
//       ],
//     });
//
//     Const cardUnderTest = testStore.getCard(almaMadrigalFamilyMatriarch);
//     Const target = testStore.getCard(luisaMadrigalEntertainingMuscle);
//     CardUnderTest.playFromHand();
//
//     TestStore.resolveTopOfStack({ targets: [target] });
//
//     TestStore.passTurn();
//     TestStore.passTurn();
//
//     Expect(target.zone).toEqual("hand");
//   });
// });
//
