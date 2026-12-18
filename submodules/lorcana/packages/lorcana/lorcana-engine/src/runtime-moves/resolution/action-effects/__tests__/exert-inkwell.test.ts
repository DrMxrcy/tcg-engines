import { describe, expect, it } from "bun:test";
import type { CardInstanceId } from "#core";
import type { ExertInkwellEffect } from "@tcg/lorcana-types";
import type { PlayCardExecutionContext } from "../types";
import { createCardPlayed, createTestContext, PLAYER_ONE } from "../../../../testing/unit-harness";
import { resolveExertInkwellEffect } from "../exert-inkwell-effect";

function readState(ctx: PlayCardExecutionContext, id: string): string | undefined {
  return (ctx.cards.get(id as CardInstanceId)?.meta as { state?: string } | undefined)?.state;
}

describe("exert-inkwell", () => {
  it("exerts every card in the controller's inkwell and no one else's", () => {
    const ctx = createTestContext({
      zoneCards: {
        "inkwell:player-one": ["ink1", "ink2", "ink3"],
        "inkwell:player-two": ["opp-ink"],
        "play:player-one": ["char"],
      },
      cardMeta: {
        ink1: { state: "ready" },
        ink2: { state: "exerted" },
        ink3: { state: "ready" },
        "opp-ink": { state: "ready" },
        char: { state: "ready" },
      },
    });
    const effect: ExertInkwellEffect = { type: "exert-inkwell", target: "CONTROLLER" };
    const resolutionInput: { eventSnapshot?: { lastEffectPerformed?: boolean } } = {};

    resolveExertInkwellEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      resolutionInput,
    );

    expect(["ink1", "ink2", "ink3"].map((id) => readState(ctx, id))).toEqual([
      "exerted",
      "exerted",
      "exerted",
    ]);
    expect(readState(ctx, "opp-ink")).toBe("ready");
    expect(readState(ctx, "char")).toBe("ready");
    expect(resolutionInput.eventSnapshot?.lastEffectPerformed).toBe(true);
  });

  it("performs nothing when every ink card is already exerted", () => {
    const ctx = createTestContext({
      zoneCards: { "inkwell:player-one": ["ink1"] },
      cardMeta: { ink1: { state: "exerted" } },
    });
    const resolutionInput: { eventSnapshot?: { lastEffectPerformed?: boolean } } = {};

    resolveExertInkwellEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      { type: "exert-inkwell", target: "CONTROLLER" },
      resolutionInput,
    );

    expect(readState(ctx, "ink1")).toBe("exerted");
    expect(resolutionInput.eventSnapshot?.lastEffectPerformed).toBe(false);
  });
});
