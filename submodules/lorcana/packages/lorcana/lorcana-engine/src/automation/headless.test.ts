// Headless server mode: a simulation-only LorcanaServer that skips packet
// animations, history and undo bookkeeping and the transport broadcast. The
// game it plays must be the same game a normal server plays.
import { describe, expect, it } from "bun:test";
import { createRecordCardCatalog, type PlayerId } from "#core";
import { LorcanaServer } from "../lorcana-server";
import { PLAYER_ONE, PLAYER_TWO, createMockCharacter } from "../testing";
import { computeAutomatedActionStateFingerprint } from "./decision-trace";
import type { FastRolloutPolicy } from "./fast-rollout";

const ROSTER = Array.from({ length: 10 }, (_, index) =>
  createMockCharacter({
    id: `headless-card-${index}`,
    name: `Headless Hero ${index}`,
    cost: 1 + (index % 5),
    strength: 1 + (index % 4),
    willpower: 2 + (index % 5),
    lore: 1 + (index % 3),
    inkable: index % 4 !== 3,
  }),
);
const CATALOG = createRecordCardCatalog(
  "headless-cards",
  Object.fromEntries(ROSTER.map((card) => [card.id, card])),
);

function createServer(seed: string, headless?: boolean): LorcanaServer {
  const cardInstances: Record<string, string> = {};
  const owners: Record<string, string[]> = { [PLAYER_ONE]: [], [PLAYER_TWO]: [] };
  for (const [offset, playerId] of [PLAYER_ONE, PLAYER_TWO].entries()) {
    for (let index = 0; index < 40; index++) {
      const instanceId = `${playerId}-card-${index}`;
      cardInstances[instanceId] = ROSTER[(index * 3 + offset * 5) % ROSTER.length]!.id;
      owners[playerId]!.push(instanceId);
    }
  }
  const server = new LorcanaServer({
    seed,
    matchID: "headless-match",
    gameID: "headless-game",
    goingFirst: PLAYER_ONE as PlayerId,
    cardCatalog: CATALOG,
    players: [{ id: PLAYER_ONE }, { id: PLAYER_TWO }],
    cardsMaps: { cardInstances, owners },
    ...(headless === undefined ? {} : { headless }),
  });
  expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
  return server;
}

/** State fingerprint without the ruleset hash (it embeds the creation time). */
function fingerprint(server: LorcanaServer): string {
  const state = server.getState();
  return computeAutomatedActionStateFingerprint({
    ...state,
    ctx: { ...state.ctx, rulesetHash: "" },
  } as typeof state);
}

describe("headless LorcanaServer", () => {
  it("is off unless requested", () => {
    expect(createServer("headless-flag").isHeadless()).toBe(false);
    expect(createServer("headless-flag", false).isHeadless()).toBe(false);
    expect(createServer("headless-flag", true).isHeadless()).toBe(true);
  });

  for (const policy of [{ kind: "random" }, { kind: "first" }] as FastRolloutPolicy[]) {
    for (let seed = 0; seed < 10; seed++) {
      it(
        `plays the same game as a normal server (${policy.kind} policy, seed ${seed})`,
        () => {
          const normal = createServer(`headless-equal-${seed}`);
          const headless = createServer(`headless-equal-${seed}`, true);
          expect(fingerprint(headless)).toBe(fingerprint(normal));

          const normalResult = normal.fastRollout({ seed, policy });
          const headlessResult = headless.fastRollout({ seed, policy });

          expect(normalResult.stopReason).toBe("game-ended");
          expect(headlessResult).toEqual(normalResult);
          expect(fingerprint(headless)).toBe(fingerprint(normal));
          expect(headless.getWinner()).toBe(normal.getWinner());
          expect(headless.getTurnNumber()).toBe(normal.getTurnNumber());
          expect(headless.getStateID()).toBe(normal.getStateID());
        },
        { timeout: 30_000 },
      );
    }
  }

  for (const headless of [false, true]) {
    it(`getTurnNumber and getWinner equal the projected board at every step (headless ${headless})`, () => {
      const server = createServer("headless-board", headless);
      let steps = 0;
      let sawWinner = false;
      while (steps < 5000) {
        const board = server.getBoard();
        expect(server.getTurnNumber()).toBe(board.turnNumber ?? 1);
        const winner = typeof board.winner === "string" ? board.winner : undefined;
        expect(server.getWinner()).toBe(winner);
        sawWinner ||= winner !== undefined;
        if (server.hasGameEnded()) {
          break;
        }
        const result = server.fastRollout({ seed: steps, maxSteps: 1 });
        expect(result.stopReason).not.toBe("blocked");
        steps += 1;
      }
      expect(server.hasGameEnded()).toBe(true);
      expect(sawWinner).toBe(true);
    });
  }

  it("refuses undo cleanly and keeps no history", () => {
    for (const headless of [false, true]) {
      const server = createServer("headless-undo", headless);
      // Play forward until the current actor can put a card into the inkwell.
      let inked = false;
      for (let step = 0; step < 200 && !inked; step++) {
        const candidate = server
          .enumerateAutomatedActionsForCurrentActor()
          .candidates.find((entry) => entry.family === "putCardIntoInkwell");
        if (candidate) {
          expect(server.executeAutomatedActionCandidateForCurrentActor(candidate).success).toBe(
            true,
          );
          inked = true;
        } else {
          server.fastRollout({ seed: step, maxSteps: 1, policy: { kind: "first" } });
        }
      }
      expect(inked).toBe(true);

      const actor = server.getCurrentActorId()!;
      const before = fingerprint(server);
      const stateID = server.getStateID();
      if (!headless) {
        expect(server.canUndo(actor)).toBe(true);
        expect(server.getMoveHistory().length).toBeGreaterThan(0);
        continue;
      }

      expect(server.canUndo(actor)).toBe(false);
      expect(server.canUndoToTurnStart(actor)).toBe(false);
      expect(server.getUndoStackSnapshot()).toEqual([]);
      expect(server.getTurnStartCheckpointSnapshot()).toBeNull();
      expect(server.getMoveHistory()).toEqual([]);
      for (const result of [server.undo(actor), server.undoToTurnStart(actor)]) {
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.errorCode).toBe("UNDO_NOT_AVAILABLE");
        }
      }
      expect(server.getStateID()).toBe(stateID);
      expect(fingerprint(server)).toBe(before);
    }
  });

  it("still notifies state-update handlers", () => {
    const server = createServer("headless-notify", true);
    const seen: number[] = [];
    const unsubscribe = server.onStateUpdate((stateID) => seen.push(stateID));
    server.fastRollout({ seed: 1, maxSteps: 3 });
    unsubscribe();
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.at(-1)).toBe(server.getStateID());
  });
});
