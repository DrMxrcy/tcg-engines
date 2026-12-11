import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockAction, createMockCharacter } from "@tcg/lorcana-engine/testing";

// CR 1.8.1.4: damage >= Willpower banishes. 0 damage >= 0 (or negative) Willpower => banished at the next game state check.
const shrink = (n: number) =>
  createMockAction({
    id: "x4-shrink-" + n,
    name: "X4 Shrink " + n,
    cost: 1,
    abilities: [
      {
        type: "action",
        effect: {
          type: "modify-stat",
          stat: "willpower",
          modifier: -n,
          duration: "this-turn",
          target: { selector: "chosen", count: 1, owner: "any", zones: ["play"], cardTypes: ["character"] },
        },
      },
    ],
  });
const mk = (id: string) => createMockCharacter({ id, name: id, cost: 1, willpower: 3 });
const s2 = shrink(2), s3 = shrink(3), s5 = shrink(5);

describe("Willpower reduction to 0 / below on an undamaged character", () => {
  it("CONTROL: -2 on W3 leaves it at W1 in play", () => {
    const c = mk("x4-c-control");
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s2], inkwell: 1, deck: 2 }, { play: [c], deck: 2 });
    expect(t.asPlayerOne().getDerivedWillpowerForCard(c)).toBe(3);
    expect(t.asPlayerOne().playCard(s2, { targets: [c] })).toBeSuccessfulCommand();
    expect(t.asPlayerTwo().getCardZone(c)).toBe("play");
    expect(t.asPlayerOne().getDerivedWillpowerForCard(c)).toBe(1);
  });
  it("-3 on undamaged W3 (Willpower 0, damage 0) is banished", () => {
    const c = mk("x4-c-zero");
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s3], inkwell: 1, deck: 2 }, { play: [c], deck: 2 });
    expect(t.asPlayerTwo().getCardZone(c)).toBe("play");
    expect(t.asPlayerOne().playCard(s3, { targets: [c] })).toBeSuccessfulCommand();
    expect(t.asPlayerOne().getDerivedWillpowerForCard(c)).toBe(0); // control: the reduction applied
    expect(t.asPlayerTwo().getDamage(c)).toBe(0);
    expect(t.asPlayerTwo().getCardZone(c)).toBe("discard");
  });
  it("-5 on undamaged W3 (negative Willpower) is banished", () => {
    const c = mk("x4-c-neg");
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [s5], inkwell: 1, deck: 2 }, { play: [c], deck: 2 });
    expect(t.asPlayerOne().playCard(s5, { targets: [c] })).toBeSuccessfulCommand();
    expect(t.asPlayerOne().getDerivedWillpowerForCard(c)).toBe(-2); // control: the reduction applied
    expect(t.asPlayerTwo().getCardZone(c)).toBe("discard");
  });
});
