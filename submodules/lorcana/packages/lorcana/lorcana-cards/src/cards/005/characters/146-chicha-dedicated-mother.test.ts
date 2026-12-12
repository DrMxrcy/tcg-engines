import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { allFunnedOut } from "../actions/164-all-funned-out";
import { letItGo } from "../../001/actions/163-let-it-go";
import { chichaDedicatedMother } from "./146-chicha-dedicated-mother";

const inkableCard = createMockCharacter({
  id: "chicha-dedicated-mother-inkable",
  name: "Inkable Card",
  cost: 1,
  inkable: true,
});

const yourCharacter = createMockCharacter({
  id: "chicha-dedicated-mother-your-character",
  name: "Your Character",
  cost: 2,
});

const opposingCharacter = createMockCharacter({
  id: "chicha-dedicated-mother-opposing-character",
  name: "Opposing Character",
  cost: 2,
});

function acceptChichaDraw(testEngine: LorcanaMultiplayerTestEngine): void {
  for (const bagEffect of testEngine.asPlayerOne().getBagEffects()) {
    expect(
      testEngine.asPlayerOne().resolveBag(bagEffect.id, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
  }
  while (testEngine.asPlayerOne().getPendingEffects().length > 0) {
    expect(
      testEngine.asPlayerOne().resolveNextPending({ resolveOptional: true }),
    ).toBeSuccessfulCommand();
  }
}

describe("Chicha - Dedicated Mother", () => {
  describe("ONE ON THE WAY - During your turn, when you put a card into your inkwell, if it's the second card you've put into your inkwell this turn, you may draw a card.", () => {
    it("does not draw for the first card put into your inkwell", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [inkableCard],
        play: [chichaDedicatedMother],
        deck: 3,
      });

      expect(testEngine.asPlayerOne().ink(inkableCard)).toBeSuccessfulCommand();
      acceptChichaDraw(testEngine);

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 3 });
    });

    it("draws when the second card is put into your inkwell from play by an effect", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [inkableCard, allFunnedOut],
        inkwell: allFunnedOut.cost,
        play: [chichaDedicatedMother, yourCharacter],
        deck: 3,
      });

      expect(testEngine.asPlayerOne().ink(inkableCard)).toBeSuccessfulCommand();
      acceptChichaDraw(testEngine);
      expect(
        testEngine.asPlayerOne().playCardTo(allFunnedOut, yourCharacter),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(yourCharacter)).toBe("inkwell");
      acceptChichaDraw(testEngine);

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 1, deck: 2 });
    });

    it("does not count a card put into an opponent's inkwell", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [inkableCard, letItGo],
          inkwell: letItGo.cost,
          play: [chichaDedicatedMother],
          deck: 3,
        },
        {
          play: [opposingCharacter],
          deck: 3,
        },
      );
      const opposingId = testEngine.findCardInstanceId(opposingCharacter, "play", "p2");

      expect(testEngine.asPlayerOne().ink(inkableCard)).toBeSuccessfulCommand();
      acceptChichaDraw(testEngine);
      expect(
        testEngine.asPlayerOne().playCard(letItGo, { targets: [opposingId] }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(opposingId)).toBe("inkwell");
      acceptChichaDraw(testEngine);

      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 3 });
    });
  });
});

// LEGACY IMPLEMENTATION: FOR REFERENCE ONLY. AFTER MIGRATION REMOVE THIS!
// /**
//  * @jest-environment node
//  */
//
// Import { describe, expect, it } from "@jest/globals";
// Import { mickeyMouseDetective } from "@lorcanito/lorcana-engine/cards/001/characters/characters";
// Import { oneJumpAhead } from "@lorcanito/lorcana-engine/cards/001/songs/songs";
// Import {
//   ChichaDedicatedMother,
//   PetePastryChomper,
// } from "@lorcanito/lorcana-engine/cards/005/characters/characters";
// Import { TestStore } from "@lorcanito/lorcana-engine/rules/testStore";
//
// Describe("Chicha - Dedicated Mother", () => {
//   It("During your turn, when you put a card into your inkwell, if it’s the second card you’ve put into your inkwell this turn, you may draw a card.", () => {
//     Const initialInkwell = oneJumpAhead.cost + mickeyMouseDetective.cost;
//     Const initialDeck = 5;
//     Const initialHand = 3;
//     Const testStore = new TestStore({
//       Inkwell: initialInkwell,
//       Play: [chichaDedicatedMother],
//       Hand: [oneJumpAhead, mickeyMouseDetective, petePastryChomper],
//       Deck: initialDeck,
//     });
//
//     Const cardToInkwell = testStore.getCard(petePastryChomper);
//
//     CardToInkwell.addToInkwell();
//     Expect(testStore.getZonesCardCount()).toEqual(
//       Expect.objectContaining({
//         Hand: initialHand - 1,
//         Inkwell: initialInkwell + 1,
//         Deck: initialDeck,
//       }),
//     );
//
//     Const rampOne = testStore.getCard(oneJumpAhead);
//     RampOne.playFromHand();
//     Expect(testStore.getZonesCardCount()).toEqual(
//       Expect.objectContaining({
//         Hand: initialHand - 2,
//         Inkwell: initialInkwell + 2,
//         Deck: initialDeck - 1,
//       }),
//     );
//
//     Expect(testStore.stackLayers).toHaveLength(1);
//     TestStore.resolveOptionalAbility();
//     Expect(testStore.stackLayers).toHaveLength(0);
//
//     Expect(testStore.getZonesCardCount()).toEqual(
//       Expect.objectContaining({
//         Hand: initialHand - 1,
//         Inkwell: initialInkwell + 2,
//         Deck: initialDeck - 2,
//       }),
//     );
//
//     Const rampTwo = testStore.getCard(mickeyMouseDetective);
//     RampTwo.playFromHand();
//     TestStore.resolveOptionalAbility();
//
//     Expect(testStore.getZonesCardCount()).toEqual(
//       Expect.objectContaining({
//         Hand: initialHand - 2,
//         Inkwell: initialInkwell + 3,
//         Deck: initialDeck - 3,
//       }),
//     );
//
//     Expect(testStore.stackLayers).toHaveLength(0);
//   });
// });
//
