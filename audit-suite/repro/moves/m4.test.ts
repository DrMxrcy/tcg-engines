import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockItem } from "@tcg/lorcana-engine/testing";
import { marshmallowCrankyClimber } from "../../011/characters/053-marshmallow-cranky-climber";

const a = createMockCharacter({ id: "m4-a", name: "M4 A", cost: 2, strength: 2, willpower: 3, lore: 1 });
const b = createMockCharacter({ id: "m4-b", name: "M4 B", cost: 2, strength: 2, willpower: 3, lore: 1 });
const item = createMockItem({ id: "m4-item", name: "M4 Item", cost: 1 });

const mk = () => LorcanaMultiplayerTestEngine.createWithFixture(
  { play: [{ card: marshmallowCrankyClimber, isDrying: false }], deck: 5 },
  { play: [{ card: a, exerted: true, isDrying: false }, { card: b, exerted: true, isDrying: false }, { card: item, exerted: true }], deck: 5 },
);

describe("M4 Marshmallow limits characters only", () => {
  it("control: without Marshmallow all three ready", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 5 },
      { play: [{ card: a, exerted: true, isDrying: false }, { card: b, exerted: true, isDrying: false }, { card: item, exerted: true }], deck: 5 },
    );
    expect(t.isExerted(item)).toBe(true);
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(t.isExerted(a)).toBe(false);
    expect(t.isExerted(b)).toBe(false);
    expect(t.isExerted(item)).toBe(false);
  });
  it("exerted item still readies; only 1 character readies", () => {
    const t = mk();
    expect(t.asPlayerOne().quest(marshmallowCrankyClimber)).toBeSuccessfulCommand();
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    const r = t.asPlayerTwo().resolvePendingByCard(marshmallowCrankyClimber, { targets: [a] });
    expect(r).toBeSuccessfulCommand();
    expect(t.isExerted(a)).toBe(false); // control: chosen character readied
    expect(t.isExerted(b)).toBe(true); // control: limit applies to characters
    expect(t.isExerted(item)).toBe(false); // rule: items are not limited
  });
});
