// Coconut Sisu - Emboldened Warrior (Beta): "All characters with more
// {S} than each opposing character can quest the turn they're played.". A Coconut is outside the game (ruling Q1, plan 152): the
// fixture puts it in its player's `command` zone, where its abilities are on.
// "Opposing" is measured from the Coconut's owner, and "all characters" includes
// opposing characters (ruling Q6, plan 152).

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { sisuEmboldenedWarriorCoconut } from "./016-sisu-emboldened-warrior";

const sisu = coconutEngineCard(sisuEmboldenedWarriorCoconut);
const P3 = "player_three";

function character(id: string, strength: number, lore = 1) {
  return createMockCharacter({ id, name: `Character ${id}`, cost: 1, strength, lore });
}
const five = character("coco-sisu-5", 5, 2);
const three = character("coco-sisu-3", 3);
const four = character("coco-sisu-4", 4);
const six = character("coco-sisu-6", 6);

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }, p3: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...p1 },
    { deck: 10, ...p2 },
    { additionalPlayers: { [P3]: { deck: 10, ...p3 } } },
  );
}

describe("Coconut: Sisu - Emboldened Warrior", () => {
  it("your character with more {S} than every opposing character quests the turn it is played", () => {
    const game = threePlayers(
      { coconut: sisu, hand: [five], inkwell: 1 },
      { play: [four] },
      { play: [three] },
    );
    expect(game.asPlayerOne().playCard(five)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().quest(five)).toBeSuccessfulCommand();
    expect(game.getLore(PLAYER_ONE)).toBe(2);
  });

  it("a stronger opposing character at the third player stops it", () => {
    const game = threePlayers(
      { coconut: sisu, hand: [five], inkwell: 1 },
      { play: [four] },
      { play: [six] },
    );
    expect(game.asPlayerOne().playCard(five)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().quest(five)).not.toBeSuccessfulCommand();
  });

  it("an opponent's character stronger than the characters opposing Sisu's owner quests too", () => {
    // Sisu is player_three's: player_one's and player_two's characters oppose it.
    const game = threePlayers(
      { play: [four] },
      { hand: [five], inkwell: 1 },
      { coconut: sisu, play: [six] },
    );
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.getActivePlayer()).toBe(PLAYER_TWO);
    expect(game.asPlayerTwo().playCard(five)).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().quest(five)).toBeSuccessfulCommand();
  });

  it("without Sisu the drying character cannot quest", () => {
    const game = threePlayers({ hand: [five], inkwell: 1 }, { play: [four] });
    expect(game.asPlayerOne().playCard(five)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().quest(five)).not.toBeSuccessfulCommand();
  });
});
