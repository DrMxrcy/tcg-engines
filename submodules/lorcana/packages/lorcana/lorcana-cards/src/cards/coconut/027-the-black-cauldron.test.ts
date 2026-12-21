// Coconut The Black Cauldron (Beta 2): "Whenever one of your characters is banished, you
// may put that card from your discard under one of your items named The Black Cauldron
// faceup."
// A Coconut is outside the game (ruling Q1, plan 152): the fixture puts it in its
// player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { theBlackCauldron } from "../010/items/032-the-black-cauldron";
import { coconutEngineCard } from "./coconut-card";
import { theBlackCauldronCoconut } from "./027-the-black-cauldron";

const cauldronCoconut = coconutEngineCard(theBlackCauldronCoconut);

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

const fodder = createMockCharacter({
  id: "coco-cauldron-fodder",
  name: "Fodder",
  cost: 1,
  strength: 1,
  willpower: 1,
});
const wall = createMockCharacter({
  id: "coco-cauldron-wall",
  name: "Wall",
  cost: 5,
  strength: 5,
  willpower: 5,
});

type PlayEntries = Exclude<Seat["play"], number | undefined>;

function setup(p1Play: PlayEntries, p3: Seat) {
  return threePlayers(
    { coconut: cauldronCoconut, play: [theBlackCauldron, ...p1Play] },
    undefined,
    p3,
  );
}

function faceState(game: LorcanaMultiplayerTestEngine, cardId: string) {
  return game.getAuthoritativeState().ctx.zones.private.cardMeta[cardId]?.publicFaceState;
}

describe("Coconut: The Black Cauldron", () => {
  it("your character is banished: you may put it under your Black Cauldron faceup", () => {
    const game = setup([{ card: fodder, isDrying: false }], {
      play: [{ card: wall, isDrying: false, exerted: true }],
    });
    const [wallId] = game.getCardInstanceIdsInZone("play", P3);
    const [cauldronId, fodderId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    expect(game.asPlayerOne().challenge(fodder, wallId!)).toBeSuccessfulCommand();
    answer(game, { resolveOptional: true, targets: [cauldronId!] });
    expect(game.getCardsUnder(theBlackCauldron)).toEqual([fodderId!]);
    expect(game.getCardInstanceIdsInZone("discard", PLAYER_ONE)).not.toContain(fodderId!);
    expect(faceState(game, fodderId!)).toBe("faceUp");
  });

  it("you may decline: the card stays in your discard", () => {
    const game = setup([{ card: fodder, isDrying: false }], {
      play: [{ card: wall, isDrying: false, exerted: true }],
    });
    const [wallId] = game.getCardInstanceIdsInZone("play", P3);
    const [, fodderId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    expect(game.asPlayerOne().challenge(fodder, wallId!)).toBeSuccessfulCommand();
    answer(game, { resolveOptional: false });
    expect(game.getCardsUnder(theBlackCauldron)).toEqual([]);
    expect(game.getCardInstanceIdsInZone("discard", PLAYER_ONE)).toContain(fodderId!);
  });

  it("an opposing character banished: nothing happens", () => {
    const game = setup([{ card: wall, isDrying: false }], {
      play: [{ card: fodder, isDrying: false, exerted: true }],
    });
    const [fodderId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().challenge(wall, fodderId!)).toBeSuccessfulCommand();
    nothingWaiting(game);
    expect(game.getCardsUnder(theBlackCauldron)).toEqual([]);
    expect(game.getCardInstanceIdsInZone("discard", P3)).toContain(fodderId!);
  });
});
