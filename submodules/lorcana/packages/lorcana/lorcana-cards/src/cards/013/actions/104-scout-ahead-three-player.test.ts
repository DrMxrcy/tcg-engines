// CR 1.3.3: "if an opponent has more lore than you" holds when any one opponent
// does. CR 9.2.3: a player who left the game is no longer an opponent.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO } from "@tcg/lorcana-engine/testing";
import { scoutAhead } from "./104-scout-ahead";

function setup(playerTwoLore: number, playerThreeLore: number) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [scoutAhead], inkwell: scoutAhead.cost, lore: 1, deck: 2 },
    { lore: playerTwoLore, deck: 2 },
    { additionalPlayers: { player_three: { lore: playerThreeLore, deck: 2 } } },
  );
}

describe("Scout Ahead - three players", () => {
  it("gains 2 lore when only the second opponent has more lore", () => {
    const g = setup(0, 3);

    expect(g.asPlayerOne().playCard(scoutAhead)).toBeSuccessfulCommand();

    expect(g.getLore(PLAYER_ONE)).toBe(3);
  });

  it("gains nothing when no opponent has more lore", () => {
    const g = setup(1, 0);

    expect(g.asPlayerOne().playCard(scoutAhead)).toBeSuccessfulCommand();

    expect(g.getLore(PLAYER_ONE)).toBe(1);
  });

  it("ignores the lore of an opponent who left the game", () => {
    const g = setup(5, 0);
    expect(g.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
    expect(g.getBoard("authoritative").removedPlayers).toEqual([PLAYER_TWO]);

    expect(g.asPlayerOne().playCard(scoutAhead)).toBeSuccessfulCommand();

    expect(g.getLore(PLAYER_ONE)).toBe(1);
  });
});
