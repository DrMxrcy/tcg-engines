import { describe, expect, it } from "bun:test";
import type { CardInstanceId } from "#core";
import type { LoseKeywordEffect } from "@tcg/lorcana-types";
import type { PlayCardExecutionContext } from "../types";
import {
  createCardPlayed,
  createTestContext,
  PLAYER_ONE,
  PLAYER_TWO,
} from "../../../../testing/unit-harness";
import { resolveLoseKeywordEffect } from "../lose-keyword-effect";
import { hasTemporaryLostKeyword } from "../../../effects/temporary-effects";

const TGT = "tgt" as CardInstanceId;

function readLostKeywords(
  ctx: PlayCardExecutionContext,
  id: CardInstanceId,
): Record<string, unknown> | undefined {
  const meta = ctx.cards.get(id)?.meta as
    | { temporaryLostKeywords?: Record<string, unknown> }
    | undefined;
  return meta?.temporaryLostKeywords;
}

describe("lose-keyword", () => {
  it("records a temporary keyword-loss entry on the chosen target", () => {
    const ctx = createTestContext({
      zoneCards: { "play:player-one": [TGT] },
      definitions: { tgt: { id: "tgt", cardType: "character" } },
    });
    const effect = {
      type: "lose-keyword",
      keyword: "Evasive",
      duration: "next-turn",
      target: { selector: "chosen", cardType: "character" },
    } as unknown as LoseKeywordEffect;

    resolveLoseKeywordEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      { targets: [TGT] },
    );

    const lost = readLostKeywords(ctx, TGT);
    expect(lost).toBeDefined();
    expect(Object.keys(lost ?? {})).toContain("Evasive");
  });

  it("is a no-op when the keyword is blank", () => {
    const ctx = createTestContext({
      zoneCards: { "play:player-one": [TGT] },
      definitions: { tgt: { id: "tgt", cardType: "character" } },
    });
    const effect = {
      type: "lose-keyword",
      keyword: "",
      duration: "next-turn",
      target: { selector: "chosen", cardType: "character" },
    } as unknown as LoseKeywordEffect;

    resolveLoseKeywordEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      { targets: [TGT] },
    );

    expect(readLostKeywords(ctx, TGT)).toBeUndefined();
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
      type: "lose-keyword",
      keyword: "Evasive",
      duration: "until-start-of-next-turn",
      target: { selector: "chosen", cardType: "character" },
    } as unknown as LoseKeywordEffect;

    resolveLoseKeywordEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      { targets: [TGT] },
    );

    // Still applies for the rest of the opponent's turn...
    expect(hasTemporaryLostKeyword(ctx.cards.get(TGT)?.meta, 2, "Evasive")).toBe(true);
    // ...and ends when the controller's next turn (turn 3) starts.
    expect(hasTemporaryLostKeyword(ctx.cards.get(TGT)?.meta, 3, "Evasive")).toBe(false);
  });

  // Plan 357: v0.8.4 kept a lost keyword stored after it had ended.
  it("applies at once next to one that ended turns ago in an old saved game", () => {
    const ctx = createTestContext({
      turn: 5,
      zoneCards: { "play:player-one": [TGT] },
      definitions: { tgt: { id: "tgt", cardType: "character" } },
      cardMeta: {
        [TGT]: {
          temporaryLostKeywords: { Evasive: 2 },
          temporaryLostKeywordStarts: { Evasive: 2 },
        },
      },
    });
    const effect = {
      type: "lose-keyword",
      keyword: "Evasive",
      duration: "this-turn",
      target: { selector: "chosen", cardType: "character" },
    } as unknown as LoseKeywordEffect;

    resolveLoseKeywordEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      { targets: [TGT] },
    );

    expect(hasTemporaryLostKeyword(ctx.cards.get(TGT)?.meta, 5, "Evasive")).toBe(true);
  });
});
