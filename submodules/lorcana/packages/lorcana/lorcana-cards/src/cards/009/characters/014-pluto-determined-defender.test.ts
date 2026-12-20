// LEGACY IMPLEMENTATION: FOR REFERENCE ONLY. AFTER MIGRATION REMOVE THIS!
// /**
//  * @jest-environment node
//  */
//
// Import { describe, expect, it } from "@jest/globals";
// Import { plutoDeterminedDefender } from "@lorcanito/lorcana-engine/cards/009/index";
// Import { TestEngine } from "@lorcanito/lorcana-engine/rules/testEngine";
//
// Describe("Pluto - Determined Defender", () => {
//   It.skip("**Shift** 5 _(You may pay 5 {I} to play this on top of one of your characters named Pluto.)_", async () => {
//     Const testEngine = new TestEngine({
//       Play: [plutoDeterminedDefender],
//     });
//
//     Const cardUnderTest = testEngine.getCardModel(plutoDeterminedDefender);
//     Expect(cardUnderTest.hasShift).toBe(true);
//   });
//
//   It.skip("**Bodyguard** _(This character may enter play exerted. An opposing character who challenges one of your characters must choose one with Bodyguard if able.)_", async () => {
//     Const testEngine = new TestEngine({
//       Play: [plutoDeterminedDefender],
//     });
//
//     Const cardUnderTest = testEngine.getCardModel(plutoDeterminedDefender);
//     Expect(cardUnderTest.hasBodyguard).toBe(true);
//   });
//
//   It.skip("**GUARD DOG** At the start of your turn, remove up to 3 damage from this character.", async () => {
//     Const testEngine = new TestEngine({
//       Inkwell: plutoDeterminedDefender.cost,
//       Play: [plutoDeterminedDefender],
//       Hand: [plutoDeterminedDefender],
//     });
//
//     Await testEngine.playCard(plutoDeterminedDefender);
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

describe("Pluto - Determined Defender — official rulings (CHORE-121)", () => {
  it("ruling: Guard Dog removes up to 3 damage, so you can choose to remove 0", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: plutoDeterminedDefender, damage: 3, isDrying: false }], deck: 2 },
      { deck: 2 },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(
      testEngine.asPlayerOne().resolvePendingByCard(plutoDeterminedDefender, { amount: 0 }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getDamage(plutoDeterminedDefender)).toBe(3);
  });

  it("ruling: when played with Shift, Pluto can also use Bodyguard to enter play exerted", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: plutoFriendlyPooch, isDrying: false }],
      hand: [plutoDeterminedDefender],
      inkwell: 5,
      deck: 2,
    });
    const shiftTarget = testEngine.findCardInstanceId(plutoFriendlyPooch, "play", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().playCard(plutoDeterminedDefender, {
        cost: { cost: "shift", shiftTarget },
        enterPlayExerted: true,
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(plutoDeterminedDefender)).toBe("play");
    expect(testEngine.getCardsUnder(plutoDeterminedDefender)).toEqual([shiftTarget]);
    expect(testEngine.asPlayerOne().isExerted(plutoDeterminedDefender)).toBe(true);
  });
});
