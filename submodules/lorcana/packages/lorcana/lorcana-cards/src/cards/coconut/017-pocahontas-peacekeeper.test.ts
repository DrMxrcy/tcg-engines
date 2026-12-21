// Coconut Pocahontas - Peacekeeper (Beta 2.1, official Discord post 2026-11-26):
// "At the end of your turn, if none of your characters challenged this turn and
// 1 or more quested this turn, chosen opposing character gains Adventurous until
// the start of your next turn and you gain 1 lore. (They can't challenge and must
// quest each turn if able.)" Three players: the chosen character may belong to
// either opponent.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { pocahontasPeacekeeperCoconut } from "./017-pocahontas-peacekeeper";

const P3 = "player_three";

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }, p3: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...p1 },
    { deck: 10, ...p2 },
    {
      additionalPlayers: { [P3]: { deck: 10, ...p3 } },
    },
  );
}

function coconutOf(game: LorcanaMultiplayerTestEngine, playerId: string) {
  const state = game.getAuthoritativeState() as unknown as {
    ctx: { zones: { private: { zoneCards: Record<string, string[] | undefined> } } };
  };
  const [id] = state.ctx.zones.private.zoneCards[`command:${playerId}`] ?? [];
  expect(id).toBeDefined();
  return id!;
}

const pocahontas = coconutEngineCard(pocahontasPeacekeeperCoconut);

const quester = createMockCharacter({
  id: "coco-poca-quester",
  name: "Quester",
  cost: 2,
  lore: 2,
  strength: 3,
});
const fighter = createMockCharacter({
  id: "coco-poca-fighter",
  name: "Fighter",
  cost: 2,
  lore: 1,
  strength: 3,
});
const opponentA = createMockCharacter({
  id: "coco-poca-opp-a",
  name: "Opponent A",
  cost: 2,
  lore: 1,
  willpower: 9,
});
const opponentB = createMockCharacter({
  id: "coco-poca-opp-b",
  name: "Opponent B",
  cost: 2,
  lore: 1,
  willpower: 9,
});

function resolveBag(
  game: LorcanaMultiplayerTestEngine,
  opts: { resolveOptional?: boolean; targets?: unknown[] } = {},
) {
  for (let i = 0; i < 10; i += 1) {
    const [bagEffect] = game.asServer().getBagEffects();
    if (!bagEffect) return;
    const client = game.asLorcanaPlayer(bagEffect.controllerId);
    expect(client.resolveBag(bagEffect.id, opts as never)).toBeSuccessfulCommand();
  }
}

describe("Coconut: Pocahontas - Peacekeeper", () => {
  it("quested and no challenge: chosen opposing character (third player's) gains Adventurous and you gain 1 lore", () => {
    const game = threePlayers(
      { coconut: pocahontas, play: [{ card: quester, isDrying: false }] },
      { play: [{ card: opponentA, isDrying: false }] },
      { play: [{ card: opponentB, isDrying: false }] },
    );
    expect(game.asPlayerOne().quest(quester)).toBeSuccessfulCommand();
    expect(game.getLore(PLAYER_ONE)).toBe(2);
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    resolveBag(game, { targets: [opponentB] });
    expect(game.getLore(PLAYER_ONE)).toBe(3);

    const opponentBId = game.getCardInstanceIdsInZone("play", P3)[0]!;
    const opponentAId = game.getCardInstanceIdsInZone("play", PLAYER_TWO)[0]!;
    expect(game.asPlayerOne().hasTemporaryRestriction(opponentBId, "cant-challenge")).toBe(true);
    expect(game.asPlayerOne().hasTemporaryRestriction(opponentBId, "must-quest")).toBe(true);
    expect(game.asPlayerOne().hasTemporaryRestriction(opponentAId, "cant-challenge")).toBe(false);
    // Still on during the third player's turn ("until the start of your next turn").
    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerOne().hasTemporaryRestriction(opponentBId, "must-quest")).toBe(true);
  });

  it("a character of yours challenged this turn: nothing happens", () => {
    const game = threePlayers(
      {
        coconut: pocahontas,
        play: [
          { card: quester, isDrying: false },
          { card: fighter, isDrying: false },
        ],
      },
      { play: [{ card: opponentA, isDrying: false, exerted: true }] },
    );
    expect(game.asPlayerOne().quest(quester)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().challenge(fighter, opponentA)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asServer().getBagEffects()).toHaveLength(0);
    expect(game.getLore(PLAYER_ONE)).toBe(2);
  });

  it("no character quested: nothing happens", () => {
    const game = threePlayers(
      { coconut: pocahontas, play: [{ card: quester, isDrying: false }] },
      { play: [{ card: opponentA, isDrying: false }] },
    );
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asServer().getBagEffects()).toHaveLength(0);
    expect(game.getLore(PLAYER_ONE)).toBe(0);
  });
});
