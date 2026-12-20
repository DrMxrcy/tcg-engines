import type { PlayerId } from "#core";
import type { TargetSelectionInput } from "../../../targeting/runtime";
import { isPlayerRemovedFromGame } from "../../state/player-removal";

/**
 * "Chosen opponent" (CR 1.3.5.2, 6.1.3): a `for-each-opponent` wrapper with
 * `chosen: true` resolves its child for one opponent its controller chooses
 * among the opponents still in the game. A continuation cursor
 * (`remainingOpponentIds`) means the choice was already made.
 */
export function isUnresolvedChosenOpponentEffect(
  effect: unknown,
): effect is { type: "for-each-opponent"; chosen: true; effect: unknown } {
  if (!effect || typeof effect !== "object") return false;
  const record = effect as Record<string, unknown>;
  return (
    record.type === "for-each-opponent" &&
    record.chosen === true &&
    record.remainingOpponentIds === undefined
  );
}

/** With two seats the only opponent is the chosen one: the child alone, as printed. */
export function unwrapTwoSeatChosenOpponent(
  effect: unknown,
  playerIds: readonly string[],
): unknown {
  return isUnresolvedChosenOpponentEffect(effect) && playerIds.length <= 2 ? effect.effect : effect;
}

/** Opponents still in the game (CR 9.2.3), in turn order after the controller. */
export function getChosenOpponentCandidates(
  G: { readonly removedPlayers?: readonly PlayerId[] } | undefined,
  playerIds: readonly PlayerId[],
  controllerId: PlayerId,
): PlayerId[] {
  const start = playerIds.indexOf(controllerId);
  const ordered =
    start < 0 ? [...playerIds] : [...playerIds.slice(start + 1), ...playerIds.slice(0, start)];
  return ordered.filter(
    (playerId) => playerId !== controllerId && !(G && isPlayerRemovedFromGame(G, playerId)),
  );
}

/** The opponent picked: the only candidate, or exactly one candidate in the selection. */
export function getSelectedChosenOpponent(
  candidates: readonly PlayerId[],
  selection: TargetSelectionInput,
): PlayerId | undefined {
  if (candidates.length === 1) return candidates[0];
  const raw = Array.isArray(selection) ? selection : selection ? [selection] : [];
  const picked = [...new Set(raw.map(String))].filter((id) => candidates.includes(id as PlayerId));
  return picked.length === 1 ? (picked[0] as PlayerId) : undefined;
}

const strippedCache = new WeakMap<object, unknown>();

/**
 * The same value with every unresolved "chosen opponent" wrapper replaced by its
 * child (the two-seat reading, as printed). Unchanged values keep their reference.
 */
export function stripChosenOpponentWrappers<T>(value: T): T {
  if (!value || typeof value !== "object") return value;
  const cached = strippedCache.get(value);
  if (cached !== undefined) return cached as T;
  let result: unknown = value;
  if (isUnresolvedChosenOpponentEffect(value)) {
    result = stripChosenOpponentWrappers(value.effect);
  } else if (Array.isArray(value)) {
    const items = value.map((item) => stripChosenOpponentWrappers(item));
    if (items.some((item, index) => item !== value[index])) result = items;
  } else {
    let copy: Record<string, unknown> | undefined;
    for (const [key, entry] of Object.entries(value)) {
      const next = stripChosenOpponentWrappers(entry);
      if (next !== entry) {
        copy ??= { ...(value as Record<string, unknown>) };
        copy[key] = next;
      }
    }
    if (copy) result = copy;
  }
  strippedCache.set(value, result);
  return result as T;
}
