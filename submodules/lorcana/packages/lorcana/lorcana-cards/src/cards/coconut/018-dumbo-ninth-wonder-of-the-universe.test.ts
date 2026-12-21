// Coconut Dumbo - Ninth Wonder of the Universe (Beta): "You may use the {E} abilities
// of your characters the turn they're played.". A Coconut is outside the game (ruling Q1, plan 152): the
// fixture puts it in its player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { dumboNinthWonderOfTheUniverseCoconut } from "./018-dumbo-ninth-wonder-of-the-universe";

const dumbo = coconutEngineCard(dumboNinthWonderOfTheUniverseCoconut);
const P3 = "player_three";

const exerter = createMockCharacter({
  id: "coco-dumbo-exerter",
  name: "Exerter",
  cost: 1,
  abilities: [
    {
      type: "activated",
      cost: { exert: true },
      effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
    },
  ],
});

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture({ deck: 10, ...p1 }, p2, {
    additionalPlayers: { [P3]: { deck: 10 } },
  });
}

describe("Coconut: Dumbo - Ninth Wonder of the Universe", () => {
  it("a character of yours uses its {E} ability the turn it is played", () => {
    const game = threePlayers({ coconut: dumbo, hand: [exerter], inkwell: 1 });
    expect(game.asPlayerOne().playCard(exerter)).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().activateAbility(exerter, { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(game.getLore(PLAYER_ONE)).toBe(1);
    expect(game.isExerted(exerter)).toBe(true);
  });

  it("the drying character still cannot quest", () => {
    const game = threePlayers({ coconut: dumbo, hand: [exerter], inkwell: 1 });
    expect(game.asPlayerOne().playCard(exerter)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().quest(exerter)).not.toBeSuccessfulCommand();
  });

  it("an opponent's Dumbo does not let your drying character use it", () => {
    const game = threePlayers({ hand: [exerter], inkwell: 1 }, { coconut: dumbo, deck: 10 });
    expect(game.asPlayerOne().playCard(exerter)).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().activateAbility(exerter, { abilityIndex: 0 }),
    ).not.toBeSuccessfulCommand();
  });
});
