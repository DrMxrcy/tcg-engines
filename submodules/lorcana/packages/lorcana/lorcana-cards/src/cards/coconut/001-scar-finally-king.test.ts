// Coconut Scar - Finally King (Beta): "During your turn, you pay 1 {I} less for the
// first Ally character you play.". A Coconut is outside the game (ruling Q1, plan 152): the
// fixture puts it in its player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { scarFinallyKingCoconut } from "./001-scar-finally-king";

const scar = coconutEngineCard(scarFinallyKingCoconut);
const P3 = "player_three";

const allyA = createMockCharacter({
  id: "coco-scar-ally-a",
  name: "Ally A",
  cost: 2,
  classifications: ["Storyborn", "Ally"],
});
const allyB = createMockCharacter({
  id: "coco-scar-ally-b",
  name: "Ally B",
  cost: 2,
  classifications: ["Storyborn", "Ally"],
});
const hero = createMockCharacter({
  id: "coco-scar-hero",
  name: "Hero",
  cost: 2,
  classifications: ["Storyborn", "Hero"],
});

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture({ deck: 10, ...p1 }, p2, {
    additionalPlayers: { [P3]: { deck: 10 } },
  });
}

function inkSpent(game: LorcanaMultiplayerTestEngine): number {
  return game
    .getCardInstanceIdsInZone("inkwell", PLAYER_ONE)
    .filter((cardId) => game.isExertedByInstance(cardId)).length;
}

describe("Coconut: Scar - Finally King", () => {
  it("the first Ally character you play costs 1 {I} less, the second one does not", () => {
    const game = threePlayers({ coconut: scar, hand: [allyA, allyB], inkwell: 3 });
    expect(game.asPlayerOne().playCard(allyA)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(1);
    expect(game.asPlayerOne().playCard(allyB)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(3);
  });

  it("a non-Ally character pays full cost and leaves the discount for the first Ally", () => {
    const game = threePlayers({ coconut: scar, hand: [hero, allyA], inkwell: 3 });
    expect(game.asPlayerOne().playCard(hero)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(2);
    expect(game.asPlayerOne().playCard(allyA)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(3);
  });

  it("an opponent's Scar gives you no discount", () => {
    const game = threePlayers({ hand: [allyA], inkwell: 1 }, { coconut: scar, deck: 10 });
    expect(game.asPlayerOne().playCard(allyA)).not.toBeSuccessfulCommand();
  });
});
