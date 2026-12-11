import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, createMockCharacter } from "@tcg/lorcana-engine/testing";

// CR 8.10.2 shifted onto exerted => enters exerted; 8.10.4 dry/drying inherited; 8.10.6 retains damage;
// 8.10.7 / 5.1.1.7 the stack (all cards under) stays under the new top card.
const base = createMockCharacter({ id: "x7-base", name: "X7 Base", cost: 2, willpower: 6 });
const under1 = createMockCharacter({ id: "x7-under1", name: "X7 Base", cost: 2 });
const shifter = createMockCharacter({
  id: "x7-shifter", name: "X7 Base", version: "Shifter", cost: 5, willpower: 6,
  abilities: [{ id: "x7-shift", keyword: "Shift", type: "keyword", shiftTarget: "X7 Base", cost: { ink: 1 }, text: "Shift 1" }],
});

const setup = (drying: boolean, exerted: boolean) => {
  const t = LorcanaMultiplayerTestEngine.createWithFixture({
    hand: [shifter],
    play: [{ card: base, exerted, damage: 3, isDrying: drying, cardsUnder: [under1] }],
    inkwell: 1,
    deck: 2,
  });
  return t;
};
const doShift = (t: ReturnType<typeof setup>) => {
  const target = t.findCardInstanceId(base, "play", PLAYER_ONE);
  return t.asPlayerOne().playCard(shifter, { cost: { cost: "shift", shiftTarget: target } as any });
};

describe("Shift onto a damaged, exerted character with cards under it", () => {
  it("CONTROL: setup has damage 3, exerted, one card under, dry", () => {
    const t = setup(false, true);
    expect(t.asPlayerOne().getDamage(base)).toBe(3);
    expect(t.asPlayerOne().isExerted(base)).toBe(true);
    expect(t.asPlayerOne().isDrying(base)).toBe(false);
    expect(t.getCardsUnder(base).length).toBe(1);
  });
  it("keeps damage, enters exerted, stays dry, stack = old stack + old top", () => {
    const t = setup(false, true);
    expect(doShift(t)).toBeSuccessfulCommand();
    expect(t.asPlayerOne().getCardZone(shifter)).toBe("play");
    expect(t.asPlayerOne().getDamage(shifter)).toBe(3);
    expect(t.asPlayerOne().isExerted(shifter)).toBe(true);
    expect(t.asPlayerOne().isDrying(shifter)).toBe(false);
    expect(t.getCardsUnder(shifter).length).toBe(2);
  });
  it("shifting onto a ready, drying character enters ready and drying (8.10.4)", () => {
    const t = setup(true, false);
    expect(t.asPlayerOne().isDrying(base)).toBe(true); // control
    expect(doShift(t)).toBeSuccessfulCommand();
    expect(t.asPlayerOne().getDamage(shifter)).toBe(3);
    expect(t.asPlayerOne().isExerted(shifter)).toBe(false);
    expect(t.asPlayerOne().isDrying(shifter)).toBe(true);
  });
});
