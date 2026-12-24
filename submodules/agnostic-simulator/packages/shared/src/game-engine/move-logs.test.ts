import { describe, expect, it } from "bun:test";
import {
  composeCanonicalMoveLogForViewer,
  createCanonicalEngineMoveLog,
  createEngineLogMessage,
  selectVisibleEngineLogForViewer,
} from "./move-logs.js";

describe("canonical engine move logs", () => {
  it("preserves validated undo checkpoints through the public narrative projection", () => {
    const log = {
      kind: "player-narrative",
      schemaVersion: 1,
      commandId: "undo-8",
      moveType: "undo",
      actorId: "p1",
      timestamp: 8,
      turnNumber: 1,
      turnPlayerId: "p1",
      phase: "action",
      restoredCheckpointStateID: 4,
      entries: [{ entryId: "undo-8:0", publicMessage: { key: "test.undo" } }],
    };
    for (const viewer of ["p1", "p2", null]) {
      expect(selectVisibleEngineLogForViewer(log, viewer)).toMatchObject({
        restoredCheckpointStateID: 4,
      });
    }
    expect(
      selectVisibleEngineLogForViewer({ ...log, restoredCheckpointStateID: -1 }, null),
    ).toBeNull();
  });
  it("replaces a public narrative message with only the viewer's private version", () => {
    const log = {
      kind: "player-narrative" as const,
      schemaVersion: 1,
      commandId: "command-1",
      moveType: "draw",
      restoredCheckpointStateID: 3,
      actorId: "player-one",
      timestamp: 10,
      turnNumber: 2,
      turnPlayerId: "player-one",
      phase: "action",
      entries: [
        {
          entryId: "command-1:entry-0",
          publicMessage: { key: "test.draw", values: { count: 1 } },
          privateMessageByPlayerId: {
            "player-one": { key: "test.draw.private", values: { cardName: "Snatch" } },
          },
        },
      ],
    };

    expect(selectVisibleEngineLogForViewer(log, "player-one")).toMatchObject({
      turnPlayerId: "player-one",
      restoredCheckpointStateID: 3,
      entries: [
        {
          entryId: "command-1:entry-0",
          message: { key: "test.draw.private", values: { cardName: "Snatch" } },
        },
      ],
    });
    expect(selectVisibleEngineLogForViewer(log, "player-two")).toMatchObject({
      entries: [
        {
          entryId: "command-1:entry-0",
          message: { key: "test.draw", values: { count: 1 } },
        },
      ],
    });
    expect(selectVisibleEngineLogForViewer(log, null)).toMatchObject({
      entries: [
        {
          entryId: "command-1:entry-0",
          message: { key: "test.draw", values: { count: 1 } },
        },
      ],
    });
  });

  it("fails closed for a malformed player-narrative envelope", () => {
    const malformed = {
      kind: "player-narrative",
      entries: [
        {
          entryId: "command-1:entry-0",
          publicMessage: { key: "test.draw", values: { count: 1 } },
          privateMessageByPlayerId: {
            "player-one": { key: "test.draw.private", values: { cardName: "Snatch" } },
          },
        },
      ],
    };

    expect(selectVisibleEngineLogForViewer(malformed, "player-two")).toBeNull();
  });

  it("moves private field values into per-player appendices", () => {
    const log = createCanonicalEngineMoveLog({
      moveType: "draw",
      playerId: "player-one",
      timestamp: 10,
      sequence: 1,
      turnNumber: 2,
      messages: [
        createEngineLogMessage({
          key: "test.draw",
          values: {
            playerId: "player-one",
            count: 2,
            cardIds: { __private: true, value: ["card-a", "card-b"], visibleTo: ["player-one"] },
          },
        }),
      ],
    });

    expect(log.public).toEqual([
      {
        key: "test.draw",
        values: {
          playerId: "player-one",
          count: 2,
        },
      },
    ]);
    expect(log.sequence).toBe(1);
    expect(log.privateByPlayerId?.["player-one"]).toEqual([
      {
        key: "test.draw",
        values: {
          playerId: "player-one",
          count: 2,
          cardIds: ["card-a", "card-b"],
        },
      },
    ]);
  });

  it("composes only the viewer private appendix", () => {
    const log = createCanonicalEngineMoveLog({
      moveType: "search",
      playerId: "player-one",
      timestamp: 10,
      messages: [
        createEngineLogMessage({
          key: "test.search",
          values: {
            count: 3,
            found: { __private: true, value: "card-a", visibleTo: ["player-one"] },
          },
        }),
      ],
    });

    expect(composeCanonicalMoveLogForViewer(log, "player-one")).toEqual({
      moveType: "search",
      playerId: "player-one",
      timestamp: 10,
      public: [
        { key: "test.search", values: { count: 3 } },
        { key: "test.search", values: { count: 3, found: "card-a" } },
      ],
    });
    expect(composeCanonicalMoveLogForViewer(log, "player-two")).toEqual({
      moveType: "search",
      playerId: "player-one",
      timestamp: 10,
      public: [{ key: "test.search", values: { count: 3 } }],
    });
  });

  it("still strips private fields from legacy raw logs", () => {
    const legacy = {
      type: "mulligan",
      drawn: { __private: true, value: ["card-a"], visibleTo: ["player-one"] },
      count: 1,
    };

    expect(selectVisibleEngineLogForViewer(legacy, "player-two")).toEqual({
      type: "mulligan",
      count: 1,
    });
  });
});

describe("private fields in lists and malformed private fields", () => {
  const secret = (value: unknown, visibleTo: unknown = ["player-one"]) => ({
    __private: true,
    value,
    visibleTo,
  });
  const compose = (values: Record<string, unknown>, viewer: string | null) => {
    const log = createCanonicalEngineMoveLog({
      moveType: "test",
      playerId: "player-one",
      timestamp: 1,
      messages: [{ key: "test.list", values: values as never }],
    });
    return composeCanonicalMoveLogForViewer(log, viewer).public.at(-1)?.values;
  };

  it("a list with public and private items keeps every item, in order, for the viewer", () => {
    const values = { cards: ["open-a", secret("hidden-b"), "open-c"] };
    expect(compose(values, "player-one")).toEqual({ cards: ["open-a", "hidden-b", "open-c"] });
    expect(compose(values, "player-two")).toEqual({ cards: ["open-a", "open-c"] });
  });

  it("a private field with a malformed viewer list is shown to nobody", () => {
    for (const visibleTo of [undefined, "player-one", ["player-one", 7]]) {
      const field = { __private: true, value: "hidden", visibleTo };
      for (const viewer of ["player-one", "player-two", null]) {
        expect(JSON.stringify(compose({ field }, viewer) ?? {})).not.toContain("hidden");
        expect(JSON.stringify(selectVisibleEngineLogForViewer({ field }, viewer))).not.toContain(
          "hidden",
        );
      }
    }
  });
});

// Plan 317
describe("who may see a private value", () => {
  const secret = (value: unknown, ...visibleTo: string[]) => ({
    __private: true,
    value,
    visibleTo,
  });
  const see = (field: unknown, viewer: string | null) => {
    const log = createCanonicalEngineMoveLog({
      moveType: "test",
      playerId: "p1",
      timestamp: 1,
      messages: [{ key: "test", values: { field } as never }],
    });
    return [
      composeCanonicalMoveLogForViewer(log, viewer).public.at(-1)?.values?.field,
      (selectVisibleEngineLogForViewer({ field }, viewer) as { field?: unknown }).field,
    ];
  };

  it("needs every layer to allow the viewer", () => {
    const nested = secret({ open: "both", hidden: secret("one", "p1", "p3") }, "p1", "p2");
    for (const seen of see(nested, "p1")) expect(seen).toEqual({ open: "both", hidden: "one" });
    for (const seen of see(nested, "p2")) expect(seen).toEqual({ open: "both" });
    for (const viewer of ["p3", "p4", null]) {
      for (const seen of see(nested, viewer)) expect(seen).toBeUndefined();
    }
    const direct = secret(secret("one", "p1"), "p1", "p2");
    for (const seen of see(direct, "p1")) expect(seen).toBe("one");
    for (const seen of see(direct, "p2")) expect(seen).toBeUndefined();
    for (const seen of see(secret(null, "p1"), "p1")) expect(seen).toBeNull();
  });

  it("a player or viewer can have a name every object inherits", () => {
    for (const name of ["toString", "constructor", "__proto__"]) {
      for (const seen of see(secret("mine", name), name)) expect(seen).toBe("mine");
      for (const seen of see(secret("mine", "p1"), name)) expect(seen).toBeUndefined();
    }
  });

  it("a message for one player is not shown to a spectator", () => {
    const log = {
      kind: "player-narrative",
      schemaVersion: 1,
      commandId: "c1",
      moveType: "draw",
      actorId: "p1",
      timestamp: 1,
      turnNumber: 1,
      turnPlayerId: "p1",
      phase: "main",
      entries: [
        {
          entryId: "c1:0",
          publicMessage: { key: "drew" },
          privateMessageByPlayerId: { p1: { key: "secret-card" } },
        },
      ],
    };
    expect(JSON.stringify(selectVisibleEngineLogForViewer(log, "p1"))).toContain("secret-card");
    for (const viewer of ["p2", "toString", null]) {
      const seen = JSON.stringify(selectVisibleEngineLogForViewer(log, viewer));
      expect(seen).toContain("drew");
      expect(seen).not.toContain("secret-card");
    }
  });
});
