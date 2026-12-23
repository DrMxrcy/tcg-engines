// Place in: submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-game/
// Run (from submodules/lorcana): bun test --cwd packages/lorcana/lorcana-engine src/runtime-game/hidden-inkwell-derived-cache-leak.test.ts
// Modelled on project-board.test.ts (same imports from "../testing").
//
// Bug: buildHiddenCard (project-board.ts:273-299) reads the shared runtime card cache under the
// default actor key ("__system__", it passes no actorPlayerId) and spreads the result into the
// hidden card. A judge projection at the same stateID (ServerEngine.getBoard) has already stored
// the FULL derived card (fullName, cardType, strength, classifications...) under that same key
// (runtime-card-derived.ts:52-68), so the "hidden" face-down inkwell card names itself.
// Failing output that proves it: fullName "Secret Ink Card - ..."/strength 7 on a hidden card.
import { describe, expect, it } from "bun:test";
import {
  CANONICAL_PLAYER_ONE,
  CANONICAL_PLAYER_TWO,
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
} from "../testing";

const secretInk = createMockCharacter({
  id: "hidden-inkwell-secret-card",
  name: "Secret Ink Card",
  cost: 6,
  strength: 7,
  willpower: 8,
  lore: 3,
});

describe("projected board: face-down inkwell cards after a judge projection", () => {
  it("does not copy the judge's derived card into the opponent's hidden inkwell card", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 2 },
      { inkwell: [secretInk], deck: 2 },
    );
    const server = testEngine.asServer();

    // Judge projection first: fills the shared cache under the default actor key.
    server.getBoard();

    const board = server
      .getRuntime()
      .getProjectedBoardView(
        { role: "player", playerID: CANONICAL_PLAYER_ONE },
        { serverTimestamp: 0 },
      ) as unknown as {
      players: Record<string, { inkwell: string[] }>;
      cards: Record<string, Record<string, unknown>>;
    };

    const hiddenId = board.players[CANONICAL_PLAYER_TWO]!.inkwell[0]!;
    const hiddenCard = board.cards[hiddenId]!;
    expect(hiddenCard.hidden).toBe(true);
    expect(hiddenCard.definitionId).toBeUndefined();
    // Identity-bearing fields must not be present on a hidden card.
    expect(String(hiddenCard.fullName ?? "")).not.toContain("Secret Ink Card");
    expect(hiddenCard.strength ?? 0).toBe(0);
    expect(hiddenCard.willpower ?? 0).toBe(0);
  });
});
