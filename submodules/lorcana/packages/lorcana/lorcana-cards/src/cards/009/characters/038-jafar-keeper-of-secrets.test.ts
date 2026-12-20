// LEGACY IMPLEMENTATION: FOR REFERENCE ONLY. AFTER MIGRATION REMOVE THIS!
// /**
//  * @jest-environment node
//  */
//
// Import { describe, it } from "@jest/globals";
// Import { jafarKeeperOfSecrets } from "@lorcanito/lorcana-engine/cards/009/index";
// Import { TestEngine } from "@lorcanito/lorcana-engine/rules/testEngine";
//
// Describe("Jafar - Keeper of Secrets", () => {
//   It.skip("**HIDDEN WONDERS** This character gets +1 {S} for each card in your hand.", async () => {
//     Const testEngine = new TestEngine({
//       Inkwell: jafarKeeperOfSecrets.cost,
//       Play: [jafarKeeperOfSecrets],
//       Hand: [jafarKeeperOfSecrets],
//     });
//
//     Await testEngine.playCard(jafarKeeperOfSecrets);
//
//     Await testEngine.resolveOptionalAbility();
//     Await testEngine.resolveTopOfStack({});
//   });
// });
//

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { flynnRiderCharmingRogue } from "../../001/characters/074-flynn-rider-charming-rogue";
import { flounderVoiceOfReason } from "./147-flounder-voice-of-reason";
import { jafarKeeperOfSecrets } from "./038-jafar-keeper-of-secrets";
import { queenOfHeartsSensingWeakness } from "./120-queen-of-hearts-sensing-weakness";

const handCardA = createMockCharacter({
  id: "jafar-009-kos-hand-a",
  name: "Hand Card A",
  cost: 1,
});

const handCardB = createMockCharacter({
  id: "jafar-009-kos-hand-b",
  name: "Hand Card B",
  cost: 1,
});

describe("Jafar - Keeper of Secrets — official rulings (CHORE-121)", () => {
  it("ruling: with Queen of Hearts - Sensing Weakness and 1 card in hand, Jafar challenging Flounder - Voice of Reason deals 2 damage (the draw happens before damage)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: jafarKeeperOfSecrets, isDrying: false }, queenOfHeartsSensingWeakness],
        hand: [handCardA],
        deck: 3,
      },
      {
        play: [{ card: flounderVoiceOfReason, exerted: true }],
        deck: 3,
      },
    );

    expect(testEngine.asPlayerOne().getCardStrength(jafarKeeperOfSecrets)).toBe(1);

    expect(
      testEngine.asPlayerOne().challenge(jafarKeeperOfSecrets, flounderVoiceOfReason),
    ).toBeSuccessfulCommand();
    expect(
      testEngine
        .asPlayerOne()
        .resolvePendingByCard(queenOfHeartsSensingWeakness, { resolveOptional: true }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getZonesCardCount(PLAYER_ONE).hand).toBe(2);
    // Flounder (2 willpower) takes 2 damage and is banished.
    expect(testEngine.asPlayerTwo().getCardZone(flounderVoiceOfReason)).toBe("discard");
  });

  it("ruling: Flynn Rider - Charming Rogue's discard happens before challenge damage, so Jafar with 2 cards deals only 1 damage", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: jafarKeeperOfSecrets, isDrying: false }],
        hand: [handCardA, handCardB],
        deck: 1,
      },
      {
        play: [{ card: flynnRiderCharmingRogue, exerted: true }],
        deck: 1,
      },
    );

    const handCardId = testEngine.findCardInstanceId(handCardA, "hand", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().challenge(jafarKeeperOfSecrets, flynnRiderCharmingRogue),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().resolvePendingByCard(flynnRiderCharmingRogue),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().respondWith(handCardId)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getZonesCardCount(PLAYER_ONE).hand).toBe(1);
    // Flynn (2 willpower) survives with exactly 1 damage from Jafar's +1 Strength.
    expect(testEngine.asPlayerTwo().getCardZone(flynnRiderCharmingRogue)).toBe("play");
    expect(testEngine.asPlayerTwo().getDamage(flynnRiderCharmingRogue)).toBe(1);
  });
});
