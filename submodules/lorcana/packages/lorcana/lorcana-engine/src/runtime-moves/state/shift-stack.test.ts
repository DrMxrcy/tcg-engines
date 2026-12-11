import { describe, expect, it } from "bun:test";
import type { CardInstanceId, PlayerId } from "#core";
import type { LorcanaCardMeta } from "../../types";
import {
  addTemporaryKeyword,
  getTemporaryKeywordValue,
  pruneExpiredTemporaryEffects,
  pruneTemporaryEffectsByDuration,
} from "../effects/temporary-effects";
import { attachShiftStack, detachTemporaryShiftTopCard } from "./shift-stack";

const PLAYER_ONE = "player_one" as PlayerId;
const BASE_ID = "shift-base" as CardInstanceId;
const TOP_ID = "shift-top" as CardInstanceId;

function createShiftContext(initialMeta: Record<string, LorcanaCardMeta>) {
  const metaStore: Record<string, LorcanaCardMeta> = { ...initialMeta };
  const ctx = {
    G: {},
    cards: {
      getMeta: (cardId: string) => metaStore[cardId],
      setMeta: (cardId: string, meta: LorcanaCardMeta) => {
        metaStore[cardId] = meta;
      },
      patchMeta: (cardId: string, patch: LorcanaCardMeta) => {
        metaStore[cardId] = { ...metaStore[cardId], ...patch };
      },
      clearMeta: (cardId: string) => {
        delete metaStore[cardId];
      },
      getDefinition: () => undefined,
    },
    framework: {
      state: {},
      zones: { moveCard: () => undefined },
    },
  };
  return { ctx: ctx as unknown as Parameters<typeof attachShiftStack>[0], metaStore };
}

function createStackedResistMeta(): LorcanaCardMeta {
  const longer = addTemporaryKeyword({}, "Resist", 2, 1, 1, {
    type: "gain-keyword",
    duration: "until-start-of-next-turn",
  });
  return addTemporaryKeyword(longer, "Resist", 1, 2, 1, {
    type: "gain-keyword",
    duration: "during-challenge",
  });
}

function expectGrantsKeepTheirOwnDuration(meta: LorcanaCardMeta | undefined): void {
  expect(meta?.temporaryKeywordGrants?.Resist).toEqual([
    {
      startsAtTurn: 1,
      expiresAtTurn: 2,
      value: 1,
      payload: { type: "gain-keyword", duration: "until-start-of-next-turn" },
    },
    {
      startsAtTurn: 1,
      expiresAtTurn: 1,
      value: 2,
      payload: { type: "gain-keyword", duration: "during-challenge" },
    },
  ]);
  expect(getTemporaryKeywordValue(meta, 1, "Resist")).toBe(3);

  const afterChallenge = pruneTemporaryEffectsByDuration(meta, "during-challenge");
  expect(getTemporaryKeywordValue(afterChallenge, 1, "Resist")).toBe(1);
  const nextTurn = pruneExpiredTemporaryEffects(afterChallenge, 2);
  expect(getTemporaryKeywordValue(nextTurn, 2, "Resist")).toBe(1);
  expect(pruneExpiredTemporaryEffects(nextTurn, 3)?.temporaryKeywords).toBeUndefined();
}

describe("shift-stack: temporary keyword grants", () => {
  it("the shifted character keeps each grant with its own expiry and payload", () => {
    const { ctx, metaStore } = createShiftContext({ [BASE_ID]: createStackedResistMeta() });

    attachShiftStack(ctx, TOP_ID, BASE_ID, PLAYER_ONE);

    expectGrantsKeepTheirOwnDuration(metaStore[TOP_ID]);
  });

  it("the restored character keeps each grant when a temporary shift top card leaves", () => {
    const { ctx, metaStore } = createShiftContext({
      [TOP_ID]: { ...createStackedResistMeta(), cardsUnder: [BASE_ID] },
      [BASE_ID]: { stackParentId: TOP_ID },
    });

    expect(detachTemporaryShiftTopCard(ctx, TOP_ID, PLAYER_ONE)).toBe(BASE_ID);

    expectGrantsKeepTheirOwnDuration(metaStore[BASE_ID]);
  });
});
