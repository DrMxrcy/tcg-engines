import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { chiefBogoCommandingOfficer } from "../../008/characters/018-chief-bogo-commanding-officer";
import { cheshireCatNotAllThere } from "../../001/characters/071-cheshire-cat-not-all-there";

const bgAttacker = createMockCharacter({
  id: "t6b-bg", name: "Bodyguard Attacker", cost: 3, strength: 6, willpower: 6,
  abilities: [{ type: "keyword", keyword: "Bodyguard", text: "Bodyguard" }],
} as any);
const top = createMockCharacter({ id: "t6b-top", name: "Top", cost: 2, strength: 1, willpower: 1 });

describe("T6b Chief Bogo during own turn with opponent holding priority", () => {
  it("must NOT fire on own turn when P2's Cheshire Cat trigger banishes own Bodyguard", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [chiefBogoCommandingOfficer, bgAttacker], deck: [top, top, top] },
      { play: [{ card: cheshireCatNotAllThere, exerted: true }], deck: 3 },
    );
    expect(e.asPlayerOne().challenge(bgAttacker, cheshireCatNotAllThere)).toBeSuccessfulCommand();
    console.log("BAG6b-0", e.getActivePlayer(), JSON.stringify(e.asPlayerTwo().getBagEffects().map((b: any) => [b.controllerId, b.payload?.abilityName])));
    expect(e.asPlayerTwo().resolvePendingByCard(cheshireCatNotAllThere)).toBeSuccessfulCommand();
    // control: P1's attacker was banished by the Cat trigger
    expect(e.asPlayerOne().getCardZone(bgAttacker)).toBe("discard");
    console.log("BAG6b-1", JSON.stringify(e.asPlayerOne().getBagEffects().map((b: any) => [b.controllerId, b.payload?.abilityName])));
    expect(e.asPlayerOne().getBagCount()).toBe(0);
  });
});
