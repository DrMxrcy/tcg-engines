import { describe, expect, it } from "bun:test";
import type { ZoneId } from "@tcg/lorcana-engine";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { theLeviathanGuardianOfAtlantis } from "./125-the-leviathan-guardian-of-atlantis";

// Handoff 3 item 11a. "banish any number of chosen opposing characters with total {S}
// 10 or less." A single 11-strength character exceeds the limit and can't be chosen
// (CR 6.1.3.1 limiters, CR 1.7.7); a single 10-strength character is within it.
const fodderA = createMockCharacter({ id: "lev-single-fodder-a", name: "Fodder A", cost: 1 });
const fodderB = createMockCharacter({ id: "lev-single-fodder-b", name: "Fodder B", cost: 1 });
const strength11 = createMockCharacter({
  id: "lev-single-s11",
  name: "Strength Eleven",
  cost: 8,
  strength: 11,
  willpower: 11,
});
const strength10 = createMockCharacter({
  id: "lev-single-s10",
  name: "Strength Ten",
  cost: 8,
  strength: 10,
  willpower: 11,
});

function setup(opposing: (typeof strength11)[]) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    {
      hand: [theLeviathanGuardianOfAtlantis],
      inkwell: theLeviathanGuardianOfAtlantis.cost,
      deck: [fodderA, fodderB],
    },
    { play: opposing, deck: 5 },
  );
  for (const fodder of [fodderA, fodderB]) {
    const id = g.findCardInstanceId(fodder, "deck", PLAYER_ONE);
    expect(
      g.asServer().manualMoveCard(id, `discard:${PLAYER_ONE}` as ZoneId),
    ).toBeSuccessfulCommand();
  }
  return g;
}

describe("The Leviathan - Guardian of Atlantis - single-target strength limit", () => {
  it("a lone 11-strength opposing character can't be banished", () => {
    const g = setup([strength11]);
    expect(g.asPlayerOne().playCard(theLeviathanGuardianOfAtlantis)).toBeSuccessfulCommand();
    if (g.asPlayerOne().getPendingEffects().length > 0 || g.asPlayerOne().getBagCount() > 0) {
      g.asPlayerOne().resolvePendingByCard(theLeviathanGuardianOfAtlantis, {
        resolveOptional: true,
        targets: [strength11],
      });
    }
    expect(g.asPlayerTwo().getCardZone(strength11)).toBe("play");
  });

  it("a lone 10-strength opposing character can be banished", () => {
    const g = setup([strength10]);
    expect(g.asPlayerOne().playCard(theLeviathanGuardianOfAtlantis)).toBeSuccessfulCommand();
    expect(
      g.asPlayerOne().resolvePendingByCard(theLeviathanGuardianOfAtlantis, {
        resolveOptional: true,
        targets: [strength10],
      }),
    ).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getCardZone(strength10)).toBe("discard");
  });

  it("with 10- and 11-strength opponents, choosing the 11 is not accepted and it stays in play", () => {
    const g = setup([strength10, strength11]);
    expect(g.asPlayerOne().playCard(theLeviathanGuardianOfAtlantis)).toBeSuccessfulCommand();
    g.asPlayerOne().resolvePendingByCard(theLeviathanGuardianOfAtlantis, {
      resolveOptional: true,
      targets: [strength11],
    });
    expect(g.asPlayerTwo().getCardZone(strength11)).toBe("play");
  });
});
