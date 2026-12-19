import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { underTheSea } from "../cards/009/actions/097-under-the-sea";

// CHORE-126 repro probes (scratch, not committed). Each test states the CR 2.3.0
// expectation; a failure is the engine disagreeing with the rule.
const third = "player_three";
const filler = createMockCharacter({ id: "c126-filler", name: "Filler", cost: 1 });

describe("C126-A CR 9.2.3 / 2.3.3.3: deck-out in a 3-player game", () => {
  it("the decked player leaves; the game continues between the other two", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 0 },
      { deck: 6 },
      { additionalPlayers: { [third]: { deck: 6 } } },
    );
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    const board = g.getBoard("authoritative") as unknown as Record<string, unknown>;
    console.log("C126-A observed: hasGameEnded=", g.asPlayerOne().hasGameEnded(),
      "turnPlayer=", board.turnPlayer, "winner=", JSON.stringify(board.winner ?? board.gameOver ?? board.result ?? null));
    expect(g.asPlayerOne().hasGameEnded()).toBe(false);
  });
});

describe("C126-B CR 7.2.3 example: Under the Sea 'in any order'", () => {
  it("the owner of 2+ affected characters is asked to order them", () => {
    const a = createMockCharacter({ id: "c126-uts-a", name: "Small A", cost: 2, strength: 1, willpower: 3 });
    const b = createMockCharacter({ id: "c126-uts-b", name: "Small B", cost: 2, strength: 2, willpower: 3 });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [underTheSea], inkwell: 8, deck: 6 },
      { play: [a, b], deck: 6 },
    );
    expect(g.asPlayerOne().playCard(underTheSea)).toBeSuccessfulCommand();
    const p1 = g.asPlayerOne().getPendingEffects();
    const p2 = g.asPlayerTwo().getPendingEffects();
    console.log("C126-B observed: zoneA=", g.asPlayerTwo().getCardZone(a), "zoneB=", g.asPlayerTwo().getCardZone(b),
      "pendingP1=", p1.length, "pendingP2=", p2.length);
    expect(p1.length + p2.length).toBeGreaterThan(0);
  });
});
