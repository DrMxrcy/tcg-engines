import { expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, createMockCharacter } from "./index";

const hero = createMockCharacter({ id: "stale-hero", name: "Hero", cost: 1, lore: 1 });
const friend = createMockCharacter({ id: "stale-friend", name: "Friend", cost: 1, lore: 1 });

it("the server refuses a move made for an earlier state", () => {
  const game = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [hero, friend], deck: 2 },
    { deck: 2 },
  );
  const server = game.getServerEngine();
  const heroId = game.findCardInstanceId(hero, "play", PLAYER_ONE);
  const friendId = game.findCardInstanceId(friend, "play", PLAYER_ONE);
  const before = server.getStateID();

  expect(server.questByInstance(PLAYER_ONE, heroId, before).success).toBe(true);
  expect(server.questByInstance(PLAYER_ONE, friendId, before)).toMatchObject({
    success: false,
    errorCode: "STALE_STATE",
    currentStateID: server.getStateID(),
  });
  expect(server.getLore(PLAYER_ONE)).toBe(1);

  // Without a state id the move applies to the current state.
  expect(server.questByInstance(PLAYER_ONE, friendId).success).toBe(true);
  expect(server.getLore(PLAYER_ONE)).toBe(2);
});
