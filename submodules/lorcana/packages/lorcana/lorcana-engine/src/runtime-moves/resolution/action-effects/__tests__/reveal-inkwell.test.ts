import { describe, expect, it } from "bun:test";
import type { RevealInkwellEffect } from "@tcg/lorcana-types";
import type { ActionResolutionInput, PlayCardExecutionContext } from "../types";
import { createCardPlayed, createTestContext, PLAYER_ONE } from "../../../../testing/unit-harness";
import { resolveRevealInkwellEffect } from "../reveal-inkwell-effect";

/**
 * `reveal-inkwell` shows all cards in the owner's inkwell. By default it is a
 * private look (Pongo - Dear Old Dad); `visibility: "all"` is a public reveal
 * (Hades - Dark Usurper).
 */
function withRevealRecorder(ctx: PlayCardExecutionContext): unknown[][] {
  const calls: unknown[][] = [];
  (ctx.framework.zones as unknown as Record<string, unknown>).reveal = (...args: unknown[]) => {
    calls.push(args);
  };
  return calls;
}

describe("reveal-inkwell", () => {
  for (const visibility of [undefined, "controller", "all"] as const) {
    it(`reveals the inkwell to ${visibility === "all" ? "every player" : "its owner"} (${visibility ?? "default"})`, () => {
      const ctx = createTestContext({ zoneCards: { "inkwell:player-one": ["ink1", "ink2"] } });
      const reveals = withRevealRecorder(ctx);
      const effect: RevealInkwellEffect = {
        type: "reveal-inkwell",
        target: "CONTROLLER",
        ...(visibility ? { visibility } : {}),
      };
      const resolutionInput: ActionResolutionInput = {};

      resolveRevealInkwellEffect(
        ctx,
        createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
        effect,
        resolutionInput,
      );

      // A public reveal expires (stateID + 4); the private look keeps its old call.
      expect(reveals).toEqual([
        visibility === "all"
          ? [["ink1", "ink2"], "all", { stateID: 4 }]
          : [["ink1", "ink2"], [PLAYER_ONE]],
      ]);
      expect(resolutionInput.eventSnapshot?.revealedCardIds).toEqual(["ink1", "ink2"]);
      expect(resolutionInput.eventSnapshot?.lastEffectPerformed).toBe(true);
    });
  }

  it("reveals nothing from an empty inkwell", () => {
    const ctx = createTestContext();
    const reveals = withRevealRecorder(ctx);
    const resolutionInput: ActionResolutionInput = {};

    resolveRevealInkwellEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      { type: "reveal-inkwell", target: "CONTROLLER", visibility: "all" },
      resolutionInput,
    );

    expect(reveals).toEqual([]);
    expect(resolutionInput.eventSnapshot?.lastEffectPerformed).toBe(false);
  });
});
