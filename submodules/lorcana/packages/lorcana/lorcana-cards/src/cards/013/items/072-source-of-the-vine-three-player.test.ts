// "you gain 1 lore unless their player pays 1 {I}": their player is the questing
// character's player. Three players: player three quests.
import { describe, expect, it } from "bun:test";
import { createMockCharacter, LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { sourceOfTheVine } from "./072-source-of-the-vine";

const third = "player_three";

const quester = createMockCharacter({
  id: "source-of-the-vine-three-quester",
  name: "Quester",
  cost: 2,
  strength: 2,
  willpower: 6,
  lore: 1,
});

// Player one passes, player two passes: player three's turn.
function passToPlayerThree(g: LorcanaMultiplayerTestEngine) {
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
}

describe("Source of the Vine - three players", () => {
  it("SIPHON: the questing player pays 1 ink to prevent the lore gain", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [sourceOfTheVine], deck: 5 },
      { inkwell: 1, deck: 5 },
      {
        additionalPlayers: {
          [third]: { play: [{ card: quester, isDrying: false }], inkwell: 1, deck: 5 },
        },
      },
    );
    passToPlayerThree(g);
    expect(g.asLorcanaPlayer(third).quest(quester)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getBagCount()).toBe(1);
    expect(g.asPlayerOne().resolvePendingByCard(sourceOfTheVine)).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).respondWithChoice(0)).toBeSuccessfulCommand();

    expect(g.getLore("player_one")).toBe(0);
    expect(g.asServer().getAvailableInk(third)).toBe(0);
    expect(g.asServer().getAvailableInk("player_two")).toBe(1);
  });

  it("SIPHON: a questing player who left can't pay, so each waiting trigger gains its lore", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: quester, isDrying: false }], inkwell: 1, deck: 5 },
      // Their ready ink must not count as the leaving player's payment.
      { play: [sourceOfTheVine], inkwell: 2, deck: 5 },
      { additionalPlayers: { [third]: { play: [sourceOfTheVine], inkwell: 2, deck: 5 } } },
    );
    expect(g.asPlayerOne().quest(quester)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getBagCount()).toBe(2);
    expect(g.asPlayerOne().concede("player_one")).toBeSuccessfulCommand();

    expect(g.asPlayerTwo().resolvePendingByCard(sourceOfTheVine)).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).resolveNextBag()).toBeSuccessfulCommand();

    expect(g.getLore("player_two")).toBe(1);
    expect(g.getLore(third)).toBe(1);
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  });
});
