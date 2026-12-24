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
    expect(hiddenCard).toEqual({
      id: hiddenId,
      ownerId: CANONICAL_PLAYER_TWO,
      zone: "inkwell",
      zoneIndex: 0,
      hidden: true,
      exerted: false,
    });
  });

  it("keeps the judge's card data after a player's board was projected at the same state", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 2 },
      { inkwell: [secretInk], deck: 2 },
    );
    const server = testEngine.asServer();
    server
      .getRuntime()
      .getProjectedBoardView(
        { role: "player", playerID: CANONICAL_PLAYER_ONE },
        { serverTimestamp: 0 },
      );

    const cardId = testEngine.findCardInstanceId(secretInk, "inkwell", CANONICAL_PLAYER_TWO);
    expect(server.getBoard().cards[cardId]).toMatchObject({
      fullName: expect.stringContaining("Secret Ink Card"),
      strength: 7,
    });
  });
});
