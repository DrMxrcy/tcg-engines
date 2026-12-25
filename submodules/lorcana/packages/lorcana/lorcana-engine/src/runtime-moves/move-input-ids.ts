import type { MoveRecord, RuntimeValidationResult } from "#core";
import type { BagEffectEntry, LorcanaG, PendingActionResolutionInput } from "../types";
import { buildResolutionSelectionContext } from "./resolution/action-effects/selection-context";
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

type MoveContext = Parameters<MoveRecord[string]["execute"]>[0];

/** The ids a value holds, at any depth. */
function collectIds(value: unknown, ids: Set<string>): Set<string> {
  if (typeof value === "string") ids.add(value);
  else if (value && typeof value === "object") {
    for (const child of Object.values(value)) collectIds(child, ids);
  }
  return ids;
}

/** The prompt a trigger in the bag gives, with the "yes" and the mode of this answer. */
function getBagPrompt(ctx: MoveContext, entry: BagEffectEntry, params: unknown): unknown {
  const { resolveOptional, choiceIndex } = (params ?? {}) as PendingActionResolutionInput;
  return buildResolutionSelectionContext({
    origin: "bag",
    requestId: entry.id,
    sourceCardId: entry.sourceId,
    chooserId: entry.chooserId,
    cardPlayed: entry.cardPlayed,
    effect: entry.effect,
    condition: entry.condition,
    resolutionInput: {
      ...entry.resolutionInput,
      ...(resolveOptional === undefined ? {} : { resolveOptional }),
      ...(choiceIndex === undefined ? {} : { choiceIndex }),
    },
    ctx,
  });
}

/**
 * A prompt names the facedown ink its chooser never saw by its slot (`hidden:inkwell:<player>:<n>`,
 * CR 7.5.4). Gives the arguments of the answer the ids of those cards; only for cards the
 * prompt they answer offers this player, so a slot can't be used to test other cards.
 */
function withOfferedInkIds<
  T extends { args?: unknown; G: unknown; playerId?: unknown; framework: { state: unknown } },
>(ctx: T, inkIds = new Set<string>()): T {
  if (!JSON.stringify(ctx.args ?? null).includes('"hidden:inkwell:')) return ctx;
  const { cardIndex, zoneCards } = (ctx.framework.state as MoveContext["framework"]["state"])
    ._zonesPrivate;
  const { pendingEffects, triggeredAbilities } = ctx.G as LorcanaG;
  const offered = new Set<string>();
  const answer = (ctx.args ?? {}) as { bagId?: unknown; effectId?: unknown; params?: unknown };
  const pending = pendingEffects?.find(({ id }) => id === answer.effectId) as
    | { chooserId?: unknown; controllerId?: unknown; selectionContext?: unknown }
    | undefined;
  if (pending && (pending.chooserId ?? pending.controllerId) === ctx.playerId) {
    collectIds(pending.selectionContext, offered);
  }
  const waiting = triggeredAbilities?.bag.items.find(({ id }) => id === answer.bagId);
  if (waiting && (waiting.chooserId ?? waiting.controllerId) === ctx.playerId) {
    collectIds(getBagPrompt(ctx as unknown as MoveContext, waiting, answer.params), offered);
  }
  const inSlot = (value: string): string | undefined => {
    // In a filtered state the slot is the id of the card itself.
    if (!value.startsWith("hidden:inkwell:") || Object.hasOwn(cardIndex, value)) return undefined;
    const separator = value.lastIndexOf(":");
    const cardId =
      zoneCards[value.slice("hidden:".length, separator)]?.[Number(value.slice(separator + 1))];
    return cardId !== undefined && offered.has(cardId) ? cardId : undefined;
  };
  for (const value of collectIds(ctx.args, new Set())) {
    const cardId = inSlot(value);
    if (cardId !== undefined) inkIds.add(cardId);
  }
  const translate = (value: unknown): unknown => {
    if (typeof value === "string") {
      // An answer that names the card in its own slot by id is a guess: as wrong as any other.
      return inkIds.has(value) ? `unknown:${value}` : (inSlot(value) ?? value);
    }
    if (Array.isArray(value)) return value.map(translate);
    if (!value || typeof value !== "object") return value;
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, translate(child)]));
  };
  return { ...ctx, args: translate(ctx.args) };
}

/**
 * Refuse a move whose id fields are malformed before the move's own checks read them, and
 * name the facedown ink of an answer (see `withOfferedInkIds`).
 */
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
          const inkIds = new Set<string>();
          const result = move.validate?.(withOfferedInkIds(ctx, inkIds)) ?? { valid: true };
          if (result.valid || inkIds.size === 0) return result;
          // The refusal goes to the player, who may not learn which card the slot holds: one
          // refusal for all, since a check names, counts or compares ids.
          return {
            valid: false,
            error: "This answer is not legal for the ink that was chosen",
            errorCode: "INVALID_ACTION_TARGET",
          };
        },
        execute: (ctx: MoveContext) => move.execute(withOfferedInkIds(ctx)),
      },
    ]),
  );
}
