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
