import { describe, expect, it } from "bun:test";
import type { CardInstanceId, PlayerId } from "#core";
import type { LorcanaCardMeta } from "../../types";
import {
  addTemporaryAbility,
  addTemporaryClassification,
  addTemporaryKeyword,
  addTemporaryLostKeyword,
  addTemporaryRestriction,
  getTemporaryKeywordValue,
  pruneExpiredTemporaryEffects,
  pruneTemporaryEffectsByDuration,
} from "../effects/temporary-effects";
import {
  attachAdditionalShiftTarget,
  attachShiftStack,
  detachTemporaryShiftTopCard,
} from "./shift-stack";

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

// CR 8.10.5: the shifted character keeps any effects that apply to the character under it.
describe("shift-stack: every temporary effect", () => {
  const temporaryFields = (meta: LorcanaCardMeta | undefined) =>
    Object.fromEntries(
      Object.entries(meta ?? {}).filter(([key, value]) => /temporary/i.test(key) && value),
    );
  /** One of each kind, and a second window of the lost keyword that applies later. */
  const createEffectsMeta = (): LorcanaCardMeta => {
    let meta = addTemporaryKeyword({}, "Rush", 3, undefined, 3, { type: "gain-keyword" });
    meta = addTemporaryLostKeyword(meta, "Evasive", 3, 3);
    meta = addTemporaryLostKeyword(meta, "Evasive", 6, 5);
    meta = addTemporaryClassification(meta, "Pirate", 3, 3);
    meta = addTemporaryAbility(meta, "granted", 3, 3, { type: "gain-ability" } as never);
    return addTemporaryRestriction(meta, "cant-quest", 4, 4, { type: "restriction" });
  };

  it("moves to the shifted character, and back when a temporary shift ends", () => {
    const { ctx, metaStore } = createShiftContext({ [BASE_ID]: createEffectsMeta() });
    const expected = temporaryFields(createEffectsMeta());
    expect(Object.keys(expected)).toHaveLength(14);

    attachShiftStack(ctx, TOP_ID, BASE_ID, PLAYER_ONE);
    expect(temporaryFields(metaStore[TOP_ID])).toEqual(expected);

    detachTemporaryShiftTopCard(ctx, TOP_ID, PLAYER_ONE);
    expect(temporaryFields(metaStore[BASE_ID])).toEqual(expected);
  });

  it("moves from the second character of a Duo Shift too, next to those of the first", () => {
    const SECOND_ID = "shift-second" as CardInstanceId;
    const first = addTemporaryLostKeyword(
      addTemporaryKeyword({}, "Resist", 3, 1, 3),
      "Evasive",
      3,
      3,
    );
    const second = addTemporaryKeyword(createEffectsMeta(), "Resist", 4, 2, 3);
    const { ctx, metaStore } = createShiftContext({ [BASE_ID]: first, [SECOND_ID]: second });

    attachShiftStack(ctx, TOP_ID, BASE_ID, PLAYER_ONE);
    attachAdditionalShiftTarget(ctx, TOP_ID, SECOND_ID, PLAYER_ONE);

    const top = metaStore[TOP_ID];
    expect(getTemporaryKeywordValue(top, 3, "Resist")).toBe(3);
    expect(getTemporaryKeywordValue(top, 4, "Resist")).toBe(2);
    const { temporaryLostKeywords, temporaryLostKeywordStarts, laterTemporaryEffects } =
      createEffectsMeta();
    expect(top).toMatchObject({
      temporaryKeywords: { Rush: 3, Resist: 4 },
      temporaryLostKeywords: temporaryLostKeywords!,
      temporaryLostKeywordStarts: temporaryLostKeywordStarts!,
      laterTemporaryEffects: laterTemporaryEffects!,
      temporaryClassifications: { Pirate: 3 },
      temporaryAbilities: { granted: 3 },
      temporaryRestrictions: { "cant-quest": 4 },
    });
    expect(temporaryFields(metaStore[SECOND_ID])).toEqual({});
  });
});
