import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockSong } from "@tcg/lorcana-engine/testing";
import { singer } from "../../../helpers/abilities/singer";
import { singTogether } from "../../../helpers/abilities/singTogether";

// CR 8.11.1/8.11.2: Singer N => counts as cost N to sing songs (alternate cost), ink cost unchanged.
// CR 8.12.2: Sing Together adds the ink costs of ready characters; the total must meet or exceed N. Singer N counts (8.11.2).
const cantSing = { id: "x8-cs", type: "static", effect: { type: "restriction", restriction: "cant-sing", target: "SELF" } } as const;
const song = (n: number, extra: any[] = []) =>
  createMockSong({ id: "x8-song" + n + "-" + extra.length, name: "X8 Song " + n + "-" + extra.length, cost: n, text: "Test song.", abilities: extra });
const ch = (id: string, cost: number, abilities: any[] = []) =>
  createMockCharacter({ id: "x8-" + id, name: "X8 " + id, cost, abilities });
const dry = (c: any) => ({ card: c, isDrying: false });

describe("Singer", () => {
  it("Singer 3 (printed cost 1) sings cost 3 and cost 2 songs, not cost 4; ink unspent, singer exerted", () => {
    const s = ch("s3", 1, [singer(3)]);
    const song3 = song(3), song4 = song(4);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [song3, song4], play: [dry(s)], inkwell: 0, deck: 3 });
    expect(t.getCardDefinition(t.findCardInstanceId(s, "play", "player_one")!).cost).toBe(1); // control: printed ink cost 1
    expect(t.getAvailableInk?.("player_one") ?? t.asPlayerOne().getAvailableInk("player_one")).toBe(0); // no ink at all, so singing is the only way
    expect(t.asPlayerOne().singSong(song4, s).success).toBe(false); // 4 > 3
    expect(t.asPlayerOne().isExerted(s)).toBe(false);
    expect(t.asPlayerOne().singSong(song3, s)).toBeSuccessfulCommand();
    expect(t.asPlayerOne().getCardZone(song3)).toBe("discard");
    expect(t.asPlayerOne().isExerted(s)).toBe(true);
  });
  it("a cost-2 song is also singable by Singer 3 (cost N or less)", () => {
    const s = ch("s3b", 1, [singer(3)]);
    const song2 = song(2);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [song2], play: [dry(s)], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().singSong(song2, s)).toBeSuccessfulCommand();
  });
  it("a character WITHOUT Singer and cost 1 cannot sing a cost-3 song (control)", () => {
    const plain = ch("plain", 1);
    const song3 = song(3);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [song3], play: [dry(plain)], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().singSong(song3, plain).success).toBe(false);
  });
  it("'can't sing' blocks singing, but the same Singer without the restriction sings", () => {
    const blocked = ch("blocked", 1, [singer(3), cantSing]);
    const free = ch("free", 1, [singer(3)]);
    const song3 = song(3);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [song3], play: [dry(blocked), dry(free)], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().singSong(song3, blocked).success).toBe(false);
    expect(t.asPlayerOne().isExerted(blocked)).toBe(false);
    expect(t.asPlayerOne().singSong(song3, free)).toBeSuccessfulCommand();
  });
});

describe("Sing Together", () => {
  it("mixed singers: Singer 4 (cost 1) + plain cost 2 = 6 meets Sing Together 6; 5 does not", () => {
    const s4 = ch("t-s4", 1, [singer(4)]);
    const plain2 = ch("t-p2", 2);
    const plain1 = ch("t-p1", 1);
    const st6a = song(6, [singTogether(6)]);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [st6a], play: [dry(s4), dry(plain2), dry(plain1)], inkwell: 0, deck: 3 });
    // 4 (Singer) + 1 = 5 < 6 -> refused (control for the threshold)
    expect(t.asPlayerOne().playSongTogether(st6a, [s4, plain1]).success).toBe(false);
    expect(t.asPlayerOne().isExerted(s4)).toBe(false);
    // plain 2 + plain 1 = 3 < 6 -> refused (control: Singer value is what makes the difference)
    expect(t.asPlayerOne().playSongTogether(st6a, [plain2, plain1]).success).toBe(false);
    // 4 + 2 = 6 -> accepted
    expect(t.asPlayerOne().playSongTogether(st6a, [s4, plain2])).toBeSuccessfulCommand();
    expect(t.asPlayerOne().getCardZone(st6a)).toBe("discard");
    expect(t.asPlayerOne().isExerted(s4)).toBe(true);
    expect(t.asPlayerOne().isExerted(plain2)).toBe(true);
    expect(t.asPlayerOne().isExerted(plain1)).toBe(false);
  });
  it("two Singers: Singer 3 (cost 1 -> 3) + Singer 2 (cost 2 -> 2) sum to 5 for Sing Together 5", () => {
    const sa = ch("t2-a", 1, [singer(3)]);
    const sb = ch("t2-b", 2, [singer(2)]);
    const st5 = song(5, [singTogether(5)]);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [st5], play: [dry(sa), dry(sb)], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().playSongTogether(st5, [sa, sb])).toBeSuccessfulCommand();
  });
  it("a character that can't sing cannot join Sing Together", () => {
    const blocked = ch("t3-b", 3, [cantSing]);
    const ok = ch("t3-o", 3);
    const ok2 = ch("t3-o2", 3);
    const st6 = song(6, [singTogether(6)]);
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [st6], play: [dry(blocked), dry(ok), dry(ok2)], inkwell: 0, deck: 3 });
    expect(t.asPlayerOne().playSongTogether(st6, [blocked, ok]).success).toBe(false); // 3 + 3 = 6 but one can't sing
    expect(t.asPlayerOne().isExerted(blocked)).toBe(false);
    expect(t.asPlayerOne().isExerted(ok)).toBe(false);
    expect(t.asPlayerOne().playSongTogether(st6, [ok, ok2])).toBeSuccessfulCommand(); // control: same total works with able singers
  });
});
