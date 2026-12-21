// Coconut Mickey Mouse - Brave Little Tailor (Beta): "Mickey Mouse character
// cards in your hand, deck, and discard gain Shift 2 {I}.". A Coconut is outside the game (ruling Q1, plan 152): the
// fixture puts it in its player's `command` zone, where its abilities are on.
// The engine plays cards only from hand, so the test covers the hand grant.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { mickeyMouseBraveLittleTailorCoconut } from "./006-mickey-mouse-brave-little-tailor";

const mickeyCoconut = coconutEngineCard(mickeyMouseBraveLittleTailorCoconut);
const P3 = "player_three";

const mickeyBase = createMockCharacter({
  id: "coco-mickey-base",
  name: "Mickey Mouse",
  version: "Base",
  cost: 3,
});
const mickeyBig = createMockCharacter({
  id: "coco-mickey-big",
  name: "Mickey Mouse",
  version: "Big",
  cost: 8,
});
const minnieBase = createMockCharacter({
  id: "coco-minnie-base",
  name: "Minnie Mouse",
  version: "Base",
  cost: 3,
});
const minnieBig = createMockCharacter({
  id: "coco-minnie-big",
  name: "Minnie Mouse",
  version: "Big",
  cost: 8,
});

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }, p3: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...p1 },
    { deck: 10, ...p2 },
    { additionalPlayers: { [P3]: { deck: 10, ...p3 } } },
  );
}

function inkSpent(game: LorcanaMultiplayerTestEngine): number {
  return game
    .getCardInstanceIdsInZone("inkwell", PLAYER_ONE)
    .filter((cardId) => game.isExertedByInstance(cardId)).length;
}

describe("Coconut: Mickey Mouse - Brave Little Tailor", () => {
  it("a Mickey Mouse in your hand shifts onto your Mickey Mouse for 2 {I}", () => {
    const game = threePlayers({
      coconut: mickeyCoconut,
      hand: [mickeyBig],
      play: [{ card: mickeyBase, isDrying: false }],
      inkwell: 2,
    });
    const baseId = game.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);
    expect(
      game.asPlayerOne().playCard(mickeyBig, {
        cost: { cost: "shift", shiftTarget: baseId, grantedShift: true },
      }),
    ).toBeSuccessfulCommand();
    expect(game.getCardsUnder(mickeyBig)).toContain(baseId);
    expect(inkSpent(game)).toBe(2);
  });

  it("a card with another name gains no Shift", () => {
    const game = threePlayers({
      coconut: mickeyCoconut,
      hand: [minnieBig],
      play: [{ card: minnieBase, isDrying: false }],
      inkwell: 8,
    });
    const baseId = game.findCardInstanceId(minnieBase, "play", PLAYER_ONE);
    expect(
      game.asPlayerOne().playCard(minnieBig, {
        cost: { cost: "shift", shiftTarget: baseId, grantedShift: true },
      }),
    ).not.toBeSuccessfulCommand();
  });

  it("an opponent's Mickey Mouse gives your Mickey Mouse no Shift", () => {
    const game = threePlayers(
      { hand: [mickeyBig], play: [{ card: mickeyBase, isDrying: false }], inkwell: 2 },
      { coconut: mickeyCoconut },
    );
    const baseId = game.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);
    expect(
      game.asPlayerOne().playCard(mickeyBig, {
        cost: { cost: "shift", shiftTarget: baseId, grantedShift: true },
      }),
    ).not.toBeSuccessfulCommand();
  });
});
