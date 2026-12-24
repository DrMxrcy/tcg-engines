import { describe, expect, it } from "bun:test";
import { lorcanaRuntimeConfig } from "../../runtime-game/definition";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockLocation,
} from "../../testing";
import { InMemoryPersistence, PersistenceManager, type MatchReplayData } from "./persistence";
import { ReplayBuilder, ReplayExporter } from "./replay";

const card = (id: string) => createMockCharacter({ id, name: id, cost: 1 });
const faceupDecks = createMockLocation({
  id: "faceup-decks",
  name: "Faceup Decks",
  cost: 1,
  abilities: [
    {
      id: "faceup-decks-1",
      type: "static",
      text: "Each player plays with the top card of their deck faceup.",
      effect: { type: "reveal-top-card", target: "EACH_PLAYER" },
    },
  ] as never,
});
const MATCH_CONFIG = {
  matchID: "replay-test",
  maxPlayers: 2,
  allowSpectators: false,
  spectatorPolicy: "private",
} as const;

function createReplay(): { data: MatchReplayData; own: string[]; hidden: string[] } {
  const engine = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [card("own-hand")], deck: [card("own-deck")] },
    { hand: [card("their-hand")], deck: [card("their-deck")], inkwell: [card("their-ink")] },
  );
  const ids = (zone: "hand" | "deck" | "inkwell", player: string) =>
    engine.getCardInstanceIdsInZone(zone, player).map(String);
  const hidden = [
    ...ids("deck", "player_one"),
    ...ids("hand", "player_two"),
    ...ids("deck", "player_two"),
    ...ids("inkwell", "player_two"),
  ];
  const state = engine.asServer().getState();
  const message = (type: string) => ({ type, values: {}, category: "action" });
  const data = new ReplayBuilder({
    matchID: "replay-test",
    rulesetHash: "test",
    config: MATCH_CONFIG,
    playerIDs: ["player_one", "player_two"],
  })
    .setInitialState(state as never)
    .addStep({
      moveNumber: 1,
      turnNumber: 1,
      actorId: "player_two",
      timestamp: 0,
      patches: [{ op: "add", path: ["ctx", "zones"], value: hidden }],
      logs: [
        {
          moveType: "playCard",
          playerId: "player_two",
          timestamp: 0,
          public: [message("public")],
          privateByPlayerId: { player_one: [message("mine")], player_two: [message("theirs")] },
        },
        // A raw engine entry is not finished: "public" ones can still name a hidden card.
        { visibility: { mode: "PUBLIC" }, defaultMessage: { key: "raw", values: { hidden } } },
      ] as never,
    })
    .setFinalState(state as never)
    .build();
  return { data, own: ids("hand", "player_one"), hidden };
}

const asPlayerOne = {
  role: "player",
  playerID: "player_one",
  playerView: lorcanaRuntimeConfig.playerView,
} as never;

describe("replays for one player", () => {
  it("hold no card the player could not see", async () => {
    const { data, own, hidden } = createReplay();
    const persistence = new InMemoryPersistence();
    await persistence.saveReplayData(data);

    const exported = await new PersistenceManager(persistence).exportReplay(
      "replay-test",
      asPlayerOne,
    );
    for (const replay of [exported, ReplayExporter.filterForRole(data, asPlayerOne)]) {
      const text = JSON.stringify(replay);
      expect(hidden.length).toBeGreaterThan(3);
      expect(hidden.filter((id) => text.includes(`"${id}"`))).toEqual([]);
      expect(own.filter((id) => text.includes(`"${id}"`))).toEqual(own);
      expect(text).not.toContain("their");
      expect(replay?.initialState.ctx.random).toMatchObject({ seed: "", draws: 0, state: null });
      expect(replay?.steps[0]?.logs).toEqual([
        expect.objectContaining({
          public: [expect.objectContaining({ type: "public" })],
          privateByPlayerId: { player_one: [expect.objectContaining({ type: "mine" })] },
        }),
      ]);
    }
  });

  it("show the top card of a deck that is played faceup", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [faceupDecks], deck: [card("own-bottom"), card("own-top")] },
      { deck: [card("their-bottom"), card("their-top")] },
    );
    const [below, top] = engine.getCardInstanceIdsInZone("deck", "player_two").map(String);
    const data = new ReplayBuilder({
      matchID: "replay-test",
      rulesetHash: "test",
      config: MATCH_CONFIG,
      playerIDs: ["player_one", "player_two"],
    })
      .setInitialState(engine.asServer().getState() as never)
      .build();

    const { initialState } = ReplayExporter.filterForRole(data, {
      role: "player",
      playerID: "player_one",
      playerView: lorcanaRuntimeConfig.playerView,
      staticResources: engine.asLorcanaPlayerOne().staticResources,
    } as never);
    const { cardIndex } = initialState.ctx.zones.private;
    expect(cardIndex[top!]).toBeDefined();
    expect(cardIndex[below!]).toBeUndefined();
  });

  it("stay complete for a judge", () => {
    const { data } = createReplay();
    expect(ReplayExporter.filterForRole(data, { role: "judge" })).toBe(data);
  });
});
