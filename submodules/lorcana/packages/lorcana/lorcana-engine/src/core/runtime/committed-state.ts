/**
 * Committed match states
 *
 * A state is "committed" once the runtime has made it its current state after a
 * command, a clock settle, a priority grant or a restore. The runtime never
 * mutates a committed state again: the next command produces a new state through
 * Mutative (copy-on-write), so unchanged subtrees keep their identity and changed
 * ones get new objects. Caches may therefore key values derived from a committed
 * state on the identity of its parts.
 *
 * States handed in from outside (`loadState`, the initial state) are not marked:
 * their owner may still hold and mutate them. Production runs with Mutative's
 * auto-freeze off, so `Object.isFrozen` cannot stand in for this mark.
 * `withStableState` marks such a state for one synchronous read-only task.
 *
 * Every mark is a stamp of its own. A cache that outlives a `withStableState` call must keep
 * the stamp next to its value and compare it: the owner may have changed the state since.
 */
const committedStates = new WeakMap<object, object>();
const committedParts = new WeakMap<object, object>();

function getStateParts(state: object): object[] {
  const { G, ctx } = state as {
    G?: unknown;
    ctx?: { zones?: { private?: unknown }; status?: unknown; priority?: unknown };
  };
  return [G, ctx?.zones?.private, ctx?.status, ctx?.priority].filter(
    (part): part is object => typeof part === "object" && part !== null,
  );
}

/** Marks `state`, its `G`, private zones, status and priority as committed by the runtime and returns it. */
export function markCommittedState<TState extends object>(state: TState): TState {
  const stamp = {};
  if (!committedStates.has(state)) committedStates.set(state, stamp);
  for (const part of getStateParts(state)) {
    if (!committedParts.has(part)) committedParts.set(part, stamp);
  }
  return state;
}

/**
 * Runs `task`, which must be synchronous and must not change `state`, with `state` marked as
 * committed, so a loaded state is read as fast as a played one. The marks this call set are
 * taken back when the task ends.
 */
export function withStableState<TResult>(state: object, task: () => TResult): TResult {
  if (committedStates.has(state)) return task();
  const ownParts = getStateParts(state).filter((part) => !committedParts.has(part));
  markCommittedState(state);
  try {
    return task();
  } finally {
    committedStates.delete(state);
    for (const part of ownParts) committedParts.delete(part);
  }
}

/** True when the runtime committed `state` (see the module comment). */
export function isCommittedState(state: unknown): boolean {
  return getCommittedStateStamp(state) !== undefined;
}

/** The mark of a committed state; a state marked again later gets another one. */
export function getCommittedStateStamp(state: unknown): object | undefined {
  return typeof state === "object" && state !== null ? committedStates.get(state) : undefined;
}

/** The mark of the `G`, private zones, status or priority of a committed state. */
export function getCommittedPartStamp(part: unknown): object | undefined {
  return typeof part === "object" && part !== null ? committedParts.get(part) : undefined;
}

/**
 * True when `part` is the `G` or the private zones of a committed state. Move contexts
 * carry these parts without the state they came from. A Mutative draft is a proxy, never
 * the committed object, so a part read inside a move is not committed.
 */
export function isCommittedStatePart(part: unknown): boolean {
  return getCommittedPartStamp(part) !== undefined;
}
