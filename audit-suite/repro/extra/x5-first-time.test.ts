import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockItem, createMockSong } from "@tcg/lorcana-engine/testing";

// CR 6.2.2: "The first time ..." is part of the TRIGGER CONDITION (the trigger fires on the first occurrence only, e.g. the
// Seven Dwarfs' Mine example under 6.5.7: declining the "may" on the first move does not make the second move "the first time").
// CR 6.1.13.2 / 6.1.1: "Once" is consumed only by FULL resolution; a declined optional is not fully resolved.
const source = (kind: "first-time-each-turn" | "once-per-turn") =>
  createMockItem({
    id: "x5-src-" + kind,
    name: "X5 Source " + kind,
    cost: 0,
    abilities: [
      {
        type: "triggered",
        trigger: { event: "play", on: { cardType: "song", controller: "you" }, timing: "whenever", restrictions: [{ type: kind }] },
        effect: { type: "optional", chooser: "CONTROLLER", effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" } },
      },
    ],
  });
const songs = [0, 1, 2].map((i) => createMockSong({ id: "x5-song-" + i, name: "X5 Song " + i, cost: 0, text: "Test song." }));

describe("once-per-turn style triggers when the first use is declined", () => {
  it("first-time-each-turn: declining the first occurrence does NOT re-arm it; next turn it does", () => {
    const src = source("first-time-each-turn");
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ hand: songs, play: [src], deck: 4 }, { deck: 4 });
    expect(g.asPlayerOne().playCard(songs[0]!)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getBagCount()).toBe(1); // control: first occurrence triggers
    const first = g.asPlayerOne().getBagEffects()[0]!;
    expect(g.asPlayerOne().resolveBag(first.id, { resolveOptional: false })).toBeSuccessfulCommand();
    expect(g.getLore("player_one")).toBe(0); // declined
    expect(g.asPlayerOne().playCard(songs[1]!)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getBagCount()).toBe(0); // second song is not "the first time"
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerOne().playCard(songs[2]!)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getBagCount()).toBe(1); // new turn, first time again
  });
  it("once-per-turn: declining the first does NOT consume the use (control)", () => {
    const src = source("once-per-turn");
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ hand: songs, play: [src], deck: 4 }, { deck: 4 });
    expect(g.asPlayerOne().playCard(songs[0]!)).toBeSuccessfulCommand();
    const first = g.asPlayerOne().getBagEffects()[0]!;
    expect(g.asPlayerOne().resolveBag(first.id, { resolveOptional: false })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().playCard(songs[1]!)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getBagCount()).toBe(1);
    const second = g.asPlayerOne().getBagEffects()[0]!;
    expect(g.asPlayerOne().resolveBag(second.id, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(g.getLore("player_one")).toBe(1);
    expect(g.asPlayerOne().playCard(songs[2]!)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getBagCount()).toBe(0); // now fully resolved once
  });
});
