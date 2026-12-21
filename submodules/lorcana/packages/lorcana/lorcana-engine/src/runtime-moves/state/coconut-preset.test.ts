// Coconut preset: 3-4 seats, the normal multiplayer rules (CR 9.2), 25 lore to win
// instead of 20 (CR 1.8.1.1), each seat's Coconut outside the game, Coconut decks and a
// random starting player (CR 2.2.1.1). Lore ties: CR 1.8.4, "If multiple conditions are
// met by multiple players during a game state check, a single game state check occurs
// and each player's results occur in turn order", so the active player wins (ruling Q8,
// roadmap plan 152).
// .agents/skills/lorcana-rules/references/disney-lorcana-comprehensive-rules/Disney-Lorcana-Comprehensive-Rules.md

import { describe, expect, it } from "bun:test";
import { createRecordCardCatalog, type PlayerId } from "#core";
import type { CardFormatData } from "@tcg/lorcana-types";
import { LorcanaServer } from "../../lorcana-server";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "../../testing";
import type { LorcanaMatchState } from "../../types";
import {
  COCONUT_LORE_TO_WIN,
  LORCANA_COCONUT_PRESET,
  buildLorcanaCoconutMatchRules,
  pickLorcanaCoconutStartingPlayer,
  validateLorcanaCoconutDecks,
  validateLorcanaCoconutSeats,
} from "./coconut-preset";
import { LORCANA_POD_PRESET } from "./pod-preset";

const third = "player_three" as PlayerId;
const fourth = "player_four" as PlayerId;
const SEATS = [PLAYER_ONE, PLAYER_TWO, third, fourth];

/** A mock Coconut: Coconut card data comes later (plan 157). */
const mockCoconut = createMockCharacter({
  id: "coconut-preset-coconut",
  name: "Mock Coconut",
  cost: 0,
});
const filler = createMockCharacter({ id: "coconut-preset-filler", name: "Filler", cost: 1 });

const eachPlayerGainsLore = createMockAction({
  id: "coconut-preset-each-player-gains-lore",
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
 * A 4-player Coconut game (25 lore, a Coconut per seat) where player three, the
 * active player, holds an action that gives every player 1 lore. Turn order from
 * player three: three, four, one, two.
 */
function coconutGameOnPlayerThreesTurn(lore: Record<string, number>) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { coconut: mockCoconut, lore: lore[PLAYER_ONE] ?? 0, deck: 5 },
    { coconut: mockCoconut, lore: lore[PLAYER_TWO] ?? 0, deck: 5 },
    {
      matchRules: { loreToWin: LORCANA_COCONUT_PRESET.loreToWin },
      additionalPlayers: {
        [third]: {
          coconut: mockCoconut,
          lore: lore[third] ?? 0,
          hand: [eachPlayerGainsLore],
          inkwell: 1,
          deck: 5,
        },
        [fourth]: { coconut: mockCoconut, lore: lore[fourth] ?? 0, deck: 5 },
      },
    },
  );
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  expect(g.getBoard("authoritative").turnPlayer).toBe(third);
  return g;
}

function playEachPlayerGainsLore(lore: Record<string, number>) {
  const g = coconutGameOnPlayerThreesTurn(lore);
  expect(g.asLorcanaPlayer(third).playCard(eachPlayerGainsLore)).toBeSuccessfulCommand();
  return g;
}

/** A 4-seat Coconut match created the way a caller would: 20 filler cards and a Coconut per seat. */
function createCoconutServer(seats: readonly string[]) {
  const cardInstances: Record<string, string> = {};
  const owners: Record<string, string[]> = {};
  const coconutCardIds: Record<string, string> = {};
  for (const playerId of seats) {
    owners[playerId] = [];
    for (let index = 0; index < 20; index++) {
      const instanceId = `${playerId}-card-${index}`;
      cardInstances[instanceId] = filler.id;
      owners[playerId]!.push(instanceId);
    }
    coconutCardIds[playerId] = `${playerId}-coconut`;
    cardInstances[coconutCardIds[playerId]!] = mockCoconut.id;
    owners[playerId]!.push(coconutCardIds[playerId]!);
  }
  const goingFirst = pickLorcanaCoconutStartingPlayer("coconut-preset", seats) as PlayerId;
  return new LorcanaServer({
    seed: "coconut-preset",
    matchID: "coconut-preset-match",
    gameID: "coconut-preset-game",
    goingFirst,
    cardCatalog: createRecordCardCatalog("coconut-preset-cards", {
      [filler.id]: filler,
      [mockCoconut.id]: mockCoconut,
    }),
    players: seats.map((id) => ({ id })),
    cardsMaps: { cardInstances, owners },
    matchRules: buildLorcanaCoconutMatchRules(seats, coconutCardIds),
  });
}

describe("Coconut preset", () => {
  it("is Coconut decks, 25 lore, 3-4 seats and a random starting player", () => {
    expect(LORCANA_COCONUT_PRESET).toEqual({
      id: "coconut",
      label: "Coconut",
      deckFormatIds: ["coconut"],
      minSeats: 3,
      maxSeats: 4,
      loreToWin: 25,
      startingPlayer: "random",
    });
    expect(COCONUT_LORE_TO_WIN).toBe(25);
  });

  it("leaves the pod preset unchanged: 20 lore, Core or Infinity decks", () => {
    expect(LORCANA_POD_PRESET.loreToWin).toBe(20);
    expect(LORCANA_POD_PRESET.deckFormatIds).toEqual(["core-constructed", "infinity"]);
    expect(LORCANA_POD_PRESET.id).toBe("pod");
  });

  it("accepts 3 or 4 distinct seats only", () => {
    expect(() => validateLorcanaCoconutSeats(SEATS.slice(0, 3))).not.toThrow();
    expect(() => validateLorcanaCoconutSeats(SEATS)).not.toThrow();
    expect(() => validateLorcanaCoconutSeats(SEATS.slice(0, 2))).toThrow("3 to 4 seats, got 2");
    expect(() => validateLorcanaCoconutSeats([...SEATS, "player_five"])).toThrow(
      "3 to 4 seats, got 5",
    );
    expect(() => validateLorcanaCoconutSeats([PLAYER_ONE, PLAYER_TWO, PLAYER_TWO])).toThrow(
      "distinct",
    );
  });

  it("picks the starting player from the seed: same seed, same player; every seat can start", () => {
    const picks = new Set<string>();
    for (let seed = 0; seed < 64; seed += 1) {
      const pick = pickLorcanaCoconutStartingPlayer(`seed-${seed}`, SEATS);
      expect(SEATS).toContain(pick);
      expect(pickLorcanaCoconutStartingPlayer(`seed-${seed}`, SEATS)).toBe(pick);
      picks.add(pick);
    }
    expect([...picks].sort()).toEqual([...SEATS].sort());
    expect(() => pickLorcanaCoconutStartingPlayer("seed", SEATS.slice(0, 2))).toThrow(
      "3 to 4 seats",
    );
  });

  it("builds the match rules: 25 lore and a Coconut for every seat", () => {
    const seats = SEATS.slice(0, 3);
    expect(
      buildLorcanaCoconutMatchRules(seats, { [PLAYER_ONE]: "a", [PLAYER_TWO]: "b", [third]: "c" }),
    ).toEqual({
      loreToWin: 25,
      coconut: { cardIds: { [PLAYER_ONE]: "a", [PLAYER_TWO]: "b", [third]: "c" } },
    });
    expect(() =>
      buildLorcanaCoconutMatchRules(seats, { [PLAYER_ONE]: "a", [PLAYER_TWO]: "b" }),
    ).toThrow("every seat needs a Coconut, missing [player_three]");
    expect(() =>
      buildLorcanaCoconutMatchRules(seats, {
        [PLAYER_ONE]: "a",
        [PLAYER_TWO]: "b",
        [third]: "c",
        [fourth]: "d",
      }),
    ).toThrow("player_four has a Coconut but no seat");
    expect(() => buildLorcanaCoconutMatchRules(SEATS.slice(0, 2), {})).toThrow("3 to 4 seats");
  });

  it("creates a 4-seat match with 25 lore for every seat and each Coconut outside the deck", () => {
    const server = createCoconutServer(SEATS);
    const state = server.getState() as LorcanaMatchState;
    expect(state.G.matchRules).toEqual({ loreToWin: 25 });
    for (const playerId of SEATS) {
      expect(state.G.loreToWin?.[playerId as PlayerId]).toBe(25);
      expect(state.ctx.zones.private.zoneCards[`command:${playerId}`]).toEqual([
        `${playerId}-coconut`,
      ]);
      expect(state.ctx.zones.private.zoneCards[`deck:${playerId}`]).toHaveLength(20);
    }
  });

  it("validates decks with validateCoconutDeck when a lookup is available", () => {
    const data: Record<string, CardFormatData> = {
      single: { canonicalId: "ci_single", fullName: "Single", sets: ["TFC"], inkTypes: ["amber"] },
      linked: { canonicalId: "ci_linked", fullName: "Linked", sets: ["TFC"], inkTypes: ["ruby"] },
    };
    const lookup = (cardId: string) => data[cardId];
    const coconut = { inkTypes: ["amber"], fourCopyCardNames: ["Linked"] };
    const legal = [
      { cardId: "linked", quantity: 4 },
      { cardId: "single", quantity: 1 },
    ];
    const results = validateLorcanaCoconutDecks(
      {
        [PLAYER_ONE]: { cards: legal, coconut },
        [PLAYER_TWO]: { cards: [{ cardId: "single", quantity: 2 }], coconut },
      },
      lookup,
    );
    expect(results?.[PLAYER_ONE]?.formatId).toBe("coconut");
    const quantity = (playerId: string) =>
      results?.[playerId]?.rules.find((rule) => rule.kind === "CARD_QUANTITY")?.passed;
    expect(quantity(PLAYER_ONE)).toBe(true);
    expect(quantity(PLAYER_TWO)).toBe(false);
    expect(
      validateLorcanaCoconutDecks({ [PLAYER_ONE]: { cards: legal, coconut } }, undefined),
    ).toBe(undefined);
  });
});

describe("Coconut lore to win (25)", () => {
  it("24 lore does not win", () => {
    const g = playEachPlayerGainsLore({
      [PLAYER_ONE]: 23,
      [PLAYER_TWO]: 23,
      [third]: 23,
      [fourth]: 23,
    });
    try {
      for (const seat of SEATS) expect(g.getLore(seat)).toBe(24);
      expect(g.asServer().isGameOver()).toBe(false);
    } finally {
      g.dispose();
    }
  });

  it("20 lore, the normal goal, does not win", () => {
    const g = playEachPlayerGainsLore({
      [PLAYER_ONE]: 19,
      [PLAYER_TWO]: 19,
      [third]: 19,
      [fourth]: 19,
    });
    try {
      for (const seat of SEATS) expect(g.getLore(seat)).toBe(20);
      expect(g.asServer().isGameOver()).toBe(false);
    } finally {
      g.dispose();
    }
  });

  it("25 lore wins", () => {
    const g = playEachPlayerGainsLore({
      [PLAYER_ONE]: 0,
      [PLAYER_TWO]: 24,
      [third]: 0,
      [fourth]: 0,
    });
    try {
      expect(g.getLore(PLAYER_TWO)).toBe(25);
      expect(g.asServer().isGameOver()).toBe(true);
      expect(g.asServer().getWinner()).toBe(PLAYER_TWO);
    } finally {
      g.dispose();
    }
  });

  it("the active player wins when one effect brings every player to 25 lore (CR 1.8.4, Q8)", () => {
    const g = playEachPlayerGainsLore({
      [PLAYER_ONE]: 24,
      [PLAYER_TWO]: 24,
      [third]: 24,
      [fourth]: 24,
    });
    try {
      for (const seat of SEATS) expect(g.getLore(seat)).toBe(25);
      expect(g.asServer().isGameOver()).toBe(true);
      expect(g.asServer().getWinner()).toBe(third);
    } finally {
      g.dispose();
    }
  });

  it("below the goal, the active player passes the win to the next player in turn order", () => {
    // Turn order from player three: three (0 lore), four, one, two (24 each).
    const g = playEachPlayerGainsLore({
      [PLAYER_ONE]: 24,
      [PLAYER_TWO]: 24,
      [third]: 0,
      [fourth]: 24,
    });
    try {
      expect(g.asServer().isGameOver()).toBe(true);
      expect(g.asServer().getWinner()).toBe(fourth);
    } finally {
      g.dispose();
    }
  });
});
