// .agents/skills/lorcana-rules/references/disney-lorcana-comprehensive-rules/Disney-Lorcana-Comprehensive-Rules.md
// CR 9.2.3 (a player who loses leaves the game), 1.8.1.3 (last player remaining
// wins), 2.3.3.4 (conceding loses), 1.8.1.2 (ending a turn with an empty deck).

import { describe, expect, it } from "bun:test";
import type { PlayerId } from "#core";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from ".";

const third = "player_three" as PlayerId;
const fourth = "player_four" as PlayerId;
const filler = createMockCharacter({ id: "removal-filler", name: "Filler", cost: 1 });
const drawWatcher = createMockCharacter({
  id: "removal-draw-watcher",
  name: "Draw Watcher",
  cost: 0,
  abilities: [
    {
      type: "triggered",
      trigger: { event: "draw", on: "OPPONENT", timing: "whenever" },
      effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
    },
  ],
});
// Same ability as Pete - Games Referee (BLOW THE WHISTLE), the CR 9.2.3 example.
const whistle = createMockCharacter({
  id: "removal-whistle",
  name: "Whistle",
  cost: 3,
  abilities: [
    {
      type: "triggered",
      trigger: { event: "play", on: "SELF", timing: "when" },
      effect: {
        type: "restriction",
        restriction: "cant-play-actions",
        target: "OPPONENTS",
        duration: "until-start-of-next-turn",
      },
    },
  ],
});
const freeAction = createMockAction({
  id: "removal-free-action",
  name: "Free Action",
  cost: 0,
  abilities: [{ type: "action", effect: { type: "draw", amount: 1, target: "CONTROLLER" } }],
});

function removedPlayers(g: LorcanaMultiplayerTestEngine): PlayerId[] {
  return g.getBoard("authoritative").removedPlayers ?? [];
}

describe("CR 9.2.3: a player who leaves a multiplayer game", () => {
  it("deck-out in a 3-player game removes that player and play passes to the next seat (C126-A)", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 0, play: [filler], hand: [filler], inkwell: 2 },
      { deck: 6 },
      { additionalPlayers: { [third]: { deck: 6 } } },
    );
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    expect(g.asServer().hasGameEnded()).toBe(false);
    expect(removedPlayers(g)).toEqual([PLAYER_ONE]);
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    for (const zone of ["play", "hand", "inkwell", "discard", "deck"]) {
      expect(g.getCardInstanceIdsInZone(zone, PLAYER_ONE)).toHaveLength(0);
    }

    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(g.getBoard("authoritative").turnPlayer).toBe(third);
    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
  });

  it("conceding on your own turn removes you and the turn passes; the last player remaining wins", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 6, play: [filler] },
      { deck: 6 },
      { additionalPlayers: { [third]: { deck: 6 } } },
    );
    expect(g.asPlayerOne().concede(PLAYER_ONE)).toBeSuccessfulCommand();
    expect(g.asServer().hasGameEnded()).toBe(false);
    expect(removedPlayers(g)).toEqual([PLAYER_ONE]);
    expect(g.getCardInstanceIdsInZone("play", PLAYER_ONE)).toHaveLength(0);
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    expect(g.asPlayerOne().concede(PLAYER_ONE).success).toBe(false);

    // A player who is not the active player concedes: only two... then one remains.
    expect(g.asLorcanaPlayer(third).concede(third)).toBeSuccessfulCommand();
    expect(g.asServer().hasGameEnded()).toBe(true);
    expect(g.asServer().getWinner()).toBe(PLAYER_TWO);
  });

  it("a 4-player concede removes the player's bag entries and turn order skips their seat", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 6 },
      { deck: 6 },
      {
        additionalPlayers: {
          [third]: { deck: 6, play: [drawWatcher] },
          [fourth]: { deck: 6 },
        },
      },
    );
    // Player two draws for their turn; player three's watcher triggers into the bag.
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).getBagEffects()).toHaveLength(1);
    const loreBefore = g.getLore(third);

    expect(g.asLorcanaPlayer(third).concede(third)).toBeSuccessfulCommand();
    expect(g.asServer().hasGameEnded()).toBe(false);
    expect(removedPlayers(g)).toEqual([third]);
    expect(g.asPlayerTwo().getBagEffects()).toHaveLength(0);
    expect(g.getLore(third)).toBe(loreBefore);
    expect(g.getCardInstanceIdsInZone("play", third)).toHaveLength(0);
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    expect(g.getCurrentPhase()).toBe("main");

    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(g.getBoard("authoritative").turnPlayer).toBe(fourth);
    expect(g.asLorcanaPlayer(fourth).passTurn()).toBeSuccessfulCommand();
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_ONE);
  });

  it("a forfeit (clock) removes the named loser; the last player remaining wins", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 6 },
      { deck: 6 },
      { additionalPlayers: { [third]: { deck: 6 } } },
    );
    // Player one runs out of time on their own turn.
    expect(
      g.asServer().forfeitGame(PLAYER_TWO, "loss-on-time", { loserId: PLAYER_ONE }),
    ).toBeSuccessfulCommand();
    expect(g.asServer().hasGameEnded()).toBe(false);
    expect(removedPlayers(g)).toEqual([PLAYER_ONE]);
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    expect(g.asServer().forfeitGame(third, "loss-on-time", { loserId: PLAYER_ONE }).success).toBe(
      false,
    );

    expect(
      g.asServer().forfeitGame(PLAYER_TWO, "loss-on-time", { loserId: third }),
    ).toBeSuccessfulCommand();
    expect(g.asServer().hasGameEnded()).toBe(true);
    expect(g.asServer().getWinner()).toBe(PLAYER_TWO);
  });

  it("a removed player's timed effect lasts until their next turn would start (Pete example)", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [whistle], inkwell: whistle.cost, deck: 6 },
      { hand: [freeAction, freeAction], deck: 6 },
      { additionalPlayers: { [third]: { hand: [freeAction], deck: 6 } } },
    );
    expect(g.asPlayerOne().playCard(whistle)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().concede(PLAYER_ONE)).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("play", PLAYER_ONE)).toHaveLength(0);

    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    expect(g.asPlayerTwo().hasPlayerRestriction(PLAYER_TWO, "cant-play-actions")).toBe(true);
    expect(g.asPlayerTwo().playCard(freeAction).success).toBe(false);
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    // Still on during player three's turn: the duration has not finished yet.
    expect(g.getBoard("authoritative").turnPlayer).toBe(third);
    expect(g.asPlayerTwo().hasPlayerRestriction(PLAYER_TWO, "cant-play-actions")).toBe(true);
    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();

    // Player one's next turn would start here: the effect ends before player two's turn.
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    expect(g.asPlayerTwo().hasPlayerRestriction(PLAYER_TWO, "cant-play-actions")).toBe(false);
    expect(g.asPlayerTwo().playCard(freeAction)).toBeSuccessfulCommand();
  });
});

describe("two-player games still end when a player leaves", () => {
  it("deck-out ends the game for the opponent", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 0 }, { deck: 6 });
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asServer().hasGameEnded()).toBe(true);
    expect(g.asServer().getWinner()).toBe(PLAYER_TWO);
    expect(g.getBoard("authoritative").removedPlayers).toBeUndefined();
  });

  it("a forfeit naming the loser ends the game for the other player", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 6 }, { deck: 6 });
    expect(
      g.asServer().forfeitGame(PLAYER_TWO, "loss-on-time", { loserId: PLAYER_ONE }),
    ).toBeSuccessfulCommand();
    expect(g.asServer().hasGameEnded()).toBe(true);
    expect(g.asServer().getWinner()).toBe(PLAYER_TWO);
  });
});
