import { describe, expect, it } from "bun:test";
import { createPlayerId } from "#core";
import type { LorcanaCardMeta } from "../../types";
import {
  addTemporaryAbility,
  addTemporaryClassification,
  addTemporaryKeyword,
  addTemporaryLostKeyword,
  addTemporaryPlayerRestriction,
  addTemporaryRestriction,
  getTemporaryAbilityPayload,
  getTemporaryKeywordValue,
  hasTemporaryAbility,
  hasTemporaryKeyword,
  hasTemporaryLostKeyword,
  hasTemporaryPlayerRestriction,
  hasTemporaryRestriction,
  pruneExpiredTemporaryPlayerRestrictions,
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

  describe("separate windows of the same effect (CR 6.1.13)", () => {
    type Window = readonly [startsAtTurn: number, expiresAtTurn: number];
    /** The turns 1 to 6 in which the effect applies, with the cleanup each turn starts with. */
    const cardTurns = (
      add: (meta: LorcanaCardMeta, window: Window) => LorcanaCardMeta,
      has: (meta: LorcanaCardMeta | undefined, turn: number) => boolean,
      windows: readonly Window[],
    ) => {
      let meta: LorcanaCardMeta | undefined = windows.reduce(add, {} as LorcanaCardMeta);
      return [1, 2, 3, 4, 5, 6].filter((turn) => {
        meta = pruneExpiredTemporaryEffects(meta, turn);
        return has(meta, turn);
      });
    };
    const kinds: Record<string, (windows: readonly Window[]) => number[]> = {
      "lost keyword": (windows) =>
        cardTurns(
          (meta, [start, end]) => addTemporaryLostKeyword(meta, "Ward", end, start),
          (meta, turn) => hasTemporaryLostKeyword(meta, turn, "Ward"),
          windows,
        ),
      classification: (windows) =>
        cardTurns(
          (meta, [start, end]) => addTemporaryClassification(meta, "Hero", end, start),
          (meta, turn) =>
            turn >= (meta?.temporaryClassificationStarts?.Hero ?? 1) &&
            turn <= (meta?.temporaryClassifications?.Hero ?? 0),
          windows,
        ),
      ability: (windows) =>
        cardTurns(
          (meta, [start, end]) => addTemporaryAbility(meta, "can-challenge-ready", end, start),
          (meta, turn) => hasTemporaryAbility(meta, turn, "can-challenge-ready"),
          windows,
        ),
      restriction: (windows) =>
        cardTurns(
          (meta, [start, end]) => addTemporaryRestriction(meta, "cant-quest", end, start),
          (meta, turn) => hasTemporaryRestriction(meta, turn, "cant-quest"),
          windows,
        ),
      "player restriction": (windows) => {
        let state = windows.reduce(
          (current, [start, end]) =>
            addTemporaryPlayerRestriction(current, PLAYER_ONE, "cant-gain-lore", end, start),
          { restrictionsByPlayer: {}, startsByPlayer: {} } as Parameters<
            typeof addTemporaryPlayerRestriction
          >[0],
        );
        return [1, 2, 3, 4, 5, 6].filter((turn) => {
          state = pruneExpiredTemporaryPlayerRestrictions(state, turn)!;
          return hasTemporaryPlayerRestriction(state, PLAYER_ONE, turn, "cant-gain-lore");
        });
      },
    };

    for (const [kind, turnsOf] of Object.entries(kinds)) {
      it(`${kind}: each window counts in its own turns, in any order`, () => {
        for (const order of [
          [1, 3, 5],
          [5, 3, 1],
          [3, 5, 1],
        ]) {
          expect(turnsOf(order.map((turn) => [turn, turn] as const))).toEqual([1, 3, 5]);
        }
        expect(
          turnsOf([
            [1, 2],
            [4, 4],
          ]),
        ).toEqual([1, 2, 4]);
        expect(
          turnsOf([
            [2, 4],
            [1, 2],
          ]),
        ).toEqual([1, 2, 3, 4]);
        expect(
          turnsOf([
            [1, 4],
            [2, 3],
          ]),
        ).toEqual([1, 2, 3, 4]);
      });
    }

    it("adds a later window to a restriction saved without one", () => {
      const saved: LorcanaCardMeta = {
        temporaryRestrictions: { "cant-quest": 1 },
        temporaryRestrictionStarts: { "cant-quest": 1 },
      };
      const meta = addTemporaryRestriction(saved, "cant-quest", 3, 3);
      expect(hasTemporaryRestriction(meta, 1, "cant-quest")).toBe(true);
      const second = pruneExpiredTemporaryEffects(meta, 2);
      expect(hasTemporaryRestriction(second, 2, "cant-quest")).toBe(false);
      expect(hasTemporaryRestriction(second, 3, "cant-quest")).toBe(true);
      expect(pruneExpiredTemporaryEffects(second, 4)).toEqual({} as LorcanaCardMeta);
    });

    it("a copy of a granted ability ends with its own duration", () => {
      const grant = (sourceId: string) =>
        ({ type: "triggered", sourceId, instanceSourceIds: [sourceId] }) as never;
      let meta = addTemporaryAbility({}, "draw", 1, 1, grant("a"));
      meta = addTemporaryAbility(meta, "draw", 2, 1, grant("b"));
      expect(getTemporaryAbilityPayload(meta, 1, "draw")).toMatchObject({
        instanceSourceIds: ["a", "b"],
      });
      expect(
        getTemporaryAbilityPayload(pruneExpiredTemporaryEffects(meta, 2), 2, "draw"),
      ).toMatchObject({ instanceSourceIds: ["b"] });
    });

    it("a restriction with a condition does not weaken one that always applies", () => {
      const always = { type: "restriction" } as never;
      const whileInPlay = {
        type: "restriction",
        sourceId: "gone",
        activeWhileSourceInPlay: true,
      } as never;
      const options = { isSourceInPlay: () => false };
      for (const payloads of [
        [always, whileInPlay],
        [whileInPlay, always],
      ]) {
        const meta = payloads.reduce<LorcanaCardMeta>(
          (current, payload) => addTemporaryRestriction(current, "cant-quest", 1, 1, payload),
          {},
        );
        expect(hasTemporaryRestriction(meta, 1, "cant-quest", options)).toBe(true);
      }
    });
  });
});
