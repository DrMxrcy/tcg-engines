// LEGACY IMPLEMENTATION: FOR REFERENCE ONLY. AFTER MIGRATION REMOVE THIS!
// /**
//  * @jest-environment node
//  */
//
// Import { describe, it } from "@jest/globals";
// Import { lefouInstigator } from "@lorcanito/lorcana-engine/cards/009/index";
// Import { TestEngine } from "@lorcanito/lorcana-engine/rules/testEngine";
//
// Describe("Lefou - Instigator", () => {
//   It.skip("**FAN THE FLAMES** When you play this character, ready chosen character. They can't quest for the rest of this turn.", async () => {
//     Const testEngine = new TestEngine({
//       Inkwell: lefouInstigator.cost,
//       Hand: [lefouInstigator],
//     });
//
//     Await testEngine.playCard(lefouInstigator);
//     Await testEngine.acceptOptionalLayer();
//     Await testEngine.resolveTopOfStack({});
//   });
// });
//

import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { elsaSpiritOfWinter } from "./043-elsa-spirit-of-winter";
import { lefouInstigator } from "./103-lefou-instigator";

const opposingCharacterOne = createMockCharacter({
  id: "lefou-009-inst-ruling-opp-char-1",
  name: "Opposing Character One",
  cost: 2,
  strength: 2,
  willpower: 3,
  lore: 1,
});

const opposingCharacterTwo = createMockCharacter({
  id: "lefou-009-inst-ruling-opp-char-2",
  name: "Opposing Character Two",
  cost: 3,
  strength: 3,
  willpower: 4,
  lore: 1,
});

describe("LeFou - Instigator — official rulings (CHORE-121)", () => {
  it("ruling: characters exerted by Elsa - Spirit of Winter's Deep Freeze can still be readied by Fan the Flames on their next turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [elsaSpiritOfWinter],
        inkwell: elsaSpiritOfWinter.cost,
        deck: 2,
      },
      {
        play: [opposingCharacterOne, opposingCharacterTwo],
        hand: [lefouInstigator],
        inkwell: lefouInstigator.cost,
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
    expect(testEngine.asPlayerTwo().isExerted(opposingCharacterOne)).toBe(true);
    expect(testEngine.asPlayerTwo().isExerted(opposingCharacterTwo)).toBe(true);

    expect(testEngine.asPlayerTwo().playCard(lefouInstigator)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().resolvePendingByCard(lefouInstigator, {
        targets: [opposingCharacterOne],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerTwo().isExerted(opposingCharacterOne)).toBe(false);
    expect(testEngine.hasRestriction(opposingCharacterOne, "cant-quest")).toBe(true);
    expect(testEngine.asPlayerTwo().isExerted(opposingCharacterTwo)).toBe(true);
  });
});
