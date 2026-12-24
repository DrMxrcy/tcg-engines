import { expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO } from "../testing";
import { createInitialLorcanaG } from "./runtime-state";
import { getPlayersInGame } from "../runtime-moves/state/player-removal";

it("seat order survives integer-like player ids", () => {
  const seats = ["10", "9", "8"] as never[];
  const G = createInitialLorcanaG(seats[0]!, seats[1]!, seats[2]!);
  // Without the stored order: ["8", "9", "10"], so play passes 10 -> 8 -> 9 instead of 10 -> 9 -> 8.
  expect(getPlayersInGame(G) as string[]).toEqual(["10", "9", "8"]);
});

it("seat order survives one integer-like id between two other ids", () => {
  const G = createInitialLorcanaG("alice" as never, "7" as never, "bob" as never);
  // Without the stored order: ["7", "alice", "bob"], so after alice comes bob, not seat 2.
  expect(getPlayersInGame(G) as string[]).toEqual(["alice", "7", "bob"]);
});

it("other ids keep the state as it was", () => {
  const G = createInitialLorcanaG("alice" as never, "bob" as never, "player_10" as never);
  expect(G.seatOrder).toBeUndefined();
  expect(getPlayersInGame(G) as string[]).toEqual(["alice", "bob", "player_10"]);
});

it("play passes in seat order, also after a player with an integer-like id leaves", () => {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 9 },
    { deck: 9 },
    { additionalPlayers: { "7": { deck: 9 }, zed: { deck: 9 } } },
  );
  const turnPlayer = () => g.getBoard("authoritative").turnPlayer as string;
  const order = [turnPlayer()];
  for (let turn = 0; turn < 4; turn++) {
    expect(g.asLorcanaPlayer(turnPlayer() as never).passTurn()).toBeSuccessfulCommand();
    order.push(turnPlayer());
  }
  expect(order).toEqual([PLAYER_ONE, PLAYER_TWO, "7", "zed", PLAYER_ONE]);

  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  expect(turnPlayer()).toBe("7");
  expect(g.asLorcanaPlayer("7" as never).concede("7" as never)).toBeSuccessfulCommand();
  expect(turnPlayer()).toBe("zed");
});
