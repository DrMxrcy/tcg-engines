// Coconut Tinker Bell - Giant Fairy (Beta): "Whenever one of your other abilities or
// actions deals damage to an opposing character, deal 1 damage to that character."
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
import { tinkerBellGiantFairyCoconut } from "./015-tinker-bell-giant-fairy";

const tinker = coconutEngineCard(tinkerBellGiantFairyCoconut);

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

const pinger = createMockCharacter({
  id: "coco-tinker-pinger",
  name: "Pinger",
  cost: 2,
  strength: 1,
  willpower: 5,
  abilities: [
    {
      type: "activated",
      id: "coco-tinker-ping",
      name: "PING",
      text: "{E} - Deal 1 damage to chosen opposing character.",
      cost: { exert: true },
      effect: { type: "deal-damage", amount: 1, target: "CHOSEN_OPPOSING_CHARACTER" },
    },
  ],
});
const zap = createMockAction({
  id: "coco-tinker-zap",
  name: "Zap",
  cost: 1,
  abilities: [
    {
      type: "action",
      effect: { type: "deal-damage", amount: 1, target: "CHOSEN_OPPOSING_CHARACTER" },
    },
  ],
});
const big = createMockCharacter({
  id: "coco-tinker-big",
  name: "Big",
  cost: 5,
  strength: 1,
  willpower: 8,
});

describe("Coconut: Tinker Bell - Giant Fairy", () => {
  it("one of your abilities deals damage to an opposing character: 1 more damage", () => {
    const game = threePlayers(
      { coconut: tinker, play: [{ card: pinger, isDrying: false }] },
      undefined,
      { play: [{ card: big, isDrying: false }] },
    );
    const [bigId] = game.getCardInstanceIdsInZone("play", P3);
    expect(
      game.asPlayerOne().activateAbility(pinger, { ability: "PING", targets: [bigId!] }),
    ).toBeSuccessfulCommand();
    answer(game);
    expect(game.asServer().getDamage(bigId!)).toBe(2);
  });

  it("one of your actions deals damage: 1 more damage", () => {
    const game = threePlayers({ coconut: tinker, hand: [zap], inkwell: 1 }, undefined, {
      play: [{ card: big, isDrying: false }],
    });
    const [bigId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().playCard(zap, { targets: [bigId!] })).toBeSuccessfulCommand();
    answer(game);
    expect(game.asServer().getDamage(bigId!)).toBe(2);
  });

  it("challenge damage is not dealt by an ability or action", () => {
    const game = threePlayers(
      { coconut: tinker, play: [{ card: pinger, isDrying: false }] },
      undefined,
      { play: [{ card: big, isDrying: false, exerted: true }] },
    );
    const [bigId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().challenge(pinger, bigId!)).toBeSuccessfulCommand();
    answer(game);
    expect(game.asServer().getDamage(bigId!)).toBe(1);
  });

  it("an opponent's Tinker Bell does not add damage to your ability", () => {
    const game = threePlayers(
      { play: [{ card: pinger, isDrying: false }] },
      { coconut: tinker, deck: 10 },
      { play: [{ card: big, isDrying: false }] },
    );
    const [bigId] = game.getCardInstanceIdsInZone("play", P3);
    expect(
      game.asPlayerOne().activateAbility(pinger, { ability: "PING", targets: [bigId!] }),
    ).toBeSuccessfulCommand();
    answer(game);
    expect(game.asServer().getDamage(bigId!)).toBe(1);
  });
});
