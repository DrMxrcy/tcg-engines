import {
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
  createMockItem,
  createMockLocation,
  createMockSong,
} from "@tcg/lorcana-engine/testing";

export { PLAYER_ONE, PLAYER_TWO, createMockAction, createMockCharacter, createMockItem, createMockLocation, createMockSong };

let n = 0;
export const mc = (name: string, cost = 2, extra: Record<string, unknown> = {}) =>
  ({ ...createMockCharacter({ id: `p37-${name.replace(/\W+/g, "-")}-${n++}`, name, cost }), ...extra }) as ReturnType<typeof createMockCharacter>;
export const mi = (name: string, cost = 1, extra: Record<string, unknown> = {}) =>
  ({ ...createMockItem({ id: `p37-i-${name.replace(/\W+/g, "-")}-${n++}`, name, cost }), ...extra }) as ReturnType<typeof createMockItem>;
export const ml = (name: string, cost = 1, extra: Record<string, unknown> = {}) =>
  ({ ...createMockLocation({ id: `p37-l-${name.replace(/\W+/g, "-")}-${n++}`, name, cost }), ...extra }) as ReturnType<typeof createMockLocation>;

// Resolve every pending bag effect / choice for a player (accepting optionals).
export function settle(who: any, opts: Record<string, unknown> = {}, max = 8) {
  let last: any;
  for (let i = 0; i < max; i++) {
    if (who.getBagCount() > 0) {
      last = who.resolveNextBag({ resolveOptional: true, ...opts });
      if (!last.success) last = who.resolveNextBag({ resolveOptional: true });
    }
    else if (who.getPendingEffects().length > 0) last = who.resolveNextPending({ resolveOptional: true, ...opts });
    else break;
    if (!last.success) break;
  }
  return last;
}
