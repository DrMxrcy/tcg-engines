// Pod preset: 3-4 seats, the normal rules (CR 9.2), Core or Infinity decks, 20 lore
// (CR 1.8.1.1) and a random starting player (CR 2.2.1.1). Lore ties: CR 1.8.4, "If
// multiple conditions are met by multiple players during a game state check, a single
// game state check occurs and each player's results occur in turn order", so the
// active player, first in turn order, wins.
// .agents/skills/lorcana-rules/references/disney-lorcana-comprehensive-rules/Disney-Lorcana-Comprehensive-Rules.md

import { describe, expect, it } from "bun:test";
import type { PlayerId } from "#core";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
} from "../../testing";
import {
  LORCANA_POD_PRESET,
  isLorcanaPodDeckFormat,
  pickLorcanaPodStartingPlayer,
  validateLorcanaPodSeats,
} from "./pod-preset";

const third = "player_three" as PlayerId;
const fourth = "player_four" as PlayerId;
const SEATS = [PLAYER_ONE, PLAYER_TWO, third, fourth];

const eachPlayerGainsLore = createMockAction({
  id: "pod-each-player-gains-lore",
  name: "Each Player Gains Lore",
  cost: 1,
  abilities: [
    {
      type: "action",
      effect: { type: "gain-lore", amount: 1, target: "EACH_PLAYER" },
    },
  ],
});

/**
 * A 4-player pod where player three, the active player, holds an action that gives
 * every player 1 lore. Turn order from player three: three, four, one, two.
 */
function podOnPlayerThreesTurn(lore: Record<string, number>) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { lore: lore[PLAYER_ONE] ?? 0, deck: 5 },
    { lore: lore[PLAYER_TWO] ?? 0, deck: 5 },
    {
      additionalPlayers: {
        [third]: { lore: lore[third] ?? 0, hand: [eachPlayerGainsLore], inkwell: 1, deck: 5 },
        [fourth]: { lore: lore[fourth] ?? 0, deck: 5 },
      },
    },
  );
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  expect(g.getBoard("authoritative").turnPlayer).toBe(third);
  return g;
}

describe("pod preset", () => {
  it("is Core or Infinity decks, 20 lore, 3-4 seats and a random starting player", () => {
    expect(LORCANA_POD_PRESET).toEqual({
      id: "pod",
      label: "Pod",
      deckFormatIds: ["core-constructed", "infinity"],
      minSeats: 3,
      maxSeats: 4,
      loreToWin: 20,
      startingPlayer: "random",
    });
    expect(isLorcanaPodDeckFormat("core-constructed")).toBe(true);
    expect(isLorcanaPodDeckFormat("infinity")).toBe(true);
    expect(isLorcanaPodDeckFormat("pack-rush")).toBe(false);
  });

  it("accepts 3 or 4 distinct seats only", () => {
    expect(() => validateLorcanaPodSeats(SEATS.slice(0, 3))).not.toThrow();
    expect(() => validateLorcanaPodSeats(SEATS)).not.toThrow();
    expect(() => validateLorcanaPodSeats(SEATS.slice(0, 2))).toThrow("3 to 4 seats, got 2");
    expect(() => validateLorcanaPodSeats([...SEATS, "player_five"])).toThrow("3 to 4 seats, got 5");
    expect(() => validateLorcanaPodSeats([PLAYER_ONE, PLAYER_TWO, PLAYER_TWO])).toThrow("distinct");
  });

  it("picks the starting player from the seed: same seed, same player; every seat can start", () => {
    const picks = new Set<string>();
    for (let seed = 0; seed < 64; seed += 1) {
      const pick = pickLorcanaPodStartingPlayer(`seed-${seed}`, SEATS);
      expect(SEATS).toContain(pick);
      expect(pickLorcanaPodStartingPlayer(`seed-${seed}`, SEATS)).toBe(pick);
      picks.add(pick);
    }
    expect([...picks].sort()).toEqual([...SEATS].sort());
    expect(() => pickLorcanaPodStartingPlayer("seed", SEATS.slice(0, 2))).toThrow("3 to 4 seats");
  });
});

describe("pod lore ties (CR 1.8.4)", () => {
  it("the active player wins when one effect brings every player to 20 lore", () => {
    const g = podOnPlayerThreesTurn({
      [PLAYER_ONE]: 19,
      [PLAYER_TWO]: 19,
      [third]: 19,
      [fourth]: 19,
    });
    try {
      expect(g.asLorcanaPlayer(third).playCard(eachPlayerGainsLore)).toBeSuccessfulCommand();
      for (const seat of SEATS) expect(g.getLore(seat)).toBe(20);
      expect(g.asServer().isGameOver()).toBe(true);
      expect(g.asServer().getWinner()).toBe(third);
    } finally {
      g.dispose();
    }
  });

  it("below the goal, the active player passes the win to the next player in turn order", () => {
    // Turn order from player three: three (0 lore), four, one, two (19 each).
    const g = podOnPlayerThreesTurn({
      [PLAYER_ONE]: 19,
      [PLAYER_TWO]: 19,
      [third]: 0,
      [fourth]: 19,
    });
    try {
      expect(g.asLorcanaPlayer(third).playCard(eachPlayerGainsLore)).toBeSuccessfulCommand();
      expect(g.asServer().isGameOver()).toBe(true);
      expect(g.asServer().getWinner()).toBe(fourth);
    } finally {
      g.dispose();
    }
  });

  it("a player who left the game can't win the tie (CR 9.2.3); the next in turn order does", () => {
    const g = podOnPlayerThreesTurn({
      [PLAYER_ONE]: 19,
      [PLAYER_TWO]: 19,
      [third]: 0,
      [fourth]: 19,
    });
    try {
      expect(g.asLorcanaPlayer(fourth).concede(fourth)).toBeSuccessfulCommand();
      expect(g.asServer().isGameOver()).toBe(false);
      expect(g.asLorcanaPlayer(third).playCard(eachPlayerGainsLore)).toBeSuccessfulCommand();
      expect(g.asServer().isGameOver()).toBe(true);
      expect(g.asServer().getWinner()).toBe(PLAYER_ONE);
    } finally {
      g.dispose();
    }
  });
});
