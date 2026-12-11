import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, createMockAction, createMockCharacter, createMockSong } from "@tcg/lorcana-engine/testing";
import { hctorRiveraWorldwideSensation } from "../../014/characters/106-hector-rivera-worldwide-sensation";
import { woodyJungleGuide } from "../../012/characters/015-woody-jungle-guide";
import { woodyHelpingAFriend } from "../../013/characters/001-woody-helping-a-friend";
import { lyleTiberiusRourkeCrystallizedCommander } from "../../012/characters/103-lyle-tiberius-rourke-crystallized-commander";

const song = createMockSong({ id: "b35-song", name: "Song X", cost: 2, text: "A song." });
const filler1 = createMockCharacter({ id: "b35-f1", name: "F1", cost: 5 });
const filler2 = createMockCharacter({ id: "b35-f2", name: "F2", cost: 5 });
const cheapDrawn = createMockCharacter({ id: "b35-cheapdrawn", name: "CheapDrawn", cost: 1 });
const cheapHand = createMockCharacter({ id: "b35-cheaphand", name: "CheapHand", cost: 2 });
const cheapDiscard = createMockCharacter({ id: "b35-cheapdiscard", name: "CheapDiscard", cost: 2 });
const toy = createMockCharacter({ id: "b35-toy", name: "Toy", cost: 2, classifications: ["Storyborn", "Toy"] });
const act3 = createMockAction({ id: "b35-act3", name: "Act3", cost: 3 });
const act6 = createMockAction({ id: "b35-act6", name: "Act6", cost: 6 });

describe("BUG-32 Hector", () => {
  it("quest look offers the song among top 3", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: hctorRiveraWorldwideSensation, isDrying: false }], deck: [filler1, song, filler2] },
    );
    expect(g.asPlayerOne().quest(hctorRiveraWorldwideSensation)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getBagCount()).toBe(1);
    const be = g.asPlayerOne().getBagEffects()[0];
    console.log("hector bag ctx", JSON.stringify(be?.selectionContext)?.slice(0, 700));
    const pend = g.asPlayerOne().getPendingEffects();
    console.log("hector pending", pend.length, JSON.stringify(pend[0]?.selectionContext)?.slice(0, 900));
    const songId = g.findCardInstanceId(song, "deck", PLAYER_ONE);
    const ctx: any = pend[0]?.selectionContext ?? be?.selectionContext;
    expect(JSON.stringify(ctx)).toContain(songId);
    expect(g.asPlayerOne().resolvePendingByCard(hctorRiveraWorldwideSensation, { destinations: [{ zone: "hand", cards: [song] }, { zone: "discard", cards: [filler1, filler2] }] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(song)).toBe("hand");
  });
  it("bot takes the song", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: hctorRiveraWorldwideSensation, isDrying: false }], deck: [filler1, song, filler2] },
    );
    expect(g.asPlayerOne().quest(hctorRiveraWorldwideSensation)).toBeSuccessfulCommand();
    const r: any = g.asServer().takeAutomatedActionForCurrentActor({});
    console.log("hector bot", JSON.stringify({ fb: r.fallbackTaken, ok: r.finalResult?.success, err: r.finalResult?.error }), g.asPlayerOne().getCardZone(song));
    expect(g.asPlayerOne().getCardZone(song)).toBe("hand");
  });
});

describe("BUG-35 Woody Jungle Guide", () => {
  it("may play the drawn card (cost<=2) for free", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: woodyJungleGuide, isDrying: false }], hand: [], deck: [filler1, cheapDrawn] },
      { deck: 3 },
    );
    expect(g.asPlayerOne().quest(woodyJungleGuide)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().resolvePendingByCard(woodyJungleGuide, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(cheapDrawn)).toBe("hand"); // control: drawn
    const pend = g.asPlayerOne().getPendingEffects();
    console.log("woody pending", pend.length, JSON.stringify(pend[0]?.selectionContext)?.slice(0, 600));
    const drawnId = g.findCardInstanceId(cheapDrawn, "hand", PLAYER_ONE);
    expect(JSON.stringify(pend[0]?.selectionContext)).toContain(drawnId);
    expect(g.asPlayerOne().resolveNextPending({ targets: [cheapDrawn] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(cheapDrawn)).toBe("play");
  });
});

describe("BUG-35 Woody Helping a Friend", () => {
  it("with another Toy: both effects offered and resolve", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [woodyHelpingAFriend, cheapHand], play: [toy], discard: [cheapDiscard], inkwell: woodyHelpingAFriend.cost, deck: 3 },
      { deck: 3 },
    );
    expect(g.asPlayerOne().playCard(woodyHelpingAFriend)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().resolvePendingByCard(woodyHelpingAFriend, { resolveOptional: true })).toBeSuccessfulCommand();
    let pend = g.asPlayerOne().getPendingEffects();
    console.log("woody1 p1", pend.length, JSON.stringify(pend[0]?.selectionContext)?.slice(0, 500));
    expect(pend.length).toBeGreaterThan(0);
    expect(g.asPlayerOne().resolveNextPending({ targets: [cheapDiscard] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(cheapDiscard)).toBe("hand");
    pend = g.asPlayerOne().getPendingEffects();
    console.log("woody1 p2", pend.length, JSON.stringify(pend[0]?.selectionContext)?.slice(0, 500));
    if (pend.length === 0) { console.log("bag", g.asPlayerOne().getBagCount()); }
    expect(g.asPlayerOne().resolvePendingByCard(woodyHelpingAFriend, { resolveOptional: true, targets: [cheapHand] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(cheapHand)).toBe("play");
  });
});

describe("BUG-35 Lyle", () => {
  it("may return a milled action cost<=4", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [lyleTiberiusRourkeCrystallizedCommander], inkwell: lyleTiberiusRourkeCrystallizedCommander.cost, deck: [filler1, act3, filler2] , discard: [act6] },
      { deck: 3 },
    );
    expect(g.asPlayerOne().playCard(lyleTiberiusRourkeCrystallizedCommander)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().resolvePendingByCard(lyleTiberiusRourkeCrystallizedCommander, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(act3)).toBe("discard"); // control: milled
    const pend = g.asPlayerOne().getPendingEffects();
    console.log("lyle pending", pend.length, JSON.stringify(pend[0]?.selectionContext)?.slice(0, 600));
    const id3 = g.findCardInstanceId(act3, "discard", PLAYER_ONE);
    expect(JSON.stringify(pend[0]?.selectionContext)).toContain(id3);
    expect(g.asPlayerOne().resolveNextPending({ targets: [act3] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(act3)).toBe("hand");
  });
});
