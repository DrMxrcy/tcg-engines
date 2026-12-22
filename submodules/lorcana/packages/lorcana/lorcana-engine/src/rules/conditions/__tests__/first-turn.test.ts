import { describe, expect, it } from "bun:test";
import type { Condition } from "@tcg/lorcana-types";
import { evaluateActionCondition } from "../../../runtime-moves/resolution/action-effects/action-condition-evaluator";
import {
  createCardPlayed,
  createTestContext,
  PLAYER_ONE,
  PLAYER_TWO,
} from "../../../testing/unit-harness";

const condition: Condition = { type: "first-turn" };

describe("first-turn", () => {
  function evaluateFor(playerId: typeof PLAYER_ONE | typeof PLAYER_TWO, turnsCompleted: number) {
    const ctx = createTestContext({ otp: PLAYER_ONE, currentPlayer: playerId });
    ctx.G.turnsCompletedByPlayer[playerId] = turnsCompleted;
    const cardPlayed = createCardPlayed({ cardId: "src", playerId });
    return evaluateActionCondition(condition, ctx, cardPlayed, {});
  }

  it("is true before the player has completed a turn, whoever went first", () => {
    expect(evaluateFor(PLAYER_ONE, 0)).toBe(true);
    expect(evaluateFor(PLAYER_TWO, 0)).toBe(true);
  });

  it("is false once the player has completed a turn", () => {
    expect(evaluateFor(PLAYER_ONE, 1)).toBe(false);
    expect(evaluateFor(PLAYER_TWO, 1)).toBe(false);
  });
});
