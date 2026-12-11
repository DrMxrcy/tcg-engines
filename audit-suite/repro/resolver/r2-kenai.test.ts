import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO, createMockAction, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { kenaiProtectiveBrother } from "../../007/characters/030-kenai-protective-brother";
const ally = createMockCharacter({ id: "zz-r2-ally", name: "ZZ Ally", cost: 3, strength: 2, willpower: 5 });
const dmg = createMockCharacter({ id: "zz-r2-dmg", name: "ZZ Dmg", cost: 3, strength: 2, willpower: 5 });
describe("R2 Kenai", () => {
  it("control: damaged exerted ally is readied and healed", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: kenaiProtectiveBrother, exerted: true, isDrying: false }, { card: dmg, exerted: true, damage: 2 }], deck: 2 }, { deck: 2 });
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerOne().resolvePendingByCard(kenaiProtectiveBrother, { resolveOptional: true, targets: [dmg] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().isExerted(dmg)).toBe(false);
  });
  it("readies an UNDAMAGED exerted ally (ready is unconditional)", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: kenaiProtectiveBrother, exerted: true, isDrying: false }, { card: ally, exerted: true, damage: 0 }], deck: 2 }, { deck: 2 });
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getBagCount()).toBe(1);
    expect(g.asPlayerOne().resolvePendingByCard(kenaiProtectiveBrother, { resolveOptional: true, targets: [ally] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getDamage(ally)).toBe(0);
    expect(g.asPlayerOne().isExerted(ally)).toBe(false);
  });
});
