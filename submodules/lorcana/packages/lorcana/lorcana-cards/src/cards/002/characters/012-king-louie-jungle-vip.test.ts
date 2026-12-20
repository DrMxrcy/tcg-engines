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

  it("ruling (set2-012 clarification, CR 7.4.3): King Louie banished in the same challenge stays banished", () => {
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

    // CR 7.4.3: cards leaving play together see each other, so LAY IT ON THE LINE
    // may go to the bag. Resolving it cannot remove damage to save King Louie.
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(kingLouieJungleVip),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    expect(testEngine.asPlayerOne().getCardZone(kingLouieJungleVip)).toBe("discard");
  });
});
