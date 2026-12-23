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
 */
const committedStates = new WeakSet<object>();
const committedParts = new WeakSet<object>();

/** Marks `state`, its `G` and its private zones as committed by the runtime and returns it. */
export function markCommittedState<TState extends object>(state: TState): TState {
  committedStates.add(state);
  const { G, ctx } = state as { G?: unknown; ctx?: { zones?: { private?: unknown } } };
  for (const part of [G, ctx?.zones?.private]) {
    if (typeof part === "object" && part !== null) committedParts.add(part);
  }
  return state;
}

/** True when the runtime committed `state` (see the module comment). */
export function isCommittedState(state: unknown): boolean {
  return typeof state === "object" && state !== null && committedStates.has(state);
}

/**
 * True when `part` is the `G` or the private zones of a committed state. Move contexts
 * carry these parts without the state they came from. A Mutative draft is a proxy, never
 * the committed object, so a part read inside a move is not committed.
 */
export function isCommittedStatePart(part: unknown): boolean {
  return typeof part === "object" && part !== null && committedParts.has(part);
}
