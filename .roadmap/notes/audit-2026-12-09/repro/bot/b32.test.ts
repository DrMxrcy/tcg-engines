import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, createMockCharacter, createMockSong, createMockAction } from "@tcg/lorcana-engine/testing";
import { hctorRiveraWorldwideSensation } from "../../014/characters/106-hector-rivera-worldwide-sensation";

const song = createMockSong({ id: "b32-song", name: "Song X", cost: 2, text: "A song." });
const f1 = createMockCharacter({ id: "b32-f1", name: "F1", cost: 5 });
const f2 = createMockCharacter({ id: "b32-f2", name: "F2", cost: 5 });

describe("BUG-32", () => {
  it("inspect", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: hctorRiveraWorldwideSensation, isDrying: false }], deck: [f1, song, f2] });
    expect(g.asPlayerOne().quest(hctorRiveraWorldwideSensation)).toBeSuccessfulCommand();
    const bag = g.asPlayerOne().getBagEffects();
    console.log("BAG", JSON.stringify(bag).slice(0, 1200));
    const bad = g.asPlayerOne().resolvePendingByCard(hctorRiveraWorldwideSensation, { destinations: [{ zone: "hand", cards: [f1] }, { zone: "discard", cards: [song, f2] }] });
    console.log("BAD (non-song to hand)", JSON.stringify(bad).slice(0, 400));
  });
  it("song accepted to hand (rule)", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: hctorRiveraWorldwideSensation, isDrying: false }], deck: [f1, song, f2] });
    expect(g.asPlayerOne().quest(hctorRiveraWorldwideSensation)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().resolvePendingByCard(hctorRiveraWorldwideSensation, { destinations: [{ zone: "hand", cards: [song] }, { zone: "discard", cards: [f1, f2] }] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(song)).toBe("hand");
  });
  it("non-song to hand is rejected (rule)", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: hctorRiveraWorldwideSensation, isDrying: false }], deck: [f1, song, f2] });
    expect(g.asPlayerOne().quest(hctorRiveraWorldwideSensation)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().resolvePendingByCard(hctorRiveraWorldwideSensation, { destinations: [{ zone: "hand", cards: [f1] }, { zone: "discard", cards: [song, f2] }] })).not.toBeSuccessfulCommand();
  });
  it("sing path: first song each turn, look offers song (control for second trigger)", () => {
    const sing = createMockSong({ id: "b32-sing", name: "Sing Song", cost: 1, text: "A song." });
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: hctorRiveraWorldwideSensation, isDrying: false }], hand: [sing], inkwell: 1, deck: [f1, song, f2] });
    const r = g.asPlayerOne().playCard(sing, { singer: hctorRiveraWorldwideSensation } as any);
    console.log("SING", JSON.stringify(r).slice(0, 300), g.asPlayerOne().getBagCount());
  });
});
