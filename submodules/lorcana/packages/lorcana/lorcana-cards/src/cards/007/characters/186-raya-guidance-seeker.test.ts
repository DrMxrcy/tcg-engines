import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { rayaGuidanceSeeker } from "./186-raya-guidance-seeker";

const inkCard = createMockCharacter({
  id: "raya-gs-ink",
  name: "Ink Card",
  cost: 1,
  inkable: true,
});
const attacker = createMockCharacter({
  id: "raya-gs-attacker",
  name: "Attacker",
  cost: 1,
  strength: 3,
  willpower: 5,
});

describe("Raya - Guidance Seeker", () => {
  describe("A GREATER PURPOSE", () => {
    it("Resist +1 lasts through the opponent's turn and ends at the start of your next turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: rayaGuidanceSeeker, exerted: true }], hand: [inkCard], deck: 5 },
        { play: [attacker], deck: 5 },
      );

      expect(testEngine.getKeywordValue(rayaGuidanceSeeker, "Resist")).toBeNull();
      expect(testEngine.asPlayerOne().ink(inkCard)).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();
      expect(testEngine.getKeywordValue(rayaGuidanceSeeker, "Resist")).toBe(1);

      // Opponent's turn: Resist +1 still reduces challenge damage (3 - 1 = 2).
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.getKeywordValue(rayaGuidanceSeeker, "Resist")).toBe(1);
      expect(
        testEngine.asPlayerTwo().challenge(attacker, rayaGuidanceSeeker),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCard(rayaGuidanceSeeker).damage).toBe(2);

      // Start of your next turn: Resist is gone.
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.getKeywordValue(rayaGuidanceSeeker, "Resist")).toBeNull();
    });
  });
});

// LEGACY IMPLEMENTATION: FOR REFERENCE ONLY. AFTER MIGRATION REMOVE THIS!
// /**
//  * @jest-environment node
//  */
//
// Import { describe, it } from "@jest/globals";
// Import { rayaGuidanceSeeker } from "@lorcanito/lorcana-engine/cards/007";
// Import { TestEngine } from "@lorcanito/lorcana-engine/rules/testEngine";
//
// Describe("Raya - Guidance Seeker", () => {
//   It.skip("A GREATER PURPOSE During your turn, whenever a card is put into your inkwell, this character gains Resist +1 until the start of your next turn. (Damage dealt to them is reduced by 1.)", async () => {
//     Const testEngine = new TestEngine({
//       Inkwell: rayaGuidanceSeeker.cost,
//       Play: [rayaGuidanceSeeker],
//       Hand: [rayaGuidanceSeeker],
//     });
//
//     Await testEngine.playCard(rayaGuidanceSeeker);
//
//     Await testEngine.resolveOptionalAbility();
//     Await testEngine.resolveTopOfStack({});
//   });
// });
//
