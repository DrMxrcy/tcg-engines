import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockAction, PLAYER_ONE, PLAYER_TWO } from "@tcg/lorcana-engine/testing";

const both = createMockAction({
  id: "t7-both", name: "Both Gain", cost: 1,
  abilities: [{ type: "action", effect: { type: "gain-lore", amount: 1, target: "EACH_PLAYER" } }],
} as any);

describe("T7 lore tie", () => {
  it("active player (P2) wins when both reach 20 from one effect", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { lore: 19, deck: 3 },
      { lore: 19, hand: [both], inkwell: 1, deck: 3 },
    );
    expect(e.getAuthoritativeState().ctx.status.gameEnded).toBeFalsy();
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().playCard(both)).toBeSuccessfulCommand();
    // control: both at 20
    expect(e.getLore(PLAYER_ONE)).toBe(20);
    expect(e.getLore(PLAYER_TWO)).toBe(20);
    expect(e.getAuthoritativeState().ctx.status.gameEnded).toBe(true);
    expect(e.getAuthoritativeState().ctx.status.winner).toBe(PLAYER_TWO);
  });
});
