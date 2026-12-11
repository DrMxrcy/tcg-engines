import { describe, expect, it } from "bun:test";
import type { CardInstanceId } from "#core";
import type { RestrictionEffect } from "@tcg/lorcana-types";
import type { PlayCardExecutionContext } from "../types";
import {
  createCardPlayed,
  createTestContext,
  PLAYER_ONE,
  PLAYER_TWO,
} from "../../../../testing/unit-harness";
import { resolveRestrictionEffect } from "../restriction-effect";
import {
  hasTemporaryPlayerRestriction,
  hasTemporaryRestriction,
} from "../../../effects/temporary-effects";

const TGT = "tgt" as CardInstanceId;

function readRestrictions(
  ctx: PlayCardExecutionContext,
  id: CardInstanceId,
): Record<string, unknown> | undefined {
  const card = ctx.cards.get(id);
  const meta = card?.meta as { temporaryRestrictions?: Record<string, unknown> } | undefined;
  return meta?.temporaryRestrictions;
}

describe("restriction", () => {
  it("records a temporary restriction on the chosen target", () => {
    const ctx = createTestContext({
      zoneCards: { "play:player-one": [TGT] },
      definitions: { tgt: { id: "tgt", cardType: "character" } },
    });
    const effect = {
      type: "restriction",
      restriction: "cant-challenge",
      duration: "next-turn",
      target: { selector: "chosen", cardType: "character" },
    } as unknown as RestrictionEffect;

    resolveRestrictionEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      { targets: [TGT] },
    );

    const restrictions = readRestrictions(ctx, TGT);
    expect(restrictions).toBeDefined();
    expect(Object.keys(restrictions ?? {})).toContain("cant-challenge");
  });

  it("is a no-op when the restriction string is empty", () => {
    const ctx = createTestContext({
      zoneCards: { "play:player-one": [TGT] },
      definitions: { tgt: { id: "tgt", cardType: "character" } },
    });
    const effect = {
      type: "restriction",
      restriction: "",
      duration: "next-turn",
      target: { selector: "chosen", cardType: "character" },
    } as unknown as RestrictionEffect;

    resolveRestrictionEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      { targets: [TGT] },
    );

    expect(readRestrictions(ctx, TGT)).toBeUndefined();
  });

  it("can restrict the trigger subject from the event snapshot", () => {
    const ctx = createTestContext({
      zoneCards: { "play:player-one": [TGT] },
      definitions: { tgt: { id: "tgt", cardType: "character" } },
    });
    const effect = {
      type: "restriction",
      restriction: "cant-quest-or-challenge",
      duration: "this-turn",
      target: { ref: "trigger-subject" },
    } as unknown as RestrictionEffect;

    resolveRestrictionEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      { eventSnapshot: { subjectCardId: TGT } },
    );

    const restrictions = readRestrictions(ctx, TGT);
    expect(restrictions).toBeDefined();
    expect(Object.keys(restrictions ?? {})).toContain("cant-quest-or-challenge");
  });

  it("ends an until-start-of-next-turn effect created on the opponent's turn when the controller's turn starts (CR 3.2.1.3)", () => {
    const ctx = createTestContext({
      // Player two's turn (turn 2); player one resolves its own ability off-turn.
      turn: 2,
      otp: PLAYER_TWO,
      currentPlayer: PLAYER_ONE,
      zoneCards: { "play:player-one": [TGT] },
      definitions: { tgt: { id: "tgt", cardType: "character" } },
    });
    const effect = {
      type: "restriction",
      restriction: "cant-challenge",
      duration: "until-start-of-next-turn",
      target: { selector: "chosen", cardType: "character" },
    } as unknown as RestrictionEffect;

    resolveRestrictionEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      { targets: [TGT] },
    );

    // Still applies for the rest of the opponent's turn...
    expect(hasTemporaryRestriction(ctx.cards.get(TGT)?.meta, 2, "cant-challenge")).toBe(true);
    // ...and ends when the controller's next turn (turn 3) starts.
    expect(hasTemporaryRestriction(ctx.cards.get(TGT)?.meta, 3, "cant-challenge")).toBe(false);
  });

  it("ends an off-turn until-start-of-next-turn player restriction when the controller's turn starts (CR 3.2.1.3)", () => {
    const ctx = createTestContext({
      // Player two's turn (turn 2); player one resolves its own ability off-turn.
      turn: 2,
      otp: PLAYER_TWO,
      currentPlayer: PLAYER_ONE,
    });
    const effect = {
      type: "restriction",
      restriction: "cant-sing",
      duration: "until-start-of-next-turn",
      target: { selector: "each-opponent" },
    } as unknown as RestrictionEffect;

    resolveRestrictionEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      {},
    );

    const restrictions = ctx.G.temporaryPlayerRestrictions;
    expect(hasTemporaryPlayerRestriction(restrictions, PLAYER_TWO, 2, "cant-sing")).toBe(true);
    expect(hasTemporaryPlayerRestriction(restrictions, PLAYER_TWO, 3, "cant-sing")).toBe(false);
  });
});
