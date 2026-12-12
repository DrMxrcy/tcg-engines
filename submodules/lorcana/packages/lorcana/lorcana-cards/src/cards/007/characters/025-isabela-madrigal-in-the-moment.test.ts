import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { isabelaMadrigalInTheMoment } from "./025-isabela-madrigal-in-the-moment";

const singer = createMockCharacter({ id: "isabela-itm-singer", name: "Singer", cost: 5 });
const song = createMockSong({
  id: "isabela-itm-song",
  name: "Test Song",
  cost: 1,
  text: "A song.",
});
const attacker = createMockCharacter({
  id: "isabela-itm-attacker",
  name: "Attacker",
  cost: 1,
  strength: 3,
  willpower: 5,
});

describe("Isabela Madrigal - In the Moment", () => {
  describe("I'M TIRED OF PERFECT", () => {
    it("can't be challenged through the opponent's turn, until the start of your next turn", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: isabelaMadrigalInTheMoment, exerted: true }, singer],
          hand: [song],
          deck: 5,
        },
        { play: [attacker], deck: 5 },
      );

      expect(testEngine.hasRestriction(isabelaMadrigalInTheMoment, "cant-be-challenged")).toBe(
        false,
      );
      expect(testEngine.asPlayerOne().singSong(song, singer)).toBeSuccessfulCommand();
      testEngine.asPlayerOne().resolveAllBagEffects();
      expect(testEngine.hasRestriction(isabelaMadrigalInTheMoment, "cant-be-challenged")).toBe(
        true,
      );

      // Opponent's turn: the restriction still holds and the challenge is rejected.
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.hasRestriction(isabelaMadrigalInTheMoment, "cant-be-challenged")).toBe(
        true,
      );
      expect(testEngine.asPlayerTwo().challenge(attacker, isabelaMadrigalInTheMoment).success).toBe(
        false,
      );
      expect(testEngine.asPlayerTwo().getCard(isabelaMadrigalInTheMoment).damage).toBe(0);

      // Start of your next turn: the effect has ended.
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.hasRestriction(isabelaMadrigalInTheMoment, "cant-be-challenged")).toBe(
        false,
      );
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
//   HesATramp,
//   IsabelaMadrigalInTheMoment,
//   LadyMissParkAvenue,
//   SoMuchToGive,
//   TheTroubadourMusicalNarrator,
// } from "@lorcanito/lorcana-engine/cards/007";
// Import { TestEngine } from "@lorcanito/lorcana-engine/rules/testEngine";
//
// Describe("Isabela Madrigal - In the Moment", () => {
//   It("I WILL NOT BE PERFECT Every time one of your characters sings a song, this character cannot be challenged until the start of your next turn.", async () => {
//     Const testEngine = new TestEngine(
//       {
//         Deck: 2,
//         Inkwell: isabelaMadrigalInTheMoment.cost,
//         Play: [isabelaMadrigalInTheMoment, theTroubadourMusicalNarrator],
//         Hand: [hesATramp, soMuchToGive],
//       },
//       {
//         Play: [ladyMissParkAvenue],
//       },
//     );
//     Const cardUnderTest = testEngine.getCardModel(isabelaMadrigalInTheMoment);
//     Const anotherSinger = testEngine.getCardModel(theTroubadourMusicalNarrator);
//     Const attacker = testEngine.getCardModel(ladyMissParkAvenue);
//
//     Await testEngine.singSong({
//       Singer: theTroubadourMusicalNarrator,
//       Song: hesATramp,
//     });
//     Await testEngine.resolveTopOfStack({
//       Targets: [theTroubadourMusicalNarrator],
//     });
//
//     Expect(cardUnderTest.canBeChallenged(attacker)).toBe(false);
//
//     Await testEngine.singSong({
//       Singer: isabelaMadrigalInTheMoment,
//       Song: soMuchToGive,
//     });
//     Await testEngine.resolveTopOfStack({
//       Targets: [isabelaMadrigalInTheMoment],
//     });
//
//     Await testEngine.passTurn();
//
//     Expect(cardUnderTest.canBeChallenged(attacker)).toBe(false);
//     Expect(anotherSinger.canBeChallenged(attacker)).toBe(true);
//   });
// });
//
