// CR 1.3.3: "if an opponent has 0 lore" holds when any one opponent has 0 lore.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import { scroogeMcduckEbenezerScrooge } from "./124-scrooge-mcduck-ebenezer-scrooge";

function endPlayerOneTurn(playerThreeLore: number) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [scroogeMcduckEbenezerScrooge], deck: 5 },
    { lore: 2, deck: 5 },
    { additionalPlayers: { player_three: { lore: playerThreeLore, deck: 5 } } },
  );
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  return g;
}

describe("Scrooge McDuck - Ebenezer Scrooge - three players", () => {
  it("FORECLOSURE gains 1 lore when only the second opponent has 0 lore", () => {
    const g = endPlayerOneTurn(0);

    expect(g.getLore(PLAYER_ONE)).toBe(1);
  });

  it("FORECLOSURE gains nothing when no opponent has 0 lore", () => {
    const g = endPlayerOneTurn(1);

    expect(g.getLore(PLAYER_ONE)).toBe(0);
  });
});
