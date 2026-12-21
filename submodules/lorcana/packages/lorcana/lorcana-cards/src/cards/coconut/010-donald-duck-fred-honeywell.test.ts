// Coconut Donald Duck - Fred Honeywell (Beta 1.1): "You pay 1 {I} less
// to use Boost abilities and to play characters or locations with Boost.". A Coconut is outside the game (ruling Q1, plan 152): the
// fixture puts it in its player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { donaldDuckFredHoneywellCoconut } from "./010-donald-duck-fred-honeywell";

const donald = coconutEngineCard(donaldDuckFredHoneywellCoconut);
const P3 = "player_three";

const boostTwo = createMockCharacter({
  id: "coco-donald-boost-two",
  name: "Boost Two",
  cost: 3,
  abilities: [{ type: "keyword", keyword: "Boost", value: 2 }],
});
const plainThree = createMockCharacter({ id: "coco-donald-plain", name: "Plain Three", cost: 3 });
const boostLocation = createMockLocation({
  id: "coco-donald-boost-location",
  name: "Boost Location",
  cost: 3,
  abilities: [{ type: "keyword", keyword: "Boost", value: 2 }],
});

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }, p3: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...p1 },
    { deck: 10, ...p2 },
    { additionalPlayers: { [P3]: { deck: 10, ...p3 } } },
  );
}

describe("Coconut: Donald Duck - Fred Honeywell", () => {
  it("Boost 2 costs 1 {I}", () => {
    const game = threePlayers({ coconut: donald, play: [boostTwo], inkwell: 1 });
    expect(
      game.asPlayerOne().activateAbility(boostTwo, { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(game.getCardsUnder(boostTwo)).toHaveLength(1);
  });

  it("a character or a location with Boost costs 1 {I} less to play", () => {
    for (const card of [boostTwo, boostLocation]) {
      const game = threePlayers({ coconut: donald, hand: [card], inkwell: 2 });
      expect(game.asPlayerOne().playCard(card)).toBeSuccessfulCommand();
    }
  });

  it("a character without Boost pays full cost", () => {
    const game = threePlayers({ coconut: donald, hand: [plainThree], inkwell: 2 });
    expect(game.asPlayerOne().playCard(plainThree)).not.toBeSuccessfulCommand();
  });

  it("an opponent's Donald Duck gives you no discount", () => {
    const boost = threePlayers({ play: [boostTwo], inkwell: 1 }, { coconut: donald });
    expect(
      boost.asPlayerOne().activateAbility(boostTwo, { abilityIndex: 0 }),
    ).not.toBeSuccessfulCommand();
    const play = threePlayers({ hand: [boostTwo], inkwell: 2 }, { coconut: donald });
    expect(play.asPlayerOne().playCard(boostTwo)).not.toBeSuccessfulCommand();
  });
});
