// "the challenging player may choose and discard a card": with three players the
// challenging player is player three, not the first opponent in seat order.
import { describe, expect, it } from "bun:test";
import { createMockCharacter, LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { flynnRiderBreakingAndEntering } from "./102-flynn-rider-breaking-and-entering";

const third = "player_three";

const challenger = createMockCharacter({
  id: "flynn-three-challenger",
  name: "Challenger",
  cost: 2,
  strength: 2,
  willpower: 6,
  lore: 1,
});

const discardCard = createMockCharacter({
  id: "flynn-three-discard",
  name: "Discard Card",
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

function challengeFlynnAsPlayerThree() {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: flynnRiderBreakingAndEntering, exerted: true }], deck: 5 },
    { hand: 1, deck: 5 },
    {
      additionalPlayers: {
        [third]: { play: [{ card: challenger, isDrying: false }], hand: [discardCard], deck: 5 },
      },
    },
  );
  passToPlayerThree(g);
  expect(
    g.asLorcanaPlayer(third).challenge(challenger, flynnRiderBreakingAndEntering),
  ).toBeSuccessfulCommand();
  expect(g.asPlayerOne().getBagCount()).toBe(1);
  expect(
    g.asPlayerOne().resolvePendingByCard(flynnRiderBreakingAndEntering),
  ).toBeSuccessfulCommand();
  return g;
}

describe("Flynn Rider - Breaking and Entering - three players", () => {
  it("THIS IS A VERY BIG DAY: the challenging player discards", () => {
    const g = challengeFlynnAsPlayerThree();
    expect(g.asLorcanaPlayer(third).respondWithChoice(0)).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).respondWith(discardCard)).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(third).getCardZone(discardCard)).toBe("discard");
    expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(2);
    expect(g.getLore("player_one")).toBe(0);
  });

  it("THIS IS A VERY BIG DAY: the challenging player refuses and Flynn's controller gains 2 lore", () => {
    const g = challengeFlynnAsPlayerThree();
    expect(g.asLorcanaPlayer(third).respondWithChoice(1)).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(third).getCardZone(discardCard)).toBe("hand");
    expect(g.getLore("player_one")).toBe(2);
  });

  it("THIS IS A VERY BIG DAY: a challenging player who left can't discard, so Flynn's controller gains 2 lore", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: challenger, isDrying: false }], hand: [discardCard], deck: 5 },
      { play: [{ card: flynnRiderBreakingAndEntering, exerted: true }], deck: 5 },
      { additionalPlayers: { [third]: { deck: 5 } } },
    );
    expect(
      g.asPlayerOne().challenge(challenger, flynnRiderBreakingAndEntering),
    ).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getBagCount()).toBe(1);
    expect(g.asPlayerOne().concede("player_one")).toBeSuccessfulCommand();
    expect(
      g.asPlayerTwo().resolvePendingByCard(flynnRiderBreakingAndEntering),
    ).toBeSuccessfulCommand();

    expect(g.getLore("player_two")).toBe(2);
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  });

  it("THIS IS A VERY BIG DAY: leaving at the prompt gives the same 2 lore", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: challenger, isDrying: false }], hand: [discardCard], deck: 5 },
      { play: [{ card: flynnRiderBreakingAndEntering, exerted: true }], deck: 5 },
      { additionalPlayers: { [third]: { deck: 5 } } },
    );
    expect(
      g.asPlayerOne().challenge(challenger, flynnRiderBreakingAndEntering),
    ).toBeSuccessfulCommand();
    expect(
      g.asPlayerTwo().resolvePendingByCard(flynnRiderBreakingAndEntering),
    ).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getPendingEffects().length).toBeGreaterThan(0);
    expect(g.asPlayerOne().concede("player_one")).toBeSuccessfulCommand();

    expect(g.getLore("player_two")).toBe(2);
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  });

  it("THIS IS A VERY BIG DAY: leaving after picking the discard but before choosing the card gives the same 2 lore", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: challenger, isDrying: false }], hand: [discardCard], deck: 5 },
      { play: [{ card: flynnRiderBreakingAndEntering, exerted: true }], deck: 5 },
      { additionalPlayers: { [third]: { deck: 5 } } },
    );
    expect(
      g.asPlayerOne().challenge(challenger, flynnRiderBreakingAndEntering),
    ).toBeSuccessfulCommand();
    expect(
      g.asPlayerTwo().resolvePendingByCard(flynnRiderBreakingAndEntering),
    ).toBeSuccessfulCommand();
    expect(g.asPlayerOne().respondWithChoice(0)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getPendingEffects()).toHaveLength(1);
    expect(g.getLore("player_two")).toBe(0);
    expect(g.asPlayerOne().concede("player_one")).toBeSuccessfulCommand();

    expect(g.getLore("player_two")).toBe(2);
    expect(g.asPlayerTwo().getPendingEffects()).toHaveLength(0);
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  });
});
