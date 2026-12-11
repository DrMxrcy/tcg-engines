import { afterEach, describe, expect, it } from "bun:test";
import type { Condition } from "@tcg/lorcana-types";
import { evaluateActionCondition } from "../../../runtime-moves/resolution/action-effects/action-condition-evaluator";
import { createCardPlayed, createTestContext, PLAYER_ONE } from "../../../testing/unit-harness";

const originalNodeEnv = process.env.NODE_ENV;

function evaluate(condition: Condition): boolean {
  return evaluateActionCondition(
    condition,
    createTestContext(),
    createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
    {},
  );
}

describe("if", () => {
  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
  });

  it("always returns false — legacy parser catch-all intentionally unsupported at runtime", () => {
    const condition = { type: "if" } as unknown as Condition;
    expect(evaluate(condition)).toBe(false);
  });

  it("throws in development builds instead of silently returning false", () => {
    process.env.NODE_ENV = "development";
    const condition = { type: "if", expression: "free text" } as unknown as Condition;
    expect(() => evaluate(condition)).toThrow('Unsupported condition type "if"');
  });

  it("an unknown condition type returns false in production and throws in development", () => {
    const condition = { type: "no-such-condition" } as unknown as Condition;
    process.env.NODE_ENV = "production";
    expect(evaluate(condition)).toBe(false);
    process.env.NODE_ENV = "development";
    expect(() => evaluate(condition)).toThrow('Unsupported condition type "no-such-condition"');
  });
});
