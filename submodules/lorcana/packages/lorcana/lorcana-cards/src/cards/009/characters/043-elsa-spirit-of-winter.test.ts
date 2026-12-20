// LEGACY IMPLEMENTATION: FOR REFERENCE ONLY. AFTER MIGRATION REMOVE THIS!
// /**
//  * @jest-environment node
//  */
//
// Import { describe, expect, it } from "@jest/globals";
// Import { elsaSpiritOfWinter } from "@lorcanito/lorcana-engine/cards/009/index";
// Import { TestEngine } from "@lorcanito/lorcana-engine/rules/testEngine";
//
// Describe("Elsa - Spirit of Winter", () => {
//   It.skip("**Shift** 6 _(You may pay 6 {I} to play this on top of one of your characters named Elsa.)_", async () => {
//     Const testEngine = new TestEngine({
//       Play: [elsaSpiritOfWinter],
//     });
//
//     Const cardUnderTest = testEngine.getCardModel(elsaSpiritOfWinter);
//     Expect(cardUnderTest.hasShift).toBe(true);
//   });
//
//   It.skip("**DEEP FREEZE** When you play this character, exert up to 2 chosen characters. They can't ready at the start of their next turn.", async () => {
//     Const testEngine = new TestEngine({
//       Inkwell: elsaSpiritOfWinter.cost,
//       Hand: [elsaSpiritOfWinter],
//     });
//
//     Await testEngine.playCard(elsaSpiritOfWinter);
//     Await testEngine.acceptOptionalLayer();
//     Await testEngine.resolveTopOfStack({});
//   });
// });
//

import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { fanTheFlames } from "../../001/actions/131-fan-the-flames";
import { elsaSpiritOfWinter } from "./043-elsa-spirit-of-winter";

const opposingCharacterOne = createMockCharacter({
  id: "elsa-009-sow-ruling-opp-char-1",
  name: "Opposing Character One",
  cost: 2,
  strength: 2,
  willpower: 3,
  lore: 1,
});

const opposingCharacterTwo = createMockCharacter({
  id: "elsa-009-sow-ruling-opp-char-2",
  name: "Opposing Character Two",
  cost: 3,
  strength: 3,
  willpower: 4,
  lore: 1,
});

describe("Elsa - Spirit of Winter — official rulings (CHORE-121)", () => {
  it("ruling: characters exerted by Deep Freeze can still be readied by Fan the Flames on their next turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [elsaSpiritOfWinter],
        inkwell: elsaSpiritOfWinter.cost,
        deck: 2,
      },
      {
        play: [opposingCharacterOne, opposingCharacterTwo],
        hand: [fanTheFlames],
        inkwell: fanTheFlames.cost,
        deck: 2,
      },
    );

    expect(testEngine.asPlayerOne().playCard(elsaSpiritOfWinter)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(elsaSpiritOfWinter, {
        targets: [opposingCharacterOne, opposingCharacterTwo],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    // Deep Freeze kept them exerted through the Ready step.
    expect(testEngine.asPlayerTwo().isExerted(opposingCharacterOne)).toBe(true);
    expect(testEngine.asPlayerTwo().isExerted(opposingCharacterTwo)).toBe(true);

    expect(
      testEngine.asPlayerTwo().playCard(fanTheFlames, { targets: [opposingCharacterOne] }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerTwo().isExerted(opposingCharacterOne)).toBe(false);
    expect(testEngine.asPlayerTwo().isExerted(opposingCharacterTwo)).toBe(true);
  });
});
