// LEGACY IMPLEMENTATION: FOR REFERENCE ONLY. AFTER MIGRATION REMOVE THIS!
// /**
//  * @jest-environment node
//  */
//
// Import { describe, it } from "@jest/globals";
// Import { plutoFriendlyPooch } from "@lorcanito/lorcana-engine/cards/009/index";
// Import { TestEngine } from "@lorcanito/lorcana-engine/rules/testEngine";
//
// Describe("Pluto - Friendly Pooch", () => {
//   It.skip("**GOOD DOG** {E} – You pay 1 {I} less for the next character you play this turn.", async () => {
//     Const testEngine = new TestEngine({
//       Inkwell: plutoFriendlyPooch.cost,
//       Play: [plutoFriendlyPooch],
//       Hand: [plutoFriendlyPooch],
//     });
//
//     Await testEngine.playCard(plutoFriendlyPooch);
//
//     Await testEngine.resolveOptionalAbility();
//     Await testEngine.resolveTopOfStack({});
//   });
// });
//

import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import { plutoDeterminedDefender } from "./014-pluto-determined-defender";
import { plutoFriendlyPooch } from "./021-pluto-friendly-pooch";

describe("Pluto - Friendly Pooch — official rulings (CHORE-121)", () => {
  it("ruling: Good Dog reduces the ink paid for a character's Shift cost", () => {
    // Pluto - Determined Defender has Shift 5; with Good Dog, 4 ink is enough.
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: plutoFriendlyPooch, isDrying: false }],
      hand: [plutoDeterminedDefender],
      inkwell: 4,
      deck: 2,
    });
    const shiftTarget = testEngine.findCardInstanceId(plutoFriendlyPooch, "play", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().activateAbility(plutoFriendlyPooch, { ability: "GOOD DOG" }),
    ).toBeSuccessfulCommand();

    expect(
      testEngine.asPlayerOne().playCard(plutoDeterminedDefender, {
        cost: { cost: "shift", shiftTarget },
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(plutoDeterminedDefender)).toBe("play");
    expect(testEngine.getCardsUnder(plutoDeterminedDefender)).toEqual([shiftTarget]);
  });
});
