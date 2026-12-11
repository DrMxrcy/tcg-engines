import { describe, expect, it } from "bun:test";
import { createPlayerId } from "#core";
import type { LorcanaCardMeta } from "../../types";
import {
  addTemporaryKeyword,
  addTemporaryRestriction,
  getTemporaryKeywordValue,
  hasTemporaryKeyword,
  hasTemporaryRestriction,
  pruneExpiredTemporaryEffects,
  pruneTemporaryEffectsByDuration,
  resolveTemporaryEffectWindow,
} from "./temporary-effects";

const PLAYER_ONE = createPlayerId("p1");
const PLAYER_TWO = createPlayerId("p2");

describe("temporary-effects", () => {
  it("applies 'their-next-turn' on the target owner's next turn", () => {
    expect(
      resolveTemporaryEffectWindow(1, "their-next-turn", {
        currentPlayerId: PLAYER_ONE,
        targetOwnerId: PLAYER_ONE,
      }),
    ).toEqual({
      startsAtTurn: 3,
      expiresAtTurn: 3,
    });

    expect(
      resolveTemporaryEffectWindow(1, "their-next-turn", {
        currentPlayerId: PLAYER_ONE,
        targetOwnerId: PLAYER_TWO,
      }),
    ).toEqual({
      startsAtTurn: 2,
      expiresAtTurn: 2,
    });
  });

  it("treats cant-quest-or-challenge as both cant-quest and cant-challenge", () => {
    const meta = addTemporaryRestriction({}, "cant-quest-or-challenge", 2);

    expect(hasTemporaryRestriction(meta, 1, "cant-quest")).toBe(true);
    expect(hasTemporaryRestriction(meta, 1, "cant-challenge")).toBe(true);
    expect(hasTemporaryRestriction(meta, 1, "cant-quest-or-challenge")).toBe(true);
  });

  describe("temporary valued keywords stack with independent durations (CR 8.1.2)", () => {
    it("expires each grant at its own turn", () => {
      let meta = addTemporaryKeyword({}, "Resist", 1, 2, 1, {
        type: "gain-keyword",
        duration: "this-turn",
      });
      meta = addTemporaryKeyword(meta, "Resist", 2, 1, 1, {
        type: "gain-keyword",
        duration: "until-start-of-next-turn",
      });

      expect(getTemporaryKeywordValue(meta, 1, "Resist")).toBe(3);
      expect(getTemporaryKeywordValue(meta, 2, "Resist")).toBe(1);
      expect(hasTemporaryKeyword(meta, 2, "Resist")).toBe(true);

      const pruned = pruneExpiredTemporaryEffects(meta, 2);
      expect(getTemporaryKeywordValue(pruned, 2, "Resist")).toBe(1);
      expect(pruned?.temporaryKeywords).toEqual({ Resist: 2 });
      expect(pruned?.temporaryKeywordValues).toEqual({ Resist: 1 });
      expect(pruneExpiredTemporaryEffects(pruned, 3)?.temporaryKeywords).toBeUndefined();
    });

    it("keeps a grant active this turn when a later grant only starts next turn", () => {
      let meta = addTemporaryKeyword({}, "Challenger", 1, 2, 1, {
        type: "gain-keyword",
        duration: "this-turn",
      });
      meta = addTemporaryKeyword(meta, "Challenger", 2, 3, 2, {
        type: "gain-keyword",
        duration: "next-turn",
      });

      expect(getTemporaryKeywordValue(meta, 1, "Challenger")).toBe(2);
      expect(getTemporaryKeywordValue(meta, 2, "Challenger")).toBe(3);
    });

    it("pruning a during-challenge grant keeps a longer grant of the same keyword", () => {
      let meta = addTemporaryKeyword({}, "Resist", 2, 1, 1, {
        type: "gain-keyword",
        duration: "until-start-of-next-turn",
      });
      meta = addTemporaryKeyword(meta, "Resist", 1, 2, 1, {
        type: "gain-keyword",
        duration: "during-challenge",
      });
      expect(getTemporaryKeywordValue(meta, 1, "Resist")).toBe(3);

      const pruned = pruneTemporaryEffectsByDuration(meta, "during-challenge");
      expect(getTemporaryKeywordValue(pruned, 1, "Resist")).toBe(1);
      expect(getTemporaryKeywordValue(pruned, 2, "Resist")).toBe(1);
      expect(pruned?.temporaryKeywordPayloads?.Resist?.duration).toBe("until-start-of-next-turn");
    });
  });

  describe("meta written before per-grant storage (aggregate maps only)", () => {
    const legacyResist = (duration: string): LorcanaCardMeta => ({
      temporaryKeywords: { Resist: 2 },
      temporaryKeywordStarts: { Resist: 1 },
      temporaryKeywordValues: { Resist: 1 },
      temporaryKeywordPayloads: { Resist: { type: "gain-keyword", duration } },
    });

    it("stacks a new grant with the legacy entry, each with its own duration", () => {
      const meta = addTemporaryKeyword(
        legacyResist("until-start-of-next-turn"),
        "Resist",
        1,
        2,
        1,
        {
          type: "gain-keyword",
          duration: "this-turn",
        },
      );

      expect(getTemporaryKeywordValue(meta, 1, "Resist")).toBe(3);
      expect(getTemporaryKeywordValue(meta, 2, "Resist")).toBe(1);
      const pruned = pruneExpiredTemporaryEffects(meta, 2);
      expect(pruned?.temporaryKeywordValues).toEqual({ Resist: 1 });
      expect(pruned?.temporaryKeywordPayloads?.Resist?.duration).toBe("until-start-of-next-turn");
    });

    it("pruning a new during-challenge grant keeps the legacy entry", () => {
      const meta = addTemporaryKeyword(
        legacyResist("until-start-of-next-turn"),
        "Resist",
        1,
        2,
        1,
        {
          type: "gain-keyword",
          duration: "during-challenge",
        },
      );

      const pruned = pruneTemporaryEffectsByDuration(meta, "during-challenge");
      expect(getTemporaryKeywordValue(pruned, 1, "Resist")).toBe(1);
      expect(pruned?.temporaryKeywords).toEqual({ Resist: 2 });
    });

    it("pruneTemporaryEffectsByDuration reads the legacy payload duration", () => {
      const legacyChallenge = legacyResist("during-challenge");
      const pruned = pruneTemporaryEffectsByDuration(legacyChallenge, "during-challenge");
      expect(pruned?.temporaryKeywords).toBeUndefined();
      expect(pruned?.temporaryKeywordValues).toBeUndefined();
      expect(getTemporaryKeywordValue(pruned, 1, "Resist")).toBe(0);

      const legacyLonger = legacyResist("until-start-of-next-turn");
      expect(pruneTemporaryEffectsByDuration(legacyLonger, "during-challenge")).toBe(legacyLonger);
      expect(getTemporaryKeywordValue(legacyLonger, 2, "Resist")).toBe(1);
    });
  });
});
