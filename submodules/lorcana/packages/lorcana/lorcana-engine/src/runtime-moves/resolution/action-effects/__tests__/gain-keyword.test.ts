import { describe, expect, it, mock } from "bun:test";
import type { CardInstanceId } from "#core";
import type { GainKeywordEffect } from "@tcg/lorcana-types";
import type { PlayCardExecutionContext } from "../types";
import {
  createCardPlayed,
  createTestContext,
  PLAYER_ONE,
  PLAYER_TWO,
} from "../../../../testing/unit-harness";
import { resolveGainKeywordEffect } from "../gain-keyword-effect";
import { hasTemporaryKeyword } from "../../../effects/temporary-effects";

const TGT = "tgt" as CardInstanceId;

function readKeywords(
  ctx: PlayCardExecutionContext,
  id: CardInstanceId,
): Record<string, unknown> | undefined {
  const meta = ctx.cards.get(id)?.meta as
    | { temporaryKeywords?: Record<string, unknown> }
    | undefined;
  return meta?.temporaryKeywords;
}

describe("gain-keyword", () => {
  it("records a temporary Evasive grant on the chosen target", () => {
    const log = mock(() => undefined);
    const ctx = createTestContext({
      log,
      zoneCards: { "play:player-one": [TGT] },
      definitions: { tgt: { id: "tgt", cardType: "character" } },
    });
    const effect = {
      type: "gain-keyword",
      keyword: "Evasive",
      duration: "next-turn",
      target: { selector: "chosen", cardType: "character" },
    } as unknown as GainKeywordEffect;

    resolveGainKeywordEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      { targets: [TGT] },
    );

    const keywords = readKeywords(ctx, TGT);
    expect(keywords).toBeDefined();
    expect(Object.keys(keywords ?? {})).toContain("Evasive");
    expect(log).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith(
      expect.objectContaining({
        visibility: { mode: "PUBLIC" },
        typedEntry: expect.objectContaining({
          type: "lorcana.outcome.keywordGranted",
          values: { sourceId: "src", targetId: TGT, keyword: "Evasive" },
        }),
      }),
    );
  });

  it("is a no-op when the keyword string is empty", () => {
    const ctx = createTestContext({
      zoneCards: { "play:player-one": [TGT] },
      definitions: { tgt: { id: "tgt", cardType: "character" } },
    });
    const effect = {
      type: "gain-keyword",
      keyword: "",
      duration: "next-turn",
      target: { selector: "chosen", cardType: "character" },
    } as unknown as GainKeywordEffect;

    resolveGainKeywordEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      { targets: [TGT] },
    );

    expect(readKeywords(ctx, TGT)).toBeUndefined();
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
      type: "gain-keyword",
      keyword: "Evasive",
      duration: "until-start-of-next-turn",
      target: { selector: "chosen", cardType: "character" },
    } as unknown as GainKeywordEffect;

    resolveGainKeywordEffect(
      ctx,
      createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
      effect,
      { targets: [TGT] },
    );

    // Still applies for the rest of the opponent's turn...
    expect(hasTemporaryKeyword(ctx.cards.get(TGT)?.meta, 2, "Evasive")).toBe(true);
    // ...and ends when the controller's next turn (turn 3) starts.
    expect(hasTemporaryKeyword(ctx.cards.get(TGT)?.meta, 3, "Evasive")).toBe(false);
  });
});
