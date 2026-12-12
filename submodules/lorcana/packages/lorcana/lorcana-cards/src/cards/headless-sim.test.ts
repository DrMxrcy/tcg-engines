import { describe, expect, it } from "bun:test";
import {
  LorcanaServer,
  computeAutomatedActionStateFingerprint,
  type FastRolloutPolicy,
} from "@tcg/lorcana-engine";
import { PLAYER_ONE, PLAYER_TWO } from "@tcg/lorcana-engine/testing";
import { allCards } from "./catalog-data";
import { getLorcanaCardCatalogSync } from "./sync";

/**
 * A headless server (simulation mode: no animations, history, undo or
 * broadcast) plays the same game as a normal server: real cards, seeded
 * two-ink decks, bot-vs-bot to the end of the game.
 */

const INKS = ["amber", "amethyst", "emerald", "ruby", "sapphire", "steel"] as const;
const POOL = allCards.filter(
  (card) => card.name != null && !("missingImplementation" in card && card.missingImplementation),
);

function createRandom(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

/** 15 distinct cards x 4 from two inks. */
function buildDeck(random: () => number): string[] {
  const first = INKS[Math.floor(random() * INKS.length)]!;
  let second: string = first;
  while (second === first) {
    second = INKS[Math.floor(random() * INKS.length)]!;
  }
  const byName = new Map<string, string>();
  for (const card of POOL) {
    const inks: readonly string[] = card.inkType ?? [];
    if (inks.length > 0 && inks.every((ink) => ink === first || ink === second)) {
      const key = `${card.name} - ${"version" in card ? (card.version ?? "") : ""}`;
      if (!byName.has(key)) {
        byName.set(key, card.id);
      }
    }
  }
  const ids = [...byName.values()];
  const deck: string[] = [];
  while (deck.length < 60 && ids.length > 0) {
    const [id] = ids.splice(Math.floor(random() * ids.length), 1);
    deck.push(id!, id!, id!, id!);
  }
  return deck;
}

function createServer(seed: number, headless: boolean): LorcanaServer {
  const random = createRandom(Math.imul(seed + 1, 2654435761));
  const cardInstances: Record<string, string> = {};
  const owners: Record<string, string[]> = {};
  for (const playerId of [PLAYER_ONE, PLAYER_TWO]) {
    owners[playerId] = buildDeck(random).map((cardId, index) => {
      const instanceId = `${playerId}-${index}`;
      cardInstances[instanceId] = cardId;
      return instanceId;
    });
  }
  const server = new LorcanaServer({
    seed: `headless-sim-${seed}`,
    matchID: "headless-sim-match",
    gameID: "headless-sim-game",
    goingFirst: PLAYER_ONE,
    cardCatalog: getLorcanaCardCatalogSync(),
    players: [{ id: PLAYER_ONE }, { id: PLAYER_TWO }],
    cardsMaps: { cardInstances, owners },
    headless,
  });
  expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE).success).toBe(true);
  return server;
}

/** State fingerprint without the ruleset hash (it embeds the creation time). */
function fingerprint(server: LorcanaServer): string {
  const state = server.getState();
  return computeAutomatedActionStateFingerprint({
    ...state,
    ctx: { ...state.ctx, rulesetHash: "" },
  } as typeof state);
}

const SEEDS = Array.from({ length: 10 }, (_, index) => index);
const POLICIES: FastRolloutPolicy[] = [{ kind: "random" }, { kind: "strategy" }];

describe("headless server with real cards", () => {
  for (const policy of POLICIES) {
    for (const seed of SEEDS) {
      it(`plays the same game as a normal server (${policy.kind} policy, seed ${seed})`, () => {
        const normal = createServer(seed, false);
        const headless = createServer(seed, true);
        expect(fingerprint(headless)).toBe(fingerprint(normal));

        const normalResult = normal.fastRollout({ seed, policy });
        const headlessResult = headless.fastRollout({ seed, policy });

        // A few strategy games stop "blocked" (a bot limitation, not a rules
        // outcome); the headless game must stop the same way.
        expect(["game-ended", "blocked"]).toContain(normalResult.stopReason);
        expect(headlessResult).toEqual(normalResult);
        expect(fingerprint(headless)).toBe(fingerprint(normal));
        expect(headless.getWinner()).toBe(normal.getWinner());
        expect(headless.getTurnNumber()).toBe(normal.getTurnNumber());
        expect(headless.getStateID()).toBe(normal.getStateID());
      }, 60_000);
    }
  }
});
