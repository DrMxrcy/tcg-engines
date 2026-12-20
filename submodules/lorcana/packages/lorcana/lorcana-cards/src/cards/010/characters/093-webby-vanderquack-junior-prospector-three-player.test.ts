// CR 1.3.3: "if an opponent has more cards in their inkwell than you" holds when any
// one opponent does.
// Three players: player two is the first opponent in seat order, so each test
// makes player three the opponent that decides the condition.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { webbyVanderquackJuniorProspector } from "./093-webby-vanderquack-junior-prospector";

function setup(playerThreeInkwell: number) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: webbyVanderquackJuniorProspector, isDrying: false }], inkwell: 2, deck: 5 },
    { inkwell: 2, deck: 2 },
    { additionalPlayers: { player_three: { inkwell: playerThreeInkwell, deck: 2 } } },
  );
}

function triggerAndAccept(g: LorcanaMultiplayerTestEngine) {
  expect(g.asPlayerOne().quest(webbyVanderquackJuniorProspector)).toBeSuccessfulCommand();
  if (g.asPlayerOne().getBagCount() > 0) {
    g.asPlayerOne().resolvePendingByCard(webbyVanderquackJuniorProspector, {
      resolveOptional: true,
    });
  }
}

describe("Webby Vanderquack - Junior Prospector - three players", () => {
  it("puts a card into the inkwell when only the second opponent has more ink", () => {
    const g = setup(2 + 2);
    triggerAndAccept(g);

    expect(g.asPlayerOne().getZonesCardCount().inkwell).toBe(2 + 1);
  });

  it("does nothing when no opponent has more ink", () => {
    const g = setup(2);
    triggerAndAccept(g);

    expect(g.asPlayerOne().getZonesCardCount().inkwell).toBe(2);
  });
});
