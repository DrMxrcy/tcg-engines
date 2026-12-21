// .agents/skills/lorcana-rules/references/disney-lorcana-comprehensive-rules/Disney-Lorcana-Comprehensive-Rules.md
// CR 2.3.3.4 (a player may concede at any time, including during Setup; that
// player loses), 9.2.3 (a player who loses leaves the game), 1.8.1.3 (the last
// player remaining wins), 2.2.2 (players alter their hands in turn order).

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

function createSetupGame(seats: 2 | 3): LorcanaMultiplayerTestEngine {
  const additionalPlayers: Record<string, { hand: number; deck: number }> = {};
  if (seats >= 3) additionalPlayers[PLAYER_THREE] = { hand: 0, deck: 60 };
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: 0, deck: 60 },
    { hand: 0, deck: 60 },
    { skipPreGame: false, additionalPlayers },
  );
}

function concede(game: LorcanaMultiplayerTestEngine, playerId: PlayerId) {
  return game.asLorcanaPlayer(playerId).concede(playerId);
}

describe("CR 2.3.3.4: a player may concede during the Setup stage", () => {
  it("the player choosing who goes first concedes: the other player wins (2 seats)", () => {
    const game = createSetupGame(2);
    try {
      expect(game.getCurrentPhase()).toBe("chooseFirstPlayer");
      expect(concede(game, PLAYER_ONE)).toBeSuccessfulCommand();
      expect(game.asServer().hasGameEnded()).toBe(true);
      expect(game.asServer().getWinner()).toBe(PLAYER_TWO);
    } finally {
      game.dispose();
    }
  });

  it("the player waiting on the starting-player choice concedes: the other player wins (2 seats)", () => {
    const game = createSetupGame(2);
    try {
      expect(concede(game, PLAYER_TWO)).toBeSuccessfulCommand();
      expect(game.asServer().hasGameEnded()).toBe(true);
      expect(game.asServer().getWinner()).toBe(PLAYER_ONE);
    } finally {
      game.dispose();
    }
  });

  it("a player concedes while altering hands: the other player wins (2 seats)", () => {
    const game = createSetupGame(2);
    try {
      expect(game.asLorcanaPlayerOne().chooseFirstPlayer(PLAYER_ONE).success).toBe(true);
      expect(game.getCurrentPhase()).toBe("mulligan");
      expect(game.asServer()).toHavePendingMulligan([PLAYER_ONE, PLAYER_TWO]);

      expect(concede(game, PLAYER_TWO)).toBeSuccessfulCommand();
      expect(game.asServer().hasGameEnded()).toBe(true);
      expect(game.asServer().getWinner()).toBe(PLAYER_ONE);
    } finally {
      game.dispose();
    }
  });

  it("concede is offered during Setup", () => {
    const game = createSetupGame(2);
    try {
      expect(game.asLorcanaPlayerOne().enumerateMoves()).toContain("concede");
      expect(game.asLorcanaPlayerOne().chooseFirstPlayer(PLAYER_TWO).success).toBe(true);
      expect(game.asLorcanaPlayer(PLAYER_TWO).enumerateMoves()).toContain("concede");
    } finally {
      game.dispose();
    }
  });

  it("the chooser concedes: the choice passes on and setup goes on (3 seats)", () => {
    const game = createSetupGame(3);
    try {
      expect(concede(game, PLAYER_ONE)).toBeSuccessfulCommand();
      expect(game.asServer().hasGameEnded()).toBe(false);
      expect(game.getBoard("authoritative").removedPlayers).toEqual([PLAYER_ONE]);
      expect(game.getBoard("authoritative").choosingFirstPlayer).toBe(PLAYER_TWO);

      expect(game.asLorcanaPlayer(PLAYER_TWO).chooseFirstPlayer(PLAYER_TWO).success).toBe(true);
      expect(game.asServer()).toHavePendingMulligan([PLAYER_TWO, PLAYER_THREE]);
      expect(game.asLorcanaPlayer(PLAYER_TWO).mulligan([]).success).toBe(true);
      expect(game.asLorcanaPlayer(PLAYER_THREE).mulligan([]).success).toBe(true);
      expect(game.getTurnNumber()).toBe(1);
      expect(game.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    } finally {
      game.dispose();
    }
  });

  it("a player still to alter their hand concedes and is skipped (3 seats)", () => {
    const game = createSetupGame(3);
    try {
      expect(game.asLorcanaPlayerOne().chooseFirstPlayer(PLAYER_ONE).success).toBe(true);
      expect(game.asServer()).toHavePendingMulligan([PLAYER_ONE, PLAYER_TWO, PLAYER_THREE]);

      expect(concede(game, PLAYER_TWO)).toBeSuccessfulCommand();
      expect(game.asServer().hasGameEnded()).toBe(false);
      expect(game.asServer()).toHavePendingMulligan([PLAYER_ONE, PLAYER_THREE]);
      expect(game.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toHaveLength(0);

      expect(game.asLorcanaPlayerOne().mulligan([]).success).toBe(true);
      expect(game.asLorcanaPlayer(PLAYER_THREE).mulligan([]).success).toBe(true);
      expect(game.getTurnNumber()).toBe(1);
      expect(game.getBoard("authoritative").turnPlayer).toBe(PLAYER_ONE);
    } finally {
      game.dispose();
    }
  });

  it("a player can't concede for another player during Setup", () => {
    const game = createSetupGame(2);
    try {
      expect(game.asLorcanaPlayerOne().concede(PLAYER_TWO).success).toBe(false);
      expect(game.asServer().hasGameEnded()).toBe(false);
    } finally {
      game.dispose();
    }
  });
});
