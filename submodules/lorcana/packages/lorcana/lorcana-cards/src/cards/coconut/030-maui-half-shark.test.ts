// Coconut Maui - Half-Shark (Beta 2): "During your turn, you pay 1 {I} less
// for the first action with cost 4 or more you play.". A Coconut is outside the game (ruling Q1, plan 152): the
// fixture puts it in its player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { mauiHalfSharkCoconut } from "./030-maui-half-shark";

const maui = coconutEngineCard(mauiHalfSharkCoconut);
const P3 = "player_three";

function action(id: string, cost: number) {
  return createMockAction({
    id,
    name: `Action ${id}`,
    cost,
    abilities: [{ type: "action", effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" } }],
  });
}
const bigA = action("coco-maui-big-a", 4);
const bigB = action("coco-maui-big-b", 5);
const small = action("coco-maui-small", 3);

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

describe("Coconut: Maui - Half-Shark", () => {
  it("the first action with cost 4 or more costs 1 {I} less, the second one does not", () => {
    const game = threePlayers({ coconut: maui, hand: [bigA, bigB], inkwell: 8 });
    expect(game.asPlayerOne().playCard(bigA)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(3);
    expect(game.asPlayerOne().playCard(bigB)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(8);
  });

  it("an action with cost 3 pays full cost and leaves the discount", () => {
    const game = threePlayers({ coconut: maui, hand: [small, bigA], inkwell: 6 });
    expect(game.asPlayerOne().playCard(small)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(3);
    expect(game.asPlayerOne().playCard(bigA)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(6);
  });

  it("an opponent's Maui gives you no discount", () => {
    const game = threePlayers({ hand: [bigA], inkwell: 3 }, { coconut: maui });
    expect(game.asPlayerOne().playCard(bigA)).not.toBeSuccessfulCommand();
  });
});
