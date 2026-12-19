import { describe, expect, it } from "bun:test";
import type { Condition } from "@tcg/lorcana-types";
import { evaluateActionCondition } from "../../../runtime-moves/resolution/action-effects/action-condition-evaluator";
import { createCardPlayed, createTestContext, PLAYER_ONE } from "../../../testing/unit-harness";

describe("target-query", () => {
  it("is true when the controller has at least the queried number of cards in a zone", () => {
    const ctx = createTestContext({
      zoneCards: { "hand:player-one": ["a", "b", "c"] },
      definitions: {
        a: { id: "a", cardType: "action" },
        b: { id: "b", cardType: "action" },
        c: { id: "c", cardType: "action" },
      },
    });
    const condition: Condition = {
      type: "target-query",
      query: {
        selector: "all",
        owner: "you",
        zones: ["hand"],
      },
      comparison: { operator: "gte", value: 3 },
    };
    expect(
      evaluateActionCondition(
        condition,
        ctx,
        createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
        {},
      ),
    ).toBe(true);
  });

  it("is false when the match count falls below the threshold", () => {
    const ctx = createTestContext({
      zoneCards: { "hand:player-one": ["a"] },
      definitions: { a: { id: "a", cardType: "action" } },
    });
    const condition: Condition = {
      type: "target-query",
      query: {
        selector: "all",
        owner: "you",
        zones: ["hand"],
      },
      comparison: { operator: "gte", value: 3 },
    };
    expect(
      evaluateActionCondition(
        condition,
        ctx,
        createCardPlayed({ cardId: "src", playerId: PLAYER_ONE }),
        {},
      ),
    ).toBe(false);
  });

  it("filters action cards down to songs", () => {
    const condition: Condition = {
      type: "target-query",
      query: {
        selector: "all",
        owner: "you",
        zones: ["discard"],
        cardType: "action",
        filters: [{ type: "is-song" }],
      },
      comparison: { operator: "gte", value: 1 },
    };
    const cardPlayed = createCardPlayed({ cardId: "src", playerId: PLAYER_ONE });
    const songCtx = createTestContext({
      zoneCards: { "discard:player-one": ["song-action"] },
      definitions: {
        "song-action": { id: "song-action", cardType: "action", actionSubtype: "song" },
      },
    });
    const nonSongCtx = createTestContext({
      zoneCards: { "discard:player-one": ["regular-action"] },
      definitions: {
        "regular-action": { id: "regular-action", cardType: "action" },
      },
    });

    expect(evaluateActionCondition(condition, songCtx, cardPlayed, {})).toBe(true);
    expect(evaluateActionCondition(condition, nonSongCtx, cardPlayed, {})).toBe(false);
  });

  it("counts distinct names when countDistinctNames is set", () => {
    const condition: Condition = {
      type: "target-query",
      query: {
        selector: "all",
        owner: "you",
        zones: ["inkwell"],
        cardType: "character",
        filters: [{ type: "has-classification", classification: "Titan" }],
      },
      comparison: { operator: "gte", value: 3 },
      countDistinctNames: true,
    };
    const cardPlayed = createCardPlayed({ cardId: "src", playerId: PLAYER_ONE });
    const titan = (id: string, name: string) => ({
      id,
      cardType: "character" as const,
      name,
      classifications: ["Storyborn", "Titan"],
    });
    const sameName = createTestContext({
      zoneCards: { "inkwell:player-one": ["p1", "p2", "p3"] },
      definitions: { p1: titan("p1", "Pyros"), p2: titan("p2", "Pyros"), p3: titan("p3", "Pyros") },
    });
    const differentNames = createTestContext({
      zoneCards: { "inkwell:player-one": ["p1", "h1", "l1"] },
      definitions: {
        p1: titan("p1", "Pyros"),
        h1: titan("h1", "Hydros"),
        l1: titan("l1", "Lythos"),
      },
    });

    expect(evaluateActionCondition(condition, sameName, cardPlayed, {})).toBe(false);
    expect(evaluateActionCondition(condition, differentNames, cardPlayed, {})).toBe(true);
    expect(
      evaluateActionCondition(
        { ...condition, countDistinctNames: false },
        sameName,
        cardPlayed,
        {},
      ),
    ).toBe(true);
  });

  it("counts different names with every name a card has (CR 5.2.6.1)", () => {
    const condition: Condition = {
      type: "target-query",
      query: { selector: "all", owner: "you", zones: ["inkwell"], cardType: "character" },
      comparison: { operator: "gte", value: 3 },
      countDistinctNames: true,
    };
    const cardPlayed = createCardPlayed({ cardId: "src", playerId: PLAYER_ONE });
    const character = (id: string, name: string) => ({ id, cardType: "character" as const, name });
    // "Flotsam & Jetsam" is named Flotsam and Jetsam too, so it shares a name
    // with each of the others: at most 2 of these 3 cards have different names.
    const sharedNames = createTestContext({
      zoneCards: { "inkwell:player-one": ["fj", "f", "j"] },
      definitions: {
        fj: character("fj", "Flotsam & Jetsam"),
        f: character("f", "Flotsam"),
        j: character("j", "Jetsam"),
      },
    });
    const differentNames = createTestContext({
      zoneCards: { "inkwell:player-one": ["fj", "u", "a"] },
      definitions: {
        fj: character("fj", "Flotsam & Jetsam"),
        u: character("u", "Ursula"),
        a: character("a", "Ariel"),
      },
    });

    expect(evaluateActionCondition(condition, sharedNames, cardPlayed, {})).toBe(false);
    expect(evaluateActionCondition(condition, differentNames, cardPlayed, {})).toBe(true);
  });
});
