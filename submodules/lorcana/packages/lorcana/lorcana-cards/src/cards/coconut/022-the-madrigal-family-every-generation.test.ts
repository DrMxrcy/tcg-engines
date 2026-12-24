// Coconut The Madrigal Family - Every Generation (Beta 2.1): "During your turn, whenever
// you remove 1 or more damage from one of your characters, you may ready them. If you
// do, they can't quest or challenge for the rest of this turn."
// A Coconut is outside the game (ruling Q1, plan 152): the fixture puts it in its
// player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { theMadrigalFamilyEveryGenerationCoconut } from "./022-the-madrigal-family-every-generation";

const madrigals = coconutEngineCard(theMadrigalFamilyEveryGenerationCoconut);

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

const hurt = createMockCharacter({ id: "coco-madrigal-hurt", name: "Hurt", cost: 3, willpower: 5 });
const heal = createMockAction({
  id: "coco-madrigal-heal",
  name: "Heal",
  cost: 1,
  abilities: [
    {
      type: "action",
      effect: { type: "remove-damage", amount: 2, target: "CHOSEN_CHARACTER" },
    },
  ],
});

const opposingHealer = createMockCharacter({
  id: "coco-madrigal-opposing-healer",
  name: "Opposing Healer",
  cost: 2,
  strength: 0,
  willpower: 9,
  abilities: [
    {
      id: "coco-madrigal-opposing-healer-1",
      type: "triggered",
      trigger: { event: "challenged", on: "SELF", timing: "whenever" },
      effect: { type: "remove-damage", amount: 2, target: "CHOSEN_CHARACTER" },
    },
  ],
});

const attacker = createMockCharacter({
  id: "coco-madrigal-attacker",
  name: "Attacker",
  cost: 2,
  willpower: 5,
});
const healsWhenChallenged = createMockCharacter({
  id: "coco-madrigal-challenged",
  name: "Challenged",
  cost: 2,
  strength: 1,
  willpower: 9,
  abilities: [
    {
      id: "coco-madrigal-challenged-1",
      type: "triggered",
      trigger: { event: "challenged", on: "SELF", timing: "whenever" },
      effect: { type: "remove-damage", amount: 2, target: "CHOSEN_CHARACTER" },
    },
  ],
});

describe("Coconut: The Madrigal Family - Every Generation", () => {
  it("you remove damage from your character and ready them; they can't quest this turn", () => {
    const game = threePlayers({
      coconut: madrigals,
      hand: [heal],
      inkwell: 1,
      play: [{ card: hurt, isDrying: false, exerted: true, damage: 2 }],
    });
    expect(game.asPlayerOne().playCard(heal, { targets: [hurt] })).toBeSuccessfulCommand();
    answer(game, { resolveOptional: true });
    expect(game.isExerted(hurt)).toBe(false);
    expect(game.hasRestriction(hurt, "cant-quest-or-challenge")).toBe(true);
    expect(game.asPlayerOne().quest(hurt)).not.toBeSuccessfulCommand();
  });

  it("you may decline: the character stays exerted", () => {
    const game = threePlayers({
      coconut: madrigals,
      hand: [heal],
      inkwell: 1,
      play: [{ card: hurt, isDrying: false, exerted: true, damage: 2 }],
    });
    expect(game.asPlayerOne().playCard(heal, { targets: [hurt] })).toBeSuccessfulCommand();
    answer(game, { resolveOptional: false });
    expect(game.isExerted(hurt)).toBe(true);
  });

  it("removing damage from an opposing character does nothing", () => {
    const game = threePlayers({ coconut: madrigals, hand: [heal], inkwell: 1 }, undefined, {
      play: [{ card: hurt, isDrying: false, exerted: true, damage: 2 }],
    });
    const [opposingId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().playCard(heal, { targets: [opposingId!] })).toBeSuccessfulCommand();
    nothingWaiting(game);
    expect(game.isExertedByInstance(opposingId!)).toBe(true);
  });

  it("an opponent removes damage from your character on your turn: they stay exerted", () => {
    const game = threePlayers(
      {
        coconut: madrigals,
        play: [
          { card: hurt, isDrying: false, exerted: true, damage: 2 },
          { card: attacker, isDrying: false },
        ],
      },
      undefined,
      { play: [{ card: opposingHealer, isDrying: false, exerted: true }] },
    );
    const [hurtId, attackerId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [healerId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().challenge(attackerId!, healerId!)).toBeSuccessfulCommand();
    expect(game.asLorcanaPlayer(P3).resolveNextBag({ targets: [hurtId!] })).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getDamage(hurt)).toBe(0);
    nothingWaiting(game);
    expect(game.isExerted(hurt)).toBe(true);
  });

  it("you remove damage from your character on an opponent's turn: they stay exerted", () => {
    const game = threePlayers(
      {
        coconut: madrigals,
        play: [
          { card: hurt, isDrying: false, exerted: true, damage: 2 },
          { card: healsWhenChallenged, isDrying: false, exerted: true },
        ],
      },
      undefined,
      { play: [{ card: attacker, isDrying: false }] },
    );
    const [attackerId] = game.getCardInstanceIdsInZone("play", P3);
    const [hurtId, challengedId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(game.asLorcanaPlayer(P3).challenge(attackerId!, challengedId!)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().resolveNextBag({ targets: [hurtId!] })).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getDamage(hurt)).toBe(0);
    nothingWaiting(game);
    expect(game.isExerted(hurt)).toBe(true);
  });
});
