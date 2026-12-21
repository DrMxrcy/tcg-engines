// Coconut Mr. Incredible - Super Strong (Beta): "Whenever you play a Super character,
// they gain Rush this turn and you may exert chosen opposing character with less {S}
// than them."
// A Coconut is outside the game (ruling Q1, plan 152): the fixture puts it in its
// player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { mrIncredibleSuperStrongCoconut } from "./011-mr-incredible-super-strong";

const incredible = coconutEngineCard(mrIncredibleSuperStrongCoconut);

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

const superHero = createMockCharacter({
  id: "coco-incredible-super",
  name: "Super Hero",
  cost: 2,
  strength: 3,
  willpower: 5,
  classifications: ["Storyborn", "Super"],
});
const plainHero = createMockCharacter({
  id: "coco-incredible-plain",
  name: "Plain Hero",
  cost: 2,
  strength: 3,
  classifications: ["Storyborn", "Hero"],
});
const weaker = createMockCharacter({
  id: "coco-incredible-weaker",
  name: "Weaker",
  cost: 1,
  strength: 2,
});
const asStrong = createMockCharacter({
  id: "coco-incredible-as-strong",
  name: "As Strong",
  cost: 1,
  strength: 3,
});

const opponents: Seat = {
  play: [
    { card: weaker, isDrying: false },
    { card: asStrong, isDrying: false },
  ],
};

describe("Coconut: Mr. Incredible - Super Strong", () => {
  it("a Super character gains Rush and exerts a weaker opposing character, then can challenge it", () => {
    const game = threePlayers(
      { coconut: incredible, hand: [superHero], inkwell: 2 },
      undefined,
      opponents,
    );
    const [weakerId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().playCard(superHero)).toBeSuccessfulCommand();
    // The bag item gives Rush, then asks for the optional target.
    expect(game.asPlayerOne().resolveNextBag()).toBeSuccessfulCommand();
    expect(game.hasKeyword(superHero, "Rush")).toBe(true);
    answer(game, { targets: [weakerId!] });
    expect(game.isExertedByInstance(weakerId!)).toBe(true);
    expect(game.hasKeyword(superHero, "Rush")).toBe(true);
    // Rush: the character played this turn challenges.
    expect(game.asPlayerOne().challenge(superHero, weakerId!)).toBeSuccessfulCommand();
  });

  it("an opposing character with as much {S} cannot be chosen", () => {
    const game = threePlayers(
      { coconut: incredible, hand: [superHero], inkwell: 2 },
      undefined,
      opponents,
    );
    const [, asStrongId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().playCard(superHero)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().resolveNextBag()).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().resolveNextPending({ targets: [asStrongId!] }),
    ).not.toBeSuccessfulCommand();
    expect(game.isExertedByInstance(asStrongId!)).toBe(false);
  });

  it("a character that is not a Super gets nothing", () => {
    const game = threePlayers(
      { coconut: incredible, hand: [plainHero], inkwell: 2 },
      undefined,
      opponents,
    );
    expect(game.asPlayerOne().playCard(plainHero)).toBeSuccessfulCommand();
    nothingWaiting(game);
    expect(game.hasKeyword(plainHero, "Rush")).toBe(false);
  });

  it("an opponent's Mr. Incredible does not trigger on your Super character", () => {
    const game = threePlayers(
      { hand: [superHero], inkwell: 2 },
      { coconut: incredible, deck: 10 },
      opponents,
    );
    expect(game.asPlayerOne().playCard(superHero)).toBeSuccessfulCommand();
    nothingWaiting(game);
    expect(game.hasKeyword(superHero, "Rush")).toBe(false);
  });
});
