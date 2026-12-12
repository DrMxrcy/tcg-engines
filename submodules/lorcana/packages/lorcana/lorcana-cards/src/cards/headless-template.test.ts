import { describe, expect, it } from "bun:test";
import {
  LorcanaServer,
  computeAutomatedActionStateFingerprint,
  createLorcanaMatchTemplate,
} from "@tcg/lorcana-engine";
import { PLAYER_ONE, PLAYER_TWO } from "@tcg/lorcana-engine/testing";
import { allCards } from "./catalog-data";
import { getLorcanaCardCatalogSync } from "./sync";

/**
 * A match template (static resources built once, headless servers) plays the
 * same games as servers built from scratch: real cards, seeded two-ink decks,
 * bot-vs-bot to the end of the game, several games interleaved on one template.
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

const DECK_SEED = 7;
const random = createRandom(Math.imul(DECK_SEED + 1, 2654435761));
const DECKS = [PLAYER_ONE, PLAYER_TWO].map((playerId) => ({ playerId, cards: buildDeck(random) }));

function createScratchServer(seed: string): LorcanaServer {
  const cardInstances: Record<string, string> = {};
  const owners: Record<string, string[]> = {};
  for (const deck of DECKS) {
    owners[deck.playerId] = deck.cards.map((cardId, index) => {
      const instanceId = `${deck.playerId}-${index}`;
      cardInstances[instanceId] = cardId;
      return instanceId;
    });
  }
  return new LorcanaServer({
    seed,
    matchID: `scratch-${seed}`,
    goingFirst: PLAYER_ONE,
    cardCatalog: getLorcanaCardCatalogSync(),
    players: [{ id: PLAYER_ONE }, { id: PLAYER_TWO }],
    cardsMaps: { cardInstances, owners },
  });
}

/** State fingerprint without the match/game ids and the ruleset hash (creation time). */
function fingerprint(server: LorcanaServer): string {
  const state = server.getState();
  return computeAutomatedActionStateFingerprint({
    ...state,
    ctx: { ...state.ctx, matchID: "", gameID: "", rulesetHash: "" },
  } as typeof state);
}

const SEEDS = Array.from({ length: 3 }, (_, index) => index);

describe("match template with real cards", () => {
  it("plays the same games as servers built from scratch, interleaved", () => {
    const template = createLorcanaMatchTemplate({
      cardCatalog: getLorcanaCardCatalogSync(),
      decks: DECKS,
    });
    const games = SEEDS.map((seed) => {
      const server = template.createServer({ seed: `template-real-${seed}` });
      expect(server.staticResources).toBe(template.staticResources);
      expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE).success).toBe(true);
      return server;
    });
    // Every template game plays its first 40 steps before any of them finishes.
    for (const [index, server] of games.entries()) {
      server.fastRollout({ seed: SEEDS[index]!, maxSteps: 40 });
    }
    for (const [index, seed] of SEEDS.entries()) {
      const fromTemplate = games[index]!;
      const scratch = createScratchServer(`template-real-${seed}`);
      expect(scratch.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE).success).toBe(true);
      scratch.fastRollout({ seed, maxSteps: 40 });
      expect(fingerprint(fromTemplate)).toBe(fingerprint(scratch));

      const scratchResult = scratch.fastRollout({ seed: `${seed}-rest` });
      const templateResult = fromTemplate.fastRollout({ seed: `${seed}-rest` });
      expect(["game-ended", "blocked"]).toContain(scratchResult.stopReason);
      expect(templateResult).toEqual(scratchResult);
      expect(fingerprint(fromTemplate)).toBe(fingerprint(scratch));
    }
  }, 120_000);
});
