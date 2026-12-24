// Coconut Darkwing Duck & Launchpad - St. Canard's Finest (Beta 2): "During your turn,
// whenever an opposing character is banished in a challenge, gain 1 lore. If they were a
// Villain character, gain 3 lore instead."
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
import { darkwingDuckAndLaunchpadStCanardsFinestCoconut } from "./025-darkwing-duck-and-launchpad-st-canards-finest";

const darkwing = coconutEngineCard(darkwingDuckAndLaunchpadStCanardsFinestCoconut);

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

const brawler = createMockCharacter({
  id: "coco-darkwing-brawler",
  name: "Brawler",
  cost: 4,
  strength: 5,
  willpower: 5,
});
const weakling = createMockCharacter({
  id: "coco-darkwing-weakling",
  name: "Weakling",
  cost: 1,
  strength: 1,
  willpower: 1,
});
const hero = createMockCharacter({
  id: "coco-darkwing-hero",
  name: "Hero",
  cost: 1,
  strength: 1,
  willpower: 1,
  classifications: ["Storyborn", "Hero"],
});
const villain = createMockCharacter({
  id: "coco-darkwing-villain",
  name: "Villain",
  cost: 1,
  strength: 1,
  willpower: 1,
  classifications: ["Storyborn", "Villain"],
});

const banishAction = createMockAction({
  id: "coco-darkwing-banish",
  name: "Banish",
  cost: 1,
  abilities: [{ type: "action", effect: { type: "banish", target: "CHOSEN_CHARACTER" } }],
});

describe("Coconut: Darkwing Duck & Launchpad - St. Canard's Finest", () => {
  it("an opposing character is banished in a challenge: gain 1 lore", () => {
    const game = threePlayers(
      { coconut: darkwing, play: [{ card: brawler, isDrying: false }] },
      undefined,
      { play: [{ card: hero, isDrying: false, exerted: true }] },
    );
    const [heroId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().challenge(brawler, heroId!)).toBeSuccessfulCommand();
    answer(game);
    expect(game.getCardInstanceIdsInZone("discard", P3)).toContain(heroId!);
    expect(game.getLore(PLAYER_ONE)).toBe(1);
  });

  it("a Villain: gain 3 lore instead", () => {
    const game = threePlayers(
      { coconut: darkwing, play: [{ card: brawler, isDrying: false }] },
      undefined,
      { play: [{ card: villain, isDrying: false, exerted: true }] },
    );
    const [villainId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().challenge(brawler, villainId!)).toBeSuccessfulCommand();
    answer(game);
    expect(game.getLore(PLAYER_ONE)).toBe(3);
  });

  it("your own character banished in the challenge: no lore", () => {
    const game = threePlayers(
      { coconut: darkwing, play: [{ card: weakling, isDrying: false }] },
      undefined,
      { play: [{ card: brawler, isDrying: false, exerted: true }] },
    );
    const [brawlerId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().challenge(weakling, brawlerId!)).toBeSuccessfulCommand();
    answer(game);
    expect(game.getCardInstanceIdsInZone("discard", PLAYER_ONE)).toHaveLength(1);
    expect(game.getLore(PLAYER_ONE)).toBe(0);
  });

  it("an opposing character banished outside a challenge: no lore", () => {
    const game = threePlayers({ coconut: darkwing, hand: [banishAction], inkwell: 1 }, undefined, {
      play: [{ card: villain, isDrying: false }],
    });
    const [villainId] = game.getCardInstanceIdsInZone("play", P3);
    expect(
      game.asPlayerOne().playCard(banishAction, { targets: [villainId!] }),
    ).toBeSuccessfulCommand();
    answer(game);
    expect(game.getCardInstanceIdsInZone("discard", P3)).toContain(villainId!);
    expect(game.getLore(PLAYER_ONE)).toBe(0);
  });

  it("an opposing character banished in a challenge on an opponent's turn: no lore", () => {
    const game = threePlayers(
      { coconut: darkwing, play: [{ card: brawler, isDrying: false, exerted: true }] },
      undefined,
      { play: [{ card: villain, isDrying: false }] },
    );
    const [brawlerId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [villainId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(game.asLorcanaPlayer(P3).challenge(villainId!, brawlerId!)).toBeSuccessfulCommand();
    answer(game);
    expect(game.getCardInstanceIdsInZone("discard", P3)).toContain(villainId!);
    expect(game.getLore(PLAYER_ONE)).toBe(0);
  });
});
