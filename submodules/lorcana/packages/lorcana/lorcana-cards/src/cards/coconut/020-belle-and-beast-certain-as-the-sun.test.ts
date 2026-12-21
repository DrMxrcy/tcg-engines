// Coconut Belle & Beast - Certain as the Sun (Beta 2): "Whenever one of your characters
// with cost 5 or more readies, draw a card."
// A Coconut is outside the game (ruling Q1, plan 152): the fixture puts it in its
// player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { belleAndBeastCertainAsTheSunCoconut } from "./020-belle-and-beast-certain-as-the-sun";

const belleAndBeast = coconutEngineCard(belleAndBeastCertainAsTheSunCoconut);

const P3 = "player_three";

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }, p3: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture({ deck: 10, ...p1 }, p2, {
    additionalPlayers: { [P3]: { deck: 10, ...p3 } },
  });
}

type Answer = Parameters<
  ReturnType<LorcanaMultiplayerTestEngine["asPlayerOne"]>["resolveNextBag"]
>[0];

/** Resolves player one's triggered abilities and choices with the same answer. */
function answer(game: LorcanaMultiplayerTestEngine, opts: Answer = {}) {
  const p1 = game.asPlayerOne();
  for (let i = 0; i < 10; i += 1) {
    if (p1.getBagEffects().some((bag) => bag.controllerId === PLAYER_ONE)) {
      expect(p1.resolveNextBag(opts)).toBeSuccessfulCommand();
    } else if (p1.getPendingEffects().length > 0) {
      expect(p1.resolveNextPending(opts)).toBeSuccessfulCommand();
    } else {
      return;
    }
  }
}

function nothingWaiting(game: LorcanaMultiplayerTestEngine) {
  expect(game.asPlayerOne().getBagEffects()).toHaveLength(0);
  expect(game.asPlayerOne().getPendingEffects()).toHaveLength(0);
}

const big = createMockCharacter({ id: "coco-belle-big", name: "Big", cost: 5, strength: 2 });
const small = createMockCharacter({ id: "coco-belle-small", name: "Small", cost: 4, strength: 2 });
const wake = createMockAction({
  id: "coco-belle-wake",
  name: "Wake",
  cost: 1,
  abilities: [{ type: "action", effect: { type: "ready", target: "CHOSEN_CHARACTER" } }],
});

function handCount(game: LorcanaMultiplayerTestEngine, playerId: string) {
  return game.getCardInstanceIdsInZone("hand", playerId).length;
}

describe("Coconut: Belle & Beast - Certain as the Sun", () => {
  it("a character of yours with cost 5 readies: draw a card", () => {
    const game = threePlayers({
      coconut: belleAndBeast,
      hand: [wake],
      inkwell: 1,
      play: [{ card: big, isDrying: false, exerted: true }],
    });
    expect(game.asPlayerOne().playCard(wake, { targets: [big] })).toBeSuccessfulCommand();
    answer(game);
    expect(game.isExerted(big)).toBe(false);
    expect(handCount(game, PLAYER_ONE)).toBe(1);
  });

  it("a character of yours with cost 4 readies: no card", () => {
    const game = threePlayers({
      coconut: belleAndBeast,
      hand: [wake],
      inkwell: 1,
      play: [{ card: small, isDrying: false, exerted: true }],
    });
    expect(game.asPlayerOne().playCard(wake, { targets: [small] })).toBeSuccessfulCommand();
    answer(game);
    expect(game.isExerted(small)).toBe(false);
    expect(handCount(game, PLAYER_ONE)).toBe(0);
  });

  it("readying in your ready step draws; an opponent's character readying does not", () => {
    const game = threePlayers(
      { coconut: belleAndBeast, play: [{ card: big, isDrying: false, exerted: true }] },
      { deck: 10, play: [{ card: big, isDrying: false, exerted: true }] },
    );
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    // Player two's Big readies in their ready step: player one draws nothing.
    expect(handCount(game, PLAYER_ONE)).toBe(0);
    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(game.asLorcanaPlayer(P3).passTurn()).toBeSuccessfulCommand();
    answer(game);
    // Player one's turn: the draw step card plus one for Big readying.
    expect(game.isExerted(big)).toBe(false);
    expect(handCount(game, PLAYER_ONE)).toBe(2);
    expect(handCount(game, PLAYER_TWO)).toBe(1);
  });
});
