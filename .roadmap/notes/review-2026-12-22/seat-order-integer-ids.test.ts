// Place in: submodules/lorcana/packages/lorcana/lorcana-engine/src/types/
// Run:      bun test --cwd packages/lorcana/lorcana-engine src/types/seat-order-integer-ids.test.ts
// Proves: G.lore is built with Object.fromEntries(playerIds...), and JavaScript lists
// integer-like keys first in ascending numeric order. Every "seat order" read that uses
// Object.keys(G.lore) (advanceTurnToNextPlayer pass-turn.ts:486, getPlayersInGame
// player-removal.ts:48, leave-game.ts:184, leave-during-setup.ts:65) therefore follows
// numeric order, not the seats the host passed (ctx.playerIds, used for mulligan order,
// the bag resolver and the lore tie-break).
import { expect, it } from "bun:test";
import { createInitialLorcanaG } from "./runtime-state";
import { getPlayersInGame } from "../runtime-moves/state/player-removal";

it("seat order survives integer-like player ids", () => {
  const seats = ["10", "9", "8"] as never[];
  const G = createInitialLorcanaG(seats[0]!, seats[1]!, seats[2]!);
  // Buggy engine: ["8", "9", "10"], so play passes 10 -> 8 -> 9 instead of 10 -> 9 -> 8.
  expect(getPlayersInGame(G) as string[]).toEqual(["10", "9", "8"]);
});

it("seat order survives one integer-like id between two other ids", () => {
  const G = createInitialLorcanaG("alice" as never, "7" as never, "bob" as never);
  // Buggy engine: ["7", "alice", "bob"], so after alice comes bob, not seat 2.
  expect(getPlayersInGame(G) as string[]).toEqual(["alice", "7", "bob"]);
});
