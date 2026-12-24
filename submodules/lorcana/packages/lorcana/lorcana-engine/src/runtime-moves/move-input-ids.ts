import type { MoveRecord, RuntimeValidationResult } from "#core";
import { SLOTTED_TARGET_SLOT_KEYS, isSlottedTargetInput } from "../targeting/slotted-targets";

const ID_KEYS = new Set([
  "attackerId",
  "bagId",
  "cardId",
  "characterId",
  "deckBottomTarget",
  "defenderId",
  "effectId",
  "locationId",
  "loserId",
  "playerId",
  "sacrificeTarget",
  "shiftTarget",
  "singer",
  "singerId",
  "songId",
  "winnerId",
]);

const ID_LIST_KEYS = new Set([
  "additionalShiftTargets",
  "cardsToMulligan",
  "deckBottomTargets",
  "discardCards",
  "exertTargets",
  "singerIds",
  "singers",
]);

/** Objects whose every value is a list of ids. */
const ID_LIST_GROUP_KEYS = new Set(["costs", "effectSelections"]);

const isAbsent = (value: unknown): boolean => value === undefined || value === null;
const isId = (value: unknown): boolean => typeof value === "string";
const isIdList = (value: unknown): boolean => Array.isArray(value) && value.every(isId);

function isTargetInput(value: unknown): boolean {
  if (isSlottedTargetInput(value)) {
    const slots = value as unknown as Record<string, unknown>;
    return SLOTTED_TARGET_SLOT_KEYS[value.kind].every((key) => isIdList(slots[key]));
  }
  return isId(value) || isIdList(value);
}

function isWellFormed(key: string, value: unknown): boolean {
  if (isAbsent(value)) {
    return true;
  }
  if (ID_KEYS.has(key)) {
    return isId(value);
  }
  if (ID_LIST_KEYS.has(key)) {
    return isIdList(value);
  }
  if (ID_LIST_GROUP_KEYS.has(key)) {
    return (
      typeof value === "object" &&
      Object.values(value as object).every((list) => isAbsent(list) || isIdList(list))
    );
  }
  return key !== "targets" || isTargetInput(value);
}

/**
 * The first id field of a move's arguments that is not an id, or not a list of
 * ids. Card lookups turn `["card-1"]` into `"card-1"`, so such a value would
 * find a card and still differ from it in every comparison.
 */
export function findMalformedIdField(args: unknown): string | undefined {
  if (typeof args !== "object" || args === null) {
    return undefined;
  }
  return Object.entries(args).find(([key, value]) => !isWellFormed(key, value))?.[0];
}

/** Refuse a move whose id fields are malformed before the move's own checks read them. */
export function withIdFieldChecks(moves: MoveRecord): MoveRecord {
  return Object.fromEntries(
    Object.entries(moves).map(([moveId, move]) => [
      moveId,
      {
        ...move,
        validate: (
          ctx: Parameters<NonNullable<typeof move.validate>>[0],
        ): RuntimeValidationResult => {
          const args = ctx.args as { params?: unknown } | undefined;
          const field =
            findMalformedIdField(args) ??
            (moveId === "resolveBag" ? findMalformedIdField(args?.params) : undefined);
          if (field) {
            return {
              valid: false,
              error: `Malformed move input: ${field}`,
              errorCode: "MALFORMED_MOVE_INPUT",
            };
          }
          return move.validate?.(ctx) ?? { valid: true };
        },
      },
    ]),
  );
}
