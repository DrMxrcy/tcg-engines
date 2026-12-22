// "unless their player pays 3 {I}": their player is the challenging character's
// player. Three players: player three challenges, player two is the first opponent.
import { describe, expect, it } from "bun:test";
import { createMockCharacter, LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { tianaRestaurantOwner } from "./016-tiana-restaurant-owner";

const third = "player_three";

const ally = createMockCharacter({
  id: "tiana-three-ally",
  name: "Ally",
  cost: 2,
  strength: 2,
  willpower: 6,
  lore: 1,
});

const attacker = createMockCharacter({
  id: "tiana-three-attacker",
  name: "Attacker",
  cost: 2,
  strength: 4,
  willpower: 6,
  lore: 1,
});

// Player one passes, player two passes: player three's turn.
function passToPlayerThree(g: LorcanaMultiplayerTestEngine) {
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
}

describe("Tiana - Restaurant Owner - three players", () => {
  it("SPECIAL RESERVATION: the challenging player pays 3 ink to prevent -3 strength", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [
          { card: tianaRestaurantOwner, exerted: true },
          { card: ally, exerted: true },
        ],
        deck: 5,
      },
      { inkwell: 3, deck: 5 },
      {
        additionalPlayers: {
          [third]: { play: [{ card: attacker, isDrying: false }], inkwell: 3, deck: 5 },
        },
      },
    );
    passToPlayerThree(g);
    expect(g.asLorcanaPlayer(third).challenge(attacker, ally)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getBagCount()).toBe(1);
    expect(g.asPlayerOne().resolvePendingByCard(tianaRestaurantOwner)).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).respondWithChoice(0)).toBeSuccessfulCommand();

    expect(g.asServer().getAvailableInk(third)).toBe(0);
    expect(g.asServer().getAvailableInk("player_two")).toBe(3);
    expect(g.asLorcanaPlayer(third).getCard(attacker).strength).toBe(4);
  });

  for (const promptOpen of [true, false]) {
    it(`SPECIAL RESERVATION: the challenging player leaves with the ${promptOpen ? "prompt open" : "trigger waiting"} and the game goes on`, () => {
      const g = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            { card: tianaRestaurantOwner, exerted: true },
            { card: ally, exerted: true },
          ],
          deck: 5,
        },
        { inkwell: 3, deck: 5 },
        {
          additionalPlayers: {
            [third]: { play: [{ card: attacker, isDrying: false }], inkwell: 3, deck: 5 },
          },
        },
      );
      passToPlayerThree(g);
      expect(g.asLorcanaPlayer(third).challenge(attacker, ally)).toBeSuccessfulCommand();
      if (promptOpen) {
        expect(g.asPlayerOne().resolvePendingByCard(tianaRestaurantOwner)).toBeSuccessfulCommand();
      }
      expect(g.asLorcanaPlayer(third).concede(third as never)).toBeSuccessfulCommand();
      if (!promptOpen) {
        expect(g.asPlayerOne().resolvePendingByCard(tianaRestaurantOwner)).toBeSuccessfulCommand();
      }

      expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
      expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    });
  }
});
