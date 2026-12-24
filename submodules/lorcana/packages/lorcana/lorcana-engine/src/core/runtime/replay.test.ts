import { describe, expect, it } from "bun:test";
import { lorcanaRuntimeConfig } from "../../runtime-game/definition";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "../../testing";
import { InMemoryPersistence, PersistenceManager, type MatchReplayData } from "./persistence";
import { ReplayBuilder, ReplayExporter } from "./replay";

const card = (id: string) => createMockCharacter({ id, name: id, cost: 1 });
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
  const log = (visibility: object, key: string) => ({
    category: "action",
    visibility,
    defaultMessage: { key, values: {} },
  });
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
        log({ mode: "PUBLIC" }, "public"),
        log({ mode: "PRIVATE", visibleTo: ["player_one"] }, "mine"),
        log({ mode: "PRIVATE", visibleTo: ["player_two"] }, "theirs"),
        log(
          {
            mode: "PUBLIC_WITH_OVERRIDES",
            overrides: { player_two: { key: "their-version", values: {} } },
          },
          "everyone",
        ),
      ],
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
      expect(
        replay?.steps[0]?.logs.map(
          (entry) => (entry as { defaultMessage: { key: string } }).defaultMessage.key,
        ),
      ).toEqual(["public", "mine", "everyone"]);
    }
  });

  it("stay complete for a judge", () => {
    const { data } = createReplay();
    expect(ReplayExporter.filterForRole(data, { role: "judge" })).toBe(data);
  });
});
