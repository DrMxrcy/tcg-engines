// Opt-in turn lookahead (plan 406): keeps its work limit, repeats under a seed, never reads hidden
// cards, and leaves the strategy's own move only for a clear gain.
import { describe, expect, it } from "bun:test";
import { PLAYER_ONE, PLAYER_TWO } from "../testing";
import type { LorcanaMatchState } from "../types";
import { boardControlLoreRaceAutomatedActionStrategy as strategy } from "./default-strategy";
import {
  knownToActor,
  midGame,
  moveHiddenCards,
  serverWithOtherDeck,
  serverWithState,
  template,
} from "./hidden-cards.test-helpers";
import { chooseTurnLookaheadMove, createTurnLookaheadPlayer } from "./turn-lookahead";

const SEARCH = { strategy, seed: "lookahead-test" } as const;

describe("turn lookahead", () => {
  it("gives the same move for the same seed and limit, and leaves the game as it was", () => {
    const server = midGame("look-same", "look-same", 4);
    const before = JSON.stringify(server.getState());
    const first = chooseTurnLookaheadMove(server, SEARCH);
    expect(first.scores.length).toBeGreaterThan(1);
    expect(chooseTurnLookaheadMove(server, SEARCH)).toEqual(first);
    expect(JSON.stringify(server.getState())).toBe(before);
  });

  it("never plays more steps than the limit, and falls back to the strategy's own move", () => {
    const server = midGame("look-limit", "look-limit", 4);
    const [own] = server.enumerateAutomatedActionsForCurrentActor({
      ordering: "strategy",
      strategy,
    }).candidates;
    for (const maxSteps of [0, 1, 7, 25, 60]) {
      const result = chooseTurnLookaheadMove(server, { ...SEARCH, maxSteps, neededGain: 0 });
      expect(result.steps).toBeLessThanOrEqual(maxSteps);
      if (maxSteps <= 1) {
        expect(result).toMatchObject({ choice: own!, scores: [] });
      }
    }
  });

  it(
    "leaves the strategy's own move only for the needed gain",
    () => {
      let changed = 0;
      for (const [game, turns] of [
        [2, 7],
        [4, 3],
        [5, 5],
      ] as const) {
        const server = midGame(`look-gain-${game}`, `look-gain-${game}`, turns);
        const own = server.enumerateAutomatedActionsForCurrentActor({
          ordering: "strategy",
          strategy,
        }).candidates[0]!;
        const free = chooseTurnLookaheadMove(server, { ...SEARCH, neededGain: 0 });
        const best = Math.max(...free.scores.map(({ score }) => score));
        const gain =
          best - free.scores.find(({ choice }) => choice === free.scores[0]!.choice)!.score;
        const choose = (neededGain: number) =>
          chooseTurnLookaheadMove(server, { ...SEARCH, neededGain }).choice;
        expect(choose(gain + 0.01)).toEqual(own);
        if (gain > 0) {
          changed += 1;
          expect(choose(gain)).not.toEqual(own);
        }
      }
      expect(changed).toBe(2);
    },
    { timeout: 30_000 },
  );

  it(
    "never reads hidden cards: moving them leaves the move and its scores unchanged",
    () => {
      for (const turns of [3, 4, 6]) {
        const real = midGame(`look-hidden-${turns}`, `look-hidden-${turns}`, turns);
        const actorId = real.getCurrentActorId()!;
        const opponentId = actorId === PLAYER_ONE ? PLAYER_TWO : PLAYER_ONE;
        const other = serverWithState(
          moveHiddenCards(
            real.getState() as LorcanaMatchState,
            actorId,
            opponentId,
            knownToActor(real, actorId),
          ),
          `look-hidden-${turns}-moved`,
        );
        expect(other.getState().ctx.zones.private.zoneCards[`hand:${opponentId}`]).not.toEqual(
          real.getState().ctx.zones.private.zoneCards[`hand:${opponentId}`],
        );
        expect(chooseTurnLookaheadMove(other, SEARCH)).toEqual(
          chooseTurnLookaheadMove(real, SEARCH),
        );
      }
    },
    { timeout: 30_000 },
  );

  it(
    "does not know the opponent's deck: other unseen cards leave the move and its scores unchanged",
    () => {
      for (const turns of [4, 6]) {
        const real = midGame(`look-deck-${turns}`, `look-deck-${turns}`, turns);
        const actorId = real.getCurrentActorId()!;
        const opponentId = actorId === PLAYER_ONE ? PLAYER_TWO : PLAYER_ONE;
        const state = real.getState() as LorcanaMatchState;
        const other = serverWithOtherDeck(
          state,
          opponentId,
          knownToActor(real, actorId),
          `look-deck-${turns}-other`,
        );
        const hand = state.ctx.zones.private.zoneCards[`hand:${opponentId}`]!;
        const handOf = (server: typeof real) =>
          hand.map((id) => server.getCardsMaps().cardInstances[id]);
        expect(handOf(other)).not.toEqual(handOf(real));
        expect(chooseTurnLookaheadMove(other, SEARCH)).toEqual(
          chooseTurnLookaheadMove(real, SEARCH),
        );
        // Asked for, the real deck list is used.
        const open = { ...SEARCH, openDeckLists: true };
        expect(chooseTurnLookaheadMove(other, open).scores).not.toEqual(
          chooseTurnLookaheadMove(real, open).scores,
        );
      }
    },
    { timeout: 30_000 },
  );

  it("answers a prompt the game waits on with the strategy's own answer", () => {
    const server = template.createServer({ seed: "look-mulligan", matchID: "look-mulligan" });
    expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
    const result = chooseTurnLookaheadMove(server, SEARCH);
    expect(result).toMatchObject({ choice: { family: "alterHand" }, steps: 0 });
  });

  it("stops at the time limit of the turn and starts again the next turn", () => {
    const server = midGame("look-time", "look-time", 4);
    let clock = 0;
    const player = createTurnLookaheadPlayer({
      ...SEARCH,
      maxMsPerTurn: 20,
      now: () => (clock += 10),
    });
    const first = player.choose(server);
    expect(first.steps).toBeGreaterThan(0);
    expect(first.steps).toBeLessThan(chooseTurnLookaheadMove(server, SEARCH).steps);
    const second = player.choose(server);
    expect(second).toMatchObject({ choice: first.scores[0]?.choice, scores: [], steps: 0 });
    expect(player.choose(midGame("look-time-b", "look-time-b", 6)).steps).toBeGreaterThan(0);
  });

  it(
    "keeps the turn's limit over all its decisions and plays games to the end",
    () => {
      const server = template.createServer({ seed: "look-game", matchID: "look-game" });
      expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
      const player = createTurnLookaheadPlayer({
        ...SEARCH,
        maxStepsPerDecision: 40,
        maxStepsPerTurn: 60,
        maxMsPerTurn: Infinity,
      });
      const stepsPerTurn = new Map<number, number>();
      const game = server.fastRollout({
        seed: "look-game",
        maxSteps: 900,
        policy: {
          kind: "custom",
          choose({ actorId, turnNumber }) {
            const { candidates } = server.enumerateAutomatedActionsForCurrentActor({
              ordering: "strategy",
              strategy,
            });
            if (actorId !== PLAYER_ONE) {
              return candidates[0] ?? "pass";
            }
            const { choice, steps } = player.choose(server, candidates);
            stepsPerTurn.set(turnNumber, (stepsPerTurn.get(turnNumber) ?? 0) + steps);
            return choice;
          },
        },
      });
      expect(game.winner).toBeDefined();
      expect(Math.max(...stepsPerTurn.values())).toBeGreaterThan(40);
      expect(Math.max(...stepsPerTurn.values())).toBeLessThanOrEqual(60);
    },
    { timeout: 30_000 },
  );
});
