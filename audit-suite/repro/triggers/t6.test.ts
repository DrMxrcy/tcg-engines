import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { chiefBogoCommandingOfficer } from "../../008/characters/018-chief-bogo-commanding-officer";

const bg = createMockCharacter({
  id: "t6-bg", name: "Bodyguard", cost: 3, strength: 1, willpower: 1,
  abilities: [{ type: "keyword", keyword: "Bodyguard", text: "Bodyguard" }],
} as any);
const strongP1 = createMockCharacter({
  id: "t6-bgstrong", name: "BG Weak", cost: 3, strength: 1, willpower: 1,
  abilities: [{ type: "keyword", keyword: "Bodyguard", text: "Bodyguard" }],
} as any);
const big = createMockCharacter({ id: "t6-big", name: "Big", cost: 3, strength: 4, willpower: 6 });
const top = createMockCharacter({ id: "t6-top", name: "Top", cost: 2, strength: 1, willpower: 1 });

describe("T6 Chief Bogo", () => {
  it("control: fires on opponent's turn when bodyguard is banished in challenge", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [chiefBogoCommandingOfficer, { card: bg, exerted: true }], deck: [top, top, top] },
      { play: [big], deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(big, bg)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(bg)).toBe("discard");
    expect(e.asPlayerOne().getBagCount()).toBe(1);
  });
  it("must NOT fire on own turn when own bodyguard is banished challenging", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [chiefBogoCommandingOfficer, { card: strongP1 }], deck: [top, top, top] },
      { play: [{ card: big, exerted: true }], deck: 3 },
    );
    expect(e.asPlayerOne().challenge(strongP1, big)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(strongP1)).toBe("discard");
    console.log("BAG6", JSON.stringify(e.asPlayerOne().getBagEffects().map((b: any) => b.payload?.abilityName)), e.asPlayerOne().getBagCount(), e.asPlayerTwo().getBagCount());
    expect(e.asPlayerOne().getBagCount()).toBe(0);
  });
});
