import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { iagoLoudmouthedParrot } from "./080-iago-loud-mouthed-parrot";

// Printed: "{E} - Chosen character gains Reckless during their next turn."
// "Their next turn" is the next turn of the chosen character's player.
describe("Iago - Loud-Mouthed Parrot: YOU GOT A PROBLEM? lasts during their next turn", () => {
  const opposing = createMockCharacter({
    id: "iago-test-opposing",
    name: "Opposing Character",
    cost: 2,
    strength: 2,
    willpower: 3,
  });
  const mine = createMockCharacter({
    id: "iago-test-mine",
    name: "My Character",
    cost: 2,
    strength: 2,
    willpower: 3,
  });

  it("an opposing character has Reckless during their next turn only", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [iagoLoudmouthedParrot], deck: 5 },
      { play: [opposing], deck: 5 },
    );

    expect(
      game
        .asPlayerOne()
        .activateAbility(iagoLoudmouthedParrot, { abilityIndex: 0, targets: [opposing] }),
    ).toBeSuccessfulCommand();
    expect(game.hasKeyword(opposing, "Reckless")).toBe(false);

    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.hasKeyword(opposing, "Reckless")).toBe(true);
    // Reckless: it can't quest and must challenge if able (exerted Iago is able).
    expect(game.asPlayerTwo().quest(opposing)).not.toBeSuccessfulCommand();
    expect(game.asPlayerTwo().passTurn()).not.toBeSuccessfulCommand();
    expect(game.asPlayerTwo().challenge(opposing, iagoLoudmouthedParrot)).toBeSuccessfulCommand();

    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(game.hasKeyword(opposing, "Reckless")).toBe(false);
  });

  it("a character of yours has Reckless during your next turn", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [iagoLoudmouthedParrot, mine], deck: 5 },
      { deck: 5 },
    );

    expect(
      game
        .asPlayerOne()
        .activateAbility(iagoLoudmouthedParrot, { abilityIndex: 0, targets: [mine] }),
    ).toBeSuccessfulCommand();
    expect(game.hasKeyword(mine, "Reckless")).toBe(false);

    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.hasKeyword(mine, "Reckless")).toBe(false);

    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(game.hasKeyword(mine, "Reckless")).toBe(true);
  });
});

// LEGACY IMPLEMENTATION: FOR REFERENCE ONLY. AFTER MIGRATION REMOVE THIS!
// /**
//  * @jest-environment node
//  */
//
// Import { describe, expect, it } from "@jest/globals";
// Import {
//   IagoLoudMouthedParrot,
//   JohnSilverAlienPirate,
// } from "@lorcanito/lorcana-engine/cards/001/characters/characters";
// Import { TestStore } from "@lorcanito/lorcana-engine/rules/testStore";
//
// Describe("Iago Silver - Loud-Mouthed Parrot", () => {
//   It("YOU GOT A PROBLEM? - {E} − Chosen character gains **Reckless** during their next turn. _(They can't quest and must challenge if able.)_", () => {
//     Const testStore = new TestStore(
//       {
//         Deck: 2,
//         Inkwell: iagoLoudmouthedParrot.cost,
//         Play: [iagoLoudmouthedParrot],
//       },
//       {
//         Deck: 2,
//         Play: [johnSilverAlienPirate],
//       },
//     );
//
//     Const cardUnderTest = testStore.getByZoneAndId(
//       "play",
//       IagoLoudMouthedParrot.id,
//     );
//     Const target = testStore.getByZoneAndId(
//       "play",
//       JohnSilverAlienPirate.id,
//       "player_two",
//     );
//
//     CardUnderTest.activate();
//     TestStore.resolveTopOfStack({ targetId: target.instanceId });
//
//     // Character gets "Reckless" on their turn
//     Expect(target.hasReckless).toBeFalsy();
//     TestStore.passTurn();
//     Expect(target.hasReckless).toBeTruthy();
//   });
// });
//
