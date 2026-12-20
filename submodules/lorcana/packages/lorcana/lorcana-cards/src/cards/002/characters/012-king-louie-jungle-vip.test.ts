import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { kingLouieJungleVip } from "./012-king-louie-jungle-vip";
import { aladdinStreetRat } from "../../001/characters/105-aladdin-street-rat";

const kingLouieWeakDefender = createMockCharacter({
  id: "king-louie-weak-defender",
  name: "Weak Defender",
  cost: 2,
  strength: 2,
  willpower: 3,
});

describe("King Louie - Jungle VIP", () => {
  it("LAY IT ON THE LINE - When another character is banished, remove up to 2 damage", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: kingLouieJungleVip, damage: 3 }, { card: aladdinStreetRat }],
    });

    const kingId = testEngine.findCardInstanceId(kingLouieJungleVip, "play");
    const aladdinId = testEngine.findCardInstanceId(aladdinStreetRat, "play");

    // Deal lethal damage
    testEngine.asServer().manualSetDamage(aladdinId, 10);

    // Pass turn to force state check and banishment
    testEngine.asServer().passTurn();

    // Resolve the trigger as Player 1 (Controller of King Louie)
    testEngine.asPlayerOne().resolvePendingByCard(kingLouieJungleVip);

    // Verify damage is reduced
    const king = testEngine.asServer().getCard(kingId);
    expect(king.damage).toBeLessThan(3);
    expect(king.damage).toBe(1);
  });

  // RULING FAILS (CHORE-121, BUG-165): engine still queues LAY IT ON THE LINE for King Louie banished in the same challenge (bag count 1)
  it.skip("ruling: King Louie banished in the same challenge cannot use Lay It On The Line", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: kingLouieJungleVip, damage: 6, isDrying: false }],
        deck: 2,
      },
      {
        play: [{ card: kingLouieWeakDefender, exerted: true }],
        deck: 2,
      },
    );

    expect(
      testEngine.asPlayerOne().challenge(kingLouieJungleVip, kingLouieWeakDefender),
    ).toBeSuccessfulCommand();

    // Both characters are dealt damage and banished at the same time.
    expect(testEngine.asPlayerTwo().getCardZone(kingLouieWeakDefender)).toBe("discard");
    expect(testEngine.asPlayerOne().getCardZone(kingLouieJungleVip)).toBe("discard");
    // King Louie is no longer in play, so his ability cannot be used.
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
  });
});
