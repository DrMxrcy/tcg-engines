// Plan 373: a client that gets only what its player may see plays by the same rules.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { trustInMe } from "./010/actions/095-trust-in-me";
import { pullTheLever } from "./008/actions/080-pull-the-lever";
import { cursedMerfolkUrsulasHandiwork } from "./003/characters/070-cursed-merfolk-ursulas-handiwork";
import { ichabodCraneBookishSchoolmaster } from "./010/characters/148-ichabod-crane-bookish-schoolmaster";
import { tianaCelebratingPrincess } from "./002/characters/196-tiana-celebrating-princess";

const card = createMockCharacter({ id: "own-view-card", name: "Card", cost: 1, inkable: true });
const action = createMockAction({
  id: "own-view-action",
  name: "Action",
  cost: 1,
  abilities: [
    { type: "action", effect: { type: "draw", amount: 1, target: "CONTROLLER" } },
  ] as never,
});
type Fixture = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];
const start = (one: Fixture, two: Fixture) =>
  LorcanaMultiplayerTestEngine.createWithFixture(one, two, { filterConnections: true });

/** Every client shows the board the server makes for its player. */
const expectServerBoards = (game: LorcanaMultiplayerTestEngine) => {
  const runtime = game.getServerEngine().engine.getRuntime();
  for (const [client, playerID] of [
    [game.asPlayerOne(), PLAYER_ONE],
    [game.asPlayerTwo(), PLAYER_TWO],
  ] as const) {
    const server = runtime.getProjectedBoardView({ role: "player", playerID }, {} as never);
    const { timerView: _, ...own } = client.getBoard() as unknown as Record<string, unknown>;
    const { timerView: __, ...expected } = server as unknown as Record<string, unknown>;
    expect(own).toEqual(expected);
  }
};

describe("a client on its own view", () => {
  it("shows the cards it can't name as slots, and the player's own ink", () => {
    const game = start(
      { hand: [card, card], inkwell: [card], deck: 5 },
      { hand: [card, card, card], inkwell: [card, card], deck: 7 },
    );
    expectServerBoards(game);
    const { players, cards } = game.asPlayerOne().getBoard();
    expect(players[PLAYER_TWO]!.hand).toHaveLength(3);
    expect(players[PLAYER_TWO]!.hand.every((id) => cards[id]?.hidden)).toBe(true);
    expect(players[PLAYER_ONE]!.inkwell).toEqual(
      game.getCardInstanceIdsInZone("inkwell", PLAYER_ONE) as never,
    );
    const [inHand] = game.getCardInstanceIdsInZone("hand", PLAYER_ONE);
    expect(game.asPlayerOne().ink(inHand!)).toBeSuccessfulCommand();
    expectServerBoards(game);
  });

  it("can count facedown ink: Ichabod Crane quests", () => {
    const game = start(
      { play: [ichabodCraneBookishSchoolmaster], inkwell: 2, deck: 3 },
      { hand: [card], inkwell: 2, deck: 3 },
    );
    expect(game.asPlayerOne().quest(ichabodCraneBookishSchoolmaster)).toBeSuccessfulCommand();
    expectServerBoards(game);
  });

  it("counts the cards in a hand it can't see: Tiana, exerted", () => {
    const tiana = { card: tianaCelebratingPrincess, exerted: true };
    const one = { hand: [action], inkwell: 1, deck: 3 };
    const full = start(one, { play: [tiana], hand: [card], deck: 3 });
    expect(full.asPlayerOne().canPlayCard(action)).toBe(true);
    expect(full.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
    const empty = start(one, { play: [tiana], deck: 3 });
    expect(empty.asPlayerOne().canPlayCard(action)).toBe(false);
  });

  it("lets a bot on the client answer without the cards it can't name: Cursed Merfolk", () => {
    const attacker = createMockCharacter({
      id: "own-view-attacker",
      name: "Attacker",
      cost: 2,
      strength: 2,
      willpower: 5,
    });
    const game = start(
      { play: [{ card: attacker, isDrying: false }], hand: [card, card], deck: 4 },
      { play: [{ card: cursedMerfolkUrsulasHandiwork, exerted: true }], deck: 4 },
    );
    expect(
      game.asPlayerOne().challenge(attacker, cursedMerfolkUrsulasHandiwork),
    ).toBeSuccessfulCommand();
    const { candidates } = game.asPlayerTwo().enumerateAutomatedActions();
    expect(JSON.stringify(candidates)).not.toContain("hidden:");
    if (candidates.length > 0) {
      expect(game.asPlayerTwo().takeAutomatedAction().finalResult.success).toBe(true);
    }
    expect(game.asPlayerOne().getPendingEffects()[0]?.selectionContext).toMatchObject({
      kind: "discard-choice",
      chooserId: PLAYER_ONE,
    });
  });

  for (const modal of [pullTheLever, trustInMe]) {
    it(`can pick the mode in which the opponent discards: ${modal.name}`, () => {
      const game = start(
        { hand: [modal], inkwell: modal.cost, play: [card], deck: 3 },
        { hand: [card, card], deck: 3 },
      );
      expect(game.asPlayerOne().playCardWithChoice(modal, 1)).toBeSuccessfulCommand();
      expectServerBoards(game);
    });
  }
});
