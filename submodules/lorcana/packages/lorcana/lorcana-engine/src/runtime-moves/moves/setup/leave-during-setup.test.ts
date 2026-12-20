// .agents/skills/lorcana-rules/references/disney-lorcana-comprehensive-rules/Disney-Lorcana-Comprehensive-Rules.md
// CR 9.2.3 (a player who loses leaves the game), 1.8.1.3 (the last player
// remaining wins), 2.1.3 (turn order from the starting player, to the left),
// 2.2.2 (players alter their hands from the starting player, in turn order),
// 2.2.3 (the In-Game stage opens with the starting player's turn).

import { describe, expect, it } from "bun:test";
import { createPlayerId, type PlayerId } from "#core";
import {
  CANONICAL_PLAYER_ONE,
  CANONICAL_PLAYER_TWO,
  LorcanaMultiplayerTestEngine,
} from "../../../testing";
import "../../../testing/register-matchers";

const PLAYER_ONE = createPlayerId(CANONICAL_PLAYER_ONE);
const PLAYER_TWO = createPlayerId(CANONICAL_PLAYER_TWO);
const PLAYER_THREE = createPlayerId("player_three");
const PLAYER_FOUR = createPlayerId("player_four");

function createSetupGame(seats: 2 | 3 | 4): LorcanaMultiplayerTestEngine {
  const additionalPlayers: Record<string, { hand: number; deck: number }> = {};
  if (seats >= 3) additionalPlayers[PLAYER_THREE] = { hand: 0, deck: 60 };
  if (seats >= 4) additionalPlayers[PLAYER_FOUR] = { hand: 0, deck: 60 };
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: 0, deck: 60 },
    { hand: 0, deck: 60 },
    { skipPreGame: false, additionalPlayers },
  );
}

function forfeit(game: LorcanaMultiplayerTestEngine, winner: PlayerId, loser: PlayerId) {
  return game.asServer().forfeitGame(winner, "loss-on-time", { loserId: loser });
}

function removedPlayers(game: LorcanaMultiplayerTestEngine): PlayerId[] {
  return game.getBoard("authoritative").removedPlayers ?? [];
}

describe("CR 9.2.3: a player who leaves during the Setup stage", () => {
  it("the chooser leaving passes the choice to the next player; setup goes on (3 seats)", () => {
    const game = createSetupGame(3);
    try {
      expect(forfeit(game, PLAYER_TWO, PLAYER_ONE)).toBeSuccessfulCommand();

      expect(game.asServer().hasGameEnded()).toBe(false);
      expect(removedPlayers(game)).toEqual([PLAYER_ONE]);
      expect(game.getCurrentPhase()).toBe("chooseFirstPlayer");
      expect(game.getTurnNumber()).toBe(0);
      expect(game.getAuthoritativeState().G.pendingTurnTransition).toBeUndefined();
      expect(game.getBoard("authoritative").choosingFirstPlayer).toBe(PLAYER_TWO);
      expect(game.asServer()).toHavePriorityPlayer(PLAYER_TWO);

      expect(game.asLorcanaPlayer(PLAYER_TWO).chooseFirstPlayer(PLAYER_THREE).success).toBe(true);
      expect(game.asServer()).toHavePendingMulligan([PLAYER_THREE, PLAYER_TWO]);
      expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(0);
      expect(game.getCardInstanceIdsInZone("hand", PLAYER_THREE)).toHaveLength(7);

      expect(game.asLorcanaPlayer(PLAYER_THREE).mulligan([]).success).toBe(true);
      expect(game.asLorcanaPlayer(PLAYER_TWO).mulligan([]).success).toBe(true);
      expect(game.getTurnNumber()).toBe(1);
      expect(game.getBoard("authoritative").turnPlayer).toBe(PLAYER_THREE);
    } finally {
      game.dispose();
    }
  });

  it("a removed non-chooser can't be chosen and gets no opening hand or mulligan (4 seats)", () => {
    const game = createSetupGame(4);
    try {
      expect(forfeit(game, PLAYER_ONE, PLAYER_THREE)).toBeSuccessfulCommand();

      expect(removedPlayers(game)).toEqual([PLAYER_THREE]);
      expect(game.asServer()).toHavePriorityPlayer(PLAYER_ONE);
      expect(game.getAuthoritativeState().G.pendingTurnTransition).toBeUndefined();
      expect(game.asLorcanaPlayerOne().chooseFirstPlayer(PLAYER_THREE).success).toBe(false);

      expect(game.asLorcanaPlayerOne().chooseFirstPlayer(PLAYER_TWO).success).toBe(true);
      expect(game.asServer()).toHavePendingMulligan([PLAYER_TWO, PLAYER_FOUR, PLAYER_ONE]);
      expect(game.getCardInstanceIdsInZone("hand", PLAYER_THREE)).toHaveLength(0);
      expect(game.asLorcanaPlayer(PLAYER_THREE).mulligan([]).success).toBe(false);

      expect(game.asLorcanaPlayer(PLAYER_TWO).mulligan([]).success).toBe(true);
      expect(game.asLorcanaPlayer(PLAYER_FOUR).mulligan([]).success).toBe(true);
      expect(game.asLorcanaPlayerOne().mulligan([]).success).toBe(true);
      expect(game.getTurnNumber()).toBe(1);
      expect(game.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    } finally {
      game.dispose();
    }
  });

  it("a player still to mulligan who leaves is skipped and the game starts (3 seats)", () => {
    const game = createSetupGame(3);
    try {
      expect(game.asLorcanaPlayerOne().chooseFirstPlayer(PLAYER_ONE).success).toBe(true);
      expect(game.asLorcanaPlayerOne().mulligan([]).success).toBe(true);
      expect(game.asServer()).toHavePendingMulligan([PLAYER_TWO, PLAYER_THREE]);

      expect(forfeit(game, PLAYER_ONE, PLAYER_THREE)).toBeSuccessfulCommand();
      expect(game.asServer().hasGameEnded()).toBe(false);
      expect(game.asServer()).toHavePendingMulligan([PLAYER_TWO]);
      expect(game.getCardInstanceIdsInZone("hand", PLAYER_THREE)).toHaveLength(0);

      expect(game.asLorcanaPlayer(PLAYER_TWO).mulligan([]).success).toBe(true);
      expect(game.getTurnNumber()).toBe(1);
      expect(game.getBoard("authoritative").turnPlayer).toBe(PLAYER_ONE);
    } finally {
      game.dispose();
    }
  });

  it("the last player still to mulligan leaving ends setup (4 seats)", () => {
    const game = createSetupGame(4);
    try {
      expect(game.asLorcanaPlayerOne().chooseFirstPlayer(PLAYER_TWO).success).toBe(true);
      expect(game.asLorcanaPlayer(PLAYER_TWO).mulligan([]).success).toBe(true);
      expect(game.asLorcanaPlayer(PLAYER_THREE).mulligan([]).success).toBe(true);
      expect(game.asLorcanaPlayer(PLAYER_FOUR).mulligan([]).success).toBe(true);
      expect(game.asServer()).toHavePendingMulligan([PLAYER_ONE]);

      expect(forfeit(game, PLAYER_TWO, PLAYER_ONE)).toBeSuccessfulCommand();
      expect(game.asServer().hasGameEnded()).toBe(false);
      expect(game.getTurnNumber()).toBe(1);
      expect(game.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    } finally {
      game.dispose();
    }
  });

  it("the starting player leaving passes the first turn to the next player in turn order (4 seats)", () => {
    const game = createSetupGame(4);
    try {
      expect(game.asLorcanaPlayerOne().chooseFirstPlayer(PLAYER_THREE).success).toBe(true);
      expect(game.asServer()).toHavePriorityPlayer(PLAYER_THREE);

      expect(forfeit(game, PLAYER_ONE, PLAYER_THREE)).toBeSuccessfulCommand();
      expect(game.asServer().hasGameEnded()).toBe(false);
      expect(game.asServer()).toHaveOpeningTurnPlayer(PLAYER_FOUR);
      expect(game.asServer()).toHavePendingMulligan([PLAYER_FOUR, PLAYER_ONE, PLAYER_TWO]);
      expect(game.asServer()).toHavePriorityPlayer(PLAYER_FOUR);

      expect(game.asLorcanaPlayer(PLAYER_FOUR).mulligan([]).success).toBe(true);
      expect(game.asLorcanaPlayerOne().mulligan([]).success).toBe(true);
      expect(game.asLorcanaPlayer(PLAYER_TWO).mulligan([]).success).toBe(true);
      expect(game.getTurnNumber()).toBe(1);
      expect(game.getBoard("authoritative").turnPlayer).toBe(PLAYER_FOUR);
      expect(game.asLorcanaPlayer(PLAYER_FOUR).passTurn()).toBeSuccessfulCommand();
      expect(game.getBoard("authoritative").turnPlayer).toBe(PLAYER_ONE);
      expect(game.asLorcanaPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(game.asLorcanaPlayer(PLAYER_TWO).passTurn()).toBeSuccessfulCommand();
      expect(game.getBoard("authoritative").turnPlayer).toBe(PLAYER_FOUR);
    } finally {
      game.dispose();
    }
  });

  it("the last player remaining during setup wins (3 seats)", () => {
    const game = createSetupGame(3);
    try {
      expect(game.asLorcanaPlayerOne().chooseFirstPlayer(PLAYER_TWO).success).toBe(true);
      expect(forfeit(game, PLAYER_THREE, PLAYER_TWO)).toBeSuccessfulCommand();
      expect(game.asServer().hasGameEnded()).toBe(false);
      expect(forfeit(game, PLAYER_THREE, PLAYER_ONE)).toBeSuccessfulCommand();
      expect(game.asServer().hasGameEnded()).toBe(true);
      expect(game.asServer().getWinner()).toBe(PLAYER_THREE);
    } finally {
      game.dispose();
    }
  });

  it("a two-player forfeit during setup still ends the game for the other player", () => {
    const game = createSetupGame(2);
    try {
      expect(forfeit(game, PLAYER_TWO, PLAYER_ONE)).toBeSuccessfulCommand();
      expect(game.asServer().hasGameEnded()).toBe(true);
      expect(game.asServer().getWinner()).toBe(PLAYER_TWO);
      expect(removedPlayers(game)).toEqual([]);
    } finally {
      game.dispose();
    }
  });
});
