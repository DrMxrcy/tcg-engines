import { describe, expect, it } from "bun:test";

import {
  composeCanonicalMoveLogForViewer,
  createCanonicalEngineMoveLog,
  selectVisibleEngineLogForViewer,
} from "./move-logs";

describe("createCanonicalEngineMoveLog", () => {
  it("preserves public nested fields in private viewer messages", () => {
    const log = createCanonicalEngineMoveLog({
      moveType: "resolveEffect",
      playerId: "player-one",
      timestamp: 123,
      messages: [
        {
          key: "lorcana.effect.resolve.scrySelection.detail",
          values: {
            sourceCardId: "source-card",
            destinations: [
              {
                zone: "hand",
                cardIds: {
                  __private: true,
                  value: ["hidden-card"],
                  visibleTo: ["player-one"],
                },
              },
            ],
          },
        },
      ],
    });

    expect(log.privateByPlayerId?.["player-one"]).toEqual([
      {
        key: "lorcana.effect.resolve.scrySelection.detail",
        values: {
          sourceCardId: "source-card",
          destinations: [
            {
              zone: "hand",
              cardIds: ["hidden-card"],
            },
          ],
        },
      },
    ]);
  });
});

describe("selectVisibleEngineLogForViewer", () => {
  it("strips legacy private fields for non-visible viewers", () => {
    expect(
      selectVisibleEngineLogForViewer(
        {
          type: "passTurn",
          hidden: { __private: true, value: "card-a", visibleTo: ["player-one"] },
        },
        "player-two",
      ),
    ).toEqual({ type: "passTurn" });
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
