
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockAction } from "@tcg/lorcana-engine/testing";
import { almaMadrigalFamilyMatriarch } from "../../004/characters/002-alma-madrigal-family-matriarch";
import { calhounCourageousRescuer } from "../../007/characters/026-calhoun-courageous-rescuer";
import { kingCandyRoyalRacer } from "../../007/characters/020-king-candy-royal-racer";
import { rollyChubbyPuppy } from "../../008/characters/026-rolly-chubby-puppy";

const madrigal = createMockCharacter({ id: "k5-mad", name: "MadrigalMock", cost: 1, classifications: ["Storyborn", "Madrigal"] });
const madrigal2 = createMockCharacter({ id: "k5-mad2", name: "MadrigalMock2", cost: 1, classifications: ["Storyborn", "Madrigal"] });
const nonMad1 = createMockCharacter({ id: "k5-non1", name: "NonMad1", cost: 1 });
const nonMad2 = createMockCharacter({ id: "k5-non2", name: "NonMad2", cost: 1 });
const racer = createMockCharacter({ id: "k6-racer", name: "RacerMock", cost: 1, classifications: ["Storyborn", "Racer"] });
const nonRacer = createMockCharacter({ id: "k6-non", name: "NonRacerMock", cost: 1 });
const oppTarget = createMockCharacter({ id: "k6-opp", name: "OppTarget", cost: 1, strength: 1, willpower: 5 });
const oppA = createMockCharacter({ id: "k9-oppa", name: "OppA", cost: 1, strength: 5, willpower: 5 });
const oppB = createMockCharacter({ id: "k9-oppb", name: "OppB", cost: 1, strength: 1, willpower: 5 });
const weakRacer = createMockCharacter({ id: "k9-racer", name: "WeakRacer", cost: 1, strength: 1, willpower: 1, classifications: ["Storyborn", "Racer"] });
const actionCard = createMockAction({ id: "k10-act", name: "ActionMock", cost: 1 });
const charCard = createMockCharacter({ id: "k10-char", name: "CharMock", cost: 1 });

describe("K5 alma", () => {
  // Two Madrigals in the deck so the search needs a choice: with exactly one legal card the engine auto-picks it (as every search does).
  const almaGame = () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [almaMadrigalFamilyMatriarch], inkwell: 3, deck: [nonMad1, madrigal, nonMad2, madrigal2] });
    expect(g.asPlayerOne().playCard(almaMadrigalFamilyMatriarch)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getBagCount()).toBe(1); // control
    expect(g.asPlayerOne().resolvePendingByCard(almaMadrigalFamilyMatriarch, { resolveOptional: true })).toBeSuccessfulCommand();
    return g;
  };
  it("K5a: search prompt only offers Madrigal; chosen goes on top of deck, not hand", () => {
    const g = almaGame();
    const pend: any[] = g.asPlayerOne().getPendingEffects();
    const idOfDeck = (c: any) => g.findCardInstanceId(c, "deck", "player_one");
    const sc = pend[0]?.selectionContext ?? pend[0]?.payload?.selectionContext;
    const cands: string[] = sc?.cardCandidateIds ?? [];
    console.log("K5a candidates", JSON.stringify(cands), "mad/mad2", idOfDeck(madrigal), idOfDeck(madrigal2));
    expect(cands.length).toBeGreaterThan(0); // control: a search prompt exists
    expect([...cands].sort()).toEqual([idOfDeck(madrigal), idOfDeck(madrigal2)].sort());
  });
  it("K5b: choose Madrigal => ends up on top of deck, hand stays empty", () => {
    const g = almaGame();
    const chosenId = g.findCardInstanceId(madrigal, "deck", "player_one");
    expect(g.asPlayerOne().respondWith(madrigal)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(madrigal)).toBe("deck");
    expect(g.getCardInstanceIdsInZone("deck", "player_one").at(-1)).toBe(chosenId); // top of deck after the shuffle
    expect(g.asPlayerOne().getZonesCardCount().hand).toBe(0);
    expect(g.asPlayerOne().getZonesCardCount().deck).toBe(4);
  });
  it("K5c: a non-Madrigal cannot be chosen", () => {
    const g = almaGame();
    const r = g.asPlayerOne().respondWith(nonMad1);
    console.log("K5c respond nonMad", JSON.stringify(r), "zone", g.asPlayerOne().getCardZone(nonMad1));
    expect(g.asPlayerOne().getCardZone(nonMad1)).not.toBe("hand");
    expect(g.asPlayerOne().getZonesCardCount().hand).toBe(0);
  });
});

describe("K6 calhoun", () => {
  function game() {
    return LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [calhounCourageousRescuer], discard: [racer, nonRacer], deck: 3 },
      { play: [{ card: oppTarget, exerted: true }], deck: 3 },
    );
  }
  it("K6a: non-Racer in discard is not returnable (only racer is)", () => {
    const g = game();
    expect(g.asPlayerOne().challenge(calhounCourageousRescuer, oppTarget)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(racer)).toBe("discard"); // control
    expect(g.asPlayerOne().getBagCount()).toBe(1); // control
    const bag = g.asPlayerOne().getBagEffects();
    const r = g.asPlayerOne().resolveNextBag({ resolveOptional: true, targets: [nonRacer] });
    console.log("K6a result", JSON.stringify(r), "zones racer/non", g.asPlayerOne().getCardZone(racer), g.asPlayerOne().getCardZone(nonRacer), "bag", g.asPlayerOne().getBagCount(), "pend", JSON.stringify(g.asPlayerOne().getPendingEffects().map((p: any) => p.selectionContext?.cardCandidateIds)));
    expect(g.asPlayerOne().getCardZone(nonRacer)).toBe("discard");
  });
  it("K6b: no Racer in discard => nothing returns", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [calhounCourageousRescuer], discard: [nonRacer], deck: 3 },
      { play: [{ card: oppTarget, exerted: true }], deck: 3 },
    );
    expect(g.asPlayerOne().challenge(calhounCourageousRescuer, oppTarget)).toBeSuccessfulCommand();
    const r = g.asPlayerOne().resolveNextBag({ resolveOptional: true, targets: [nonRacer] });
    console.log("K6b result", JSON.stringify(r), "zone", g.asPlayerOne().getCardZone(nonRacer));
    expect(g.asPlayerOne().getCardZone(nonRacer)).toBe("discard");
  });
});

describe("K9 king candy", () => {
  it("K9: opponent cannot decline the banish", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [kingCandyRoyalRacer, { card: weakRacer, exerted: true }], deck: 3 },
      { play: [oppA, oppB], deck: 3 },
    );
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().challenge(oppA, weakRacer)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(weakRacer)).toBe("discard"); // control: racer banished
    expect(g.asPlayerOne().getBagEffects().length).toBe(1); // control: trigger queued
    const r1 = g.asPlayerOne().resolveNextBag({});
    const pend: any[] = g.asPlayerTwo().getPendingEffects();
    console.log("K9 bag resolve", JSON.stringify(r1), "pendP2", JSON.stringify(pend.map((p) => [p.type, p.selectionContext?.kind, p.selectionContext?.cardCandidateIds])));
    expect(pend.length).toBe(1); // control: opponent is prompted
    // The banish is mandatory (a target selection, not a "may"): declining is refused and the choice stays pending.
    const r2 = g.asPlayerTwo().resolveNextPending({ resolveOptional: false });
    console.log("K9 decline", JSON.stringify(r2), "oppA/oppB zones", g.asPlayerTwo().getCardZone(oppA), g.asPlayerTwo().getCardZone(oppB));
    expect(r2.success).toBe(false);
    expect(g.asPlayerTwo().getPendingEffects().length).toBe(1);
    expect(g.asPlayerTwo().getCardZone(oppA)).toBe("play");
    expect(g.asPlayerTwo().getCardZone(oppB)).toBe("play");
    // Resolving it with a chosen target banishes exactly that character.
    expect(g.asPlayerTwo().resolveNextPending({ targets: [oppB] })).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getCardZone(oppB)).toBe("discard");
    expect(g.asPlayerTwo().getCardZone(oppA)).toBe("play");
  });
});

describe("K10 rolly", () => {
  it("K10: only a character card can go to the inkwell", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [rollyChubbyPuppy], inkwell: 4, discard: [actionCard, charCard], deck: 3 });
    expect(g.asPlayerOne().playCard(rollyChubbyPuppy)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(rollyChubbyPuppy)).toBe("play"); // control
    expect(g.asPlayerOne().getBagCount()).toBe(1);
    const r = g.asPlayerOne().resolvePendingByCard(rollyChubbyPuppy, { resolveOptional: true, targets: [actionCard] });
    console.log("K10 result", JSON.stringify(r), "action zone", g.asPlayerOne().getCardZone(actionCard), "char zone", g.asPlayerOne().getCardZone(charCard), "pend", JSON.stringify(g.asPlayerOne().getPendingEffects().map((p: any) => p.selectionContext)).slice(0, 800));
    expect(g.asPlayerOne().getCardZone(actionCard)).toBe("discard");
  });
});
