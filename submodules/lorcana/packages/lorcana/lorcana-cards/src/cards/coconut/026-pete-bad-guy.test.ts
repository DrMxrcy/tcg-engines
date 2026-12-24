// Coconut Pete - Bad Guy (Beta 2): "Whenever you play an action, if it's the second
// action you played this turn, chosen opposing character gains Reckless and can't
// challenge your characters or locations until the start of your next turn."
// A Coconut is outside the game (ruling Q1, plan 152): the fixture puts it in its
// player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { peteBadGuyCoconut } from "./026-pete-bad-guy";

const pete = coconutEngineCard(peteBadGuyCoconut);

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

const quickAction = (n: number) =>
  createMockAction({
    id: `coco-pete-action-${n}`,
    name: `Action ${n}`,
    cost: 1,
    abilities: [{ type: "action", effect: { type: "draw", amount: 1, target: "CONTROLLER" } }],
  });
const first = quickAction(1);
const second = quickAction(2);
const yours = createMockCharacter({ id: "coco-pete-yours", name: "Yours", cost: 2, willpower: 5 });
const theirs = createMockCharacter({
  id: "coco-pete-theirs",
  name: "Theirs",
  cost: 2,
  willpower: 5,
});
const target = createMockCharacter({
  id: "coco-pete-target",
  name: "Target",
  cost: 2,
  strength: 2,
});

const spot = createMockLocation({
  id: "coco-pete-spot",
  name: "Spot",
  cost: 1,
  willpower: 6,
  moveCost: 1,
});

describe("Coconut: Pete - Bad Guy", () => {
  it("your second action: the chosen opposing character gains Reckless and can't challenge your characters", () => {
    const game = threePlayers(
      {
        coconut: pete,
        hand: [first, second],
        inkwell: 2,
        play: [{ card: yours, isDrying: false }],
      },
      { deck: 10, play: [{ card: theirs, isDrying: false }] },
      { play: [{ card: target, isDrying: false }] },
    );
    const [targetId] = game.getCardInstanceIdsInZone("play", P3);
    const [theirsId] = game.getCardInstanceIdsInZone("play", "player_two");
    expect(game.asPlayerOne().playCard(first)).toBeSuccessfulCommand();
    nothingWaiting(game);
    expect(game.asPlayerOne().playCard(second)).toBeSuccessfulCommand();
    answer(game, { targets: [targetId!] });
    expect(game.hasKeyword(targetId!, "Reckless")).toBe(true);

    // Exert the challengeable characters, then go to player three's turn.
    expect(game.asPlayerOne().quest(yours)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().quest(theirsId!)).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    const p3 = game.asLorcanaPlayer(P3);
    const [yoursId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    expect(p3.challenge(targetId!, yoursId!)).not.toBeSuccessfulCommand();
    expect(p3.challenge(targetId!, theirsId!)).toBeSuccessfulCommand();
  });

  it("your first action of the turn: nothing happens", () => {
    const game = threePlayers({ coconut: pete, hand: [first], inkwell: 1 }, undefined, {
      play: [{ card: target, isDrying: false }],
    });
    const [targetId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().playCard(first)).toBeSuccessfulCommand();
    nothingWaiting(game);
    expect(game.hasKeyword(targetId!, "Reckless")).toBe(false);
  });

  it("the chosen character can't challenge your locations, but can challenge another player's", () => {
    const game = threePlayers(
      { coconut: pete, hand: [first, second], inkwell: 2, play: [spot] },
      { deck: 10, play: [spot] },
      { play: [{ card: target, isDrying: false }] },
    );
    const [targetId] = game.getCardInstanceIdsInZone("play", P3);
    const [yourSpot] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [theirSpot] = game.getCardInstanceIdsInZone("play", "player_two");
    expect(game.asPlayerOne().playCard(first)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().playCard(second)).toBeSuccessfulCommand();
    answer(game, { targets: [targetId!] });
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    const p3 = game.asLorcanaPlayer(P3);
    expect(p3.challenge(targetId!, yourSpot!)).not.toBeSuccessfulCommand();
    expect(p3.challenge(targetId!, theirSpot!)).toBeSuccessfulCommand();
  });
});
