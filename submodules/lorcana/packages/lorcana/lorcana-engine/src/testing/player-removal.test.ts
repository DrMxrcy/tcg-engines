// .agents/skills/lorcana-rules/references/disney-lorcana-comprehensive-rules/Disney-Lorcana-Comprehensive-Rules.md
// CR 9.2.3 (a player who loses leaves the game), 1.8.1.3 (last player remaining
// wins), 2.3.3.4 (conceding loses), 1.8.1.2 (ending a turn with an empty deck).

import { describe, expect, it } from "bun:test";
import type { MatchState, PlayerId } from "#core";
import { handleReserveExpiry } from "../core/runtime/time-control";
import { checkLoreWinCondition } from "../runtime-moves/state/game-state-check";
import type { LorcanaG } from "../types";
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

const endWatcher = createMockCharacter({
  id: "removal-end-watcher",
  name: "End Watcher",
  cost: 0,
  abilities: [
    {
      type: "triggered",
      trigger: { event: "end-turn", on: "OPPONENT", timing: "at" },
      effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
    },
  ],
});
// Each opponent may discard a card; the controller gains an ink drop for each
// one who doesn't. The controller's later steps must survive a chooser leaving.
const deal = createMockAction({
  id: "removal-deal",
  name: "Deal",
  cost: 0,
  abilities: [
    {
      type: "action",
      effect: {
        type: "sequence",
        steps: [
          {
            type: "for-each-opponent",
            effect: {
              type: "sequence",
              steps: [
                {
                  type: "optional",
                  chooser: "OPPONENT",
                  effect: { type: "discard", target: "OPPONENT", chosen: true, amount: 1 },
                },
                {
                  type: "conditional",
                  condition: { type: "not", condition: { type: "if-you-do" } },
                  then: { type: "gain-ink-drop", amount: 1, target: "CONTROLLER" },
                },
              ],
            },
          },
          { type: "gain-lore", amount: 3, target: "CONTROLLER" },
        ],
      },
    },
  ],
});

// Each opponent must choose: draw a card or lose 1 lore; then the controller
// gains 3 lore. A mandatory choice the leaving player was making is skipped.
const ultimatum = createMockAction({
  id: "removal-ultimatum",
  name: "Ultimatum",
  cost: 0,
  abilities: [
    {
      type: "action",
      effect: {
        type: "sequence",
        steps: [
          {
            type: "for-each-opponent",
            effect: {
              type: "choice",
              chooser: "OPPONENT",
              options: [
                { type: "draw", amount: 1, target: "OPPONENT" },
                { type: "lose-lore", amount: 1, target: "OPPONENT" },
              ],
            },
          },
          { type: "gain-lore", amount: 3, target: "CONTROLLER" },
        ],
      },
    },
  ],
});

const selfDrawWatcher = createMockCharacter({
  id: "removal-self-draw-watcher",
  name: "Self Draw Watcher",
  cost: 0,
  abilities: [
    {
      type: "triggered",
      trigger: { event: "draw", on: "YOU", timing: "whenever" },
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
      },
    },
  ],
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

  it("a player who leaves shows nobody the cards of their hand, inkwell and deck", () => {
    const secret = createMockCharacter({ id: "removal-secret", name: "Secret", cost: 1 });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 3 },
      { hand: [secret], inkwell: [secret], deck: [secret], play: [filler], discard: [freeAction] },
      { additionalPlayers: { [third]: { deck: 3 } } },
    );
    const hidden = (["hand", "inkwell", "deck"] as const).flatMap((zone) =>
      g.getCardInstanceIdsInZone(zone, PLAYER_TWO),
    );
    expect(hidden).toHaveLength(3);
    const known = [
      ...g.getCardInstanceIdsInZone("play", PLAYER_TWO),
      ...g.getCardInstanceIdsInZone("discard", PLAYER_TWO),
    ];

    const runtime = g.getServerEngine().getRuntime();
    const shown = new Set<string>();
    runtime.onGameEvents((events) => {
      for (const { event } of events) {
        if (event.kind === "CARD_MOVED" && event.faceDown !== true) shown.add(event.cardId);
      }
    });
    expect(g.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
    expect(removedPlayers(g)).toEqual([PLAYER_TWO]);
    expect([...shown].sort()).toEqual([...known].sort());
    expect(g.asServer().canUndo(PLAYER_TWO)).toBe(false);

    for (const viewer of [
      { role: "player", playerID: PLAYER_ONE },
      { role: "player", playerID: third },
      { role: "spectator" },
    ] as const) {
      const view = JSON.stringify(runtime.getFilteredView(viewer).ctx.zones);
      const board = JSON.stringify(runtime.getProjectedBoardView(viewer, { serverTimestamp: 0 }));
      for (const cardId of hidden) {
        expect(view).not.toContain(`"${cardId}"`);
        expect(board).not.toContain(`"${cardId}"`);
      }
      expect(board).not.toContain(secret.id);
      // Cards everyone had seen stay known.
      for (const cardId of known) {
        expect(view).toContain(`"${cardId}"`);
      }
    }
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
    // Nor can the player who left be named the winner without a loser.
    expect(g.asServer().forfeitGame(PLAYER_ONE, "loss-on-time").success).toBe(false);
    expect(g.asServer().hasGameEnded()).toBe(false);

    expect(
      g.asServer().forfeitGame(PLAYER_TWO, "loss-on-time", { loserId: third }),
    ).toBeSuccessfulCommand();
    expect(g.asServer().hasGameEnded()).toBe(true);
    expect(g.asServer().getWinner()).toBe(PLAYER_TWO);
  });

  for (const seats of [3, 4]) {
    it(`reserve expiry with ${seats} seats leaves the game to the clock-loss forfeit`, () => {
      const extra = { [third]: { deck: 6 }, ...(seats === 4 ? { [fourth]: { deck: 6 } } : {}) };
      const g = LorcanaMultiplayerTestEngine.createWithFixture(
        { deck: 6 },
        { deck: 6 },
        { additionalPlayers: extra },
      );
      const state = g.asServer().getState() as unknown as MatchState;
      const expired = handleReserveExpiry(state, PLAYER_ONE);
      expect(expired).toBe(state);
      expect(expired.ctx.status.gameEnded).toBeFalsy();

      expect(
        g.asServer().forfeitGame(PLAYER_TWO, "loss-on-time", { loserId: PLAYER_ONE }),
      ).toBeSuccessfulCommand();
      expect(g.asServer().hasGameEnded()).toBe(false);
      expect(removedPlayers(g)).toEqual([PLAYER_ONE]);
      expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    });
  }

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

describe("CR 9.2.3: what a leaving player takes with them, and what stays", () => {
  it("a choice the leaving player was making for another player's effect resolves with no selection", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [deal], deck: 6 },
      { hand: [filler], deck: 6 },
      { additionalPlayers: { [third]: { hand: [filler], deck: 6 } } },
    );
    expect(g.asPlayerOne().playCard(deal)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getPendingEffects()).toHaveLength(1);

    expect(g.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
    expect(g.asServer().hasGameEnded()).toBe(false);
    // Player one's effect goes on to player three, then to its last step.
    expect(
      g.asLorcanaPlayer(third).resolveNextPending({ resolveOptional: false }),
    ).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(g.getInkDrops(PLAYER_ONE)).toBe(2);
    expect(g.getLore(PLAYER_ONE)).toBe(3);
    expect(g.getCardInstanceIdsInZone("hand", third)).toHaveLength(1);
  });

  it("a mandatory choice the leaving player was making for another player's effect is skipped", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [ultimatum], deck: 6 },
      { hand: [filler], deck: 6 },
      { additionalPlayers: { [third]: { hand: [filler], deck: 6 } } },
    );
    expect(g.asPlayerOne().playCard(ultimatum)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getPendingEffects()).toHaveLength(1);

    expect(g.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
    // Player one's effect goes on: player three still chooses, then player one gains 3.
    expect(g.asLorcanaPlayer(third).getPendingEffects()).toHaveLength(1);
    expect(g.asLorcanaPlayer(third).resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(g.getCardInstanceIdsInZone("hand", third)).toHaveLength(2);
    expect(g.getLore(PLAYER_ONE)).toBe(3);
  });

  it("conceding on your own turn still runs the End-of-Turn Phase for the other players", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 6 },
      { deck: 6, play: [endWatcher] },
      { additionalPlayers: { [third]: { deck: 6 } } },
    );
    expect(g.asPlayerOne().concede(PLAYER_ONE)).toBeSuccessfulCommand();
    const bag = g.asPlayerTwo().getBagEffects();
    expect(bag).toHaveLength(1);
    expect(g.getBoard("authoritative").priorityPlayer).toBe(PLAYER_TWO);
    expect(g.asPlayerTwo().resolveBag(bag[0]!.id)).toBeSuccessfulCommand();
    expect(g.getLore(PLAYER_TWO)).toBe(1);
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    expect(g.getCurrentPhase()).toBe("main");
  });

  it("conceding during your own end of turn keeps that turn change going", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 6 },
      { deck: 6, play: [endWatcher] },
      { additionalPlayers: { [third]: { deck: 6 } } },
    );
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    const bag = g.asPlayerTwo().getBagEffects();
    expect(bag).toHaveLength(1);

    expect(g.asPlayerOne().concede(PLAYER_ONE)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getBagEffects()).toHaveLength(1);
    const G = g.asServer().getState().G as LorcanaG;
    expect(G.pendingTurnTransition).toMatchObject({
      previousPlayer: PLAYER_ONE,
      stage: "end-of-turn",
      triggerWindowQueued: true,
    });
    expect(g.asPlayerTwo().resolveBag(bag[0]!.id)).toBeSuccessfulCommand();
    expect(g.getLore(PLAYER_TWO)).toBe(1);
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    expect(g.getTurnNumber()).toBe(2);
  });

  it("when the active player leaves, other players' bag entries still resolve", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [freeAction], deck: 6, play: [selfDrawWatcher] },
      { deck: 6, play: [drawWatcher] },
      { additionalPlayers: { [third]: { deck: 6 } } },
    );
    expect(g.asPlayerOne().playCard(freeAction)).toBeSuccessfulCommand();
    // The active player resolves their own entry first and is asked about it.
    expect(g.getBoard("authoritative").priorityPlayer).toBe(PLAYER_ONE);
    const bag = g
      .asPlayerTwo()
      .getBagEffects()
      .filter((entry) => entry.controllerId === PLAYER_TWO);
    expect(bag).toHaveLength(1);

    expect(g.asPlayerOne().concede(PLAYER_ONE)).toBeSuccessfulCommand();
    expect(g.getBoard("authoritative").priorityPlayer).toBe(PLAYER_TWO);
    expect(g.asPlayerTwo().resolveBag(bag[0]!.id)).toBeSuccessfulCommand();
    expect(g.getLore(PLAYER_TWO)).toBe(1);
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
  });

  it("play skips consecutive seats of players who left (4 players, two leave)", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 6 },
      { deck: 6 },
      { additionalPlayers: { [third]: { deck: 6 }, [fourth]: { deck: 6 } } },
    );
    expect(g.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).concede(third)).toBeSuccessfulCommand();
    expect(removedPlayers(g)).toEqual([PLAYER_TWO, third]);
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_ONE);

    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.getBoard("authoritative").turnPlayer).toBe(fourth);
    // Seats two and three keep their turn numbers (2 and 3).
    expect(g.getTurnNumber()).toBe(4);
    expect(g.asLorcanaPlayer(fourth).passTurn()).toBeSuccessfulCommand();
    expect(g.getBoard("authoritative").turnPlayer).toBe(PLAYER_ONE);
    expect(g.getTurnNumber()).toBe(5);
  });

  it("a player who left can't win on lore", () => {
    const lore = { [PLAYER_ONE]: 25, [PLAYER_TWO]: 3, [third]: 20 } as Record<PlayerId, number>;
    expect(checkLoreWinCondition({ lore, removedPlayers: [PLAYER_ONE] })?.winner).toBe(third);
    expect(checkLoreWinCondition({ lore, removedPlayers: [PLAYER_ONE, third] })).toBeUndefined();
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
