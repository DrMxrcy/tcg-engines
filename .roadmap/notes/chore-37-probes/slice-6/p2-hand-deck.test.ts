import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { aladdinGenieMischievousPals } from "../013/characters/059-aladdin-genie-mischievous-pals";
import { genieWonderfulTrickster } from "../006/characters/061-genie-wonderful-trickster";
import { theFamilyScattered } from "../012/actions/097-the-family-scattered";
import { underTheSea } from "../009/actions/097-under-the-sea";
import { itMeansNoWorries } from "../008/actions/042-it-means-no-worries";

const mk = (id: string, cost = 1, extra: Partial<Parameters<typeof createMockCharacter>[0]> = {}) =>
  createMockCharacter({ id: "p2-" + id, name: "Probe " + id, cost, ...extra });
const h1 = mk("h1");
const h2 = mk("h2");
const h3 = mk("h3");

describe("Aladdin & Genie - Mischievous Pals / SLEIGHT OF HAND", () => {
  it("put 2 hand cards on the deck bottom -> draw 3 (that number + 1)", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [aladdinGenieMischievousPals, h1, h2, h3],
      inkwell: aladdinGenieMischievousPals.cost,
      deck: 10,
    });
    expect(e.asPlayerOne().playCard(aladdinGenieMischievousPals)).toBeSuccessfulCommand();
    const r = e.asPlayerOne().resolvePendingByCard(aladdinGenieMischievousPals, {
      resolveOptional: true,
      targets: [h1, h2],
    });
    expect(r).toBeSuccessfulCommand();
    // an ordering prompt may follow ("in any order")
    for (let i = 0; i < 3 && e.asPlayerOne().getPendingEffects().length > 0; i++) {
      e.asPlayerOne().resolveNextPending({ targets: [h1, h2] });
    }
    const hand = e.getCardInstanceIdsInZone("hand", "player_one");
    const deck = e.getCardInstanceIdsInZone("deck", "player_one");
    const id = (c: Parameters<typeof e.findCardInstanceId>[0], z: string) => e.findCardInstanceId(c, z, "player_one");
    expect(deck.slice(0, 2).sort()).toEqual([id(h1, "deck"), id(h2, "deck")].sort());
    // hand: h3 + 3 drawn = 4
    expect(hand.length).toBe(4);
    expect(hand).toContain(id(h3, "hand"));
  });
});

describe("Genie - Wonderful Trickster / FORBIDDEN TREASURE", () => {
  it("at the end of your turn all cards in hand go on the bottom of the deck", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [h1, h2, h3],
      play: [genieWonderfulTrickster],
      deck: 10,
    });
    const deckBefore = e.getCardInstanceIdsInZone("deck", "player_one").length;
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    for (let i = 0; i < 4 && e.asPlayerOne().getBagCount() > 0; i++) {
      e.asPlayerOne().resolveNextBag();
    }
    expect(e.getCardInstanceIdsInZone("hand", "player_one").length).toBe(0);
    expect(e.getCardInstanceIdsInZone("deck", "player_one").length).toBe(deckBefore + 3);
  });
});

describe("The Family Scattered / action", () => {
  it("opponent returns one chosen character to hand, one to deck bottom, one to deck top", () => {
    const a = mk("fa", 2), b = mk("fb", 2), c = mk("fc", 2), x = mk("fx", 2);
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [theFamilyScattered], inkwell: theFamilyScattered.cost, deck: 5 },
      { play: [a, b, c, x], deck: 5 },
    );
    expect(e.asPlayerOne().playCard(theFamilyScattered)).toBeSuccessfulCommand();
    const p2 = e.asPlayerTwo();
    const pending = () => p2.getPendingEffects().length + p2.getBagCount();
    const picks = [a, b, c];
    let n = 0;
    while (pending() > 0 && n < 6) {
      const r1 = p2.resolveNextPending({ targets: [picks[Math.min(n, 2)]!] });
      if (!r1.success) e.asPlayerOne().resolveNextBag({ targets: [picks[Math.min(n, 2)]!] });
      n++;
    }
    const z = (c2: typeof a) => e.asPlayerTwo().getCardZone(c2);
    expect(z(a)).toBe("hand");
    expect(z(x)).toBe("play");
    const deck = e.getCardInstanceIdsInZone("deck", "player_two");
    // deck zone array: index 0 = bottom, last index = top
    expect(deck[deck.length - 1]).toBe(e.findCardInstanceId(c, "deck", "player_two"));
    expect(deck[0]).toBe(e.findCardInstanceId(b, "deck", "player_two"));
  });
});

describe("Under the Sea / ACTION", () => {
  it("puts all opposing characters with 2 {S} or less on the bottom of their decks; others stay", () => {
    const weak1 = mk("w1", 2, { strength: 2 });
    const weak2 = mk("w2", 2, { strength: 0 });
    const strong = mk("st", 2, { strength: 3 });
    const mine = mk("mine", 2, { strength: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [underTheSea], play: [mine], inkwell: underTheSea.cost, deck: 5 },
      { play: [weak1, weak2, strong], deck: 5 },
    );
    expect(e.asPlayerOne().playCard(underTheSea)).toBeSuccessfulCommand();
    for (let i = 0; i < 4 && (e.asPlayerOne().getPendingEffects().length > 0 || e.asPlayerOne().getBagCount() > 0); i++) {
      const r = e.asPlayerOne().resolveNextPending({ targets: [weak1, weak2] });
      if (!r.success) e.asPlayerOne().resolveNextBag({ targets: [weak1, weak2] });
    }
    expect(e.asPlayerTwo().getCardZone(weak1)).toBe("deck");
    expect(e.asPlayerTwo().getCardZone(weak2)).toBe("deck");
    expect(e.asPlayerTwo().getCardZone(strong)).toBe("play");
    expect(e.asPlayerOne().getCardZone(mine)).toBe("play");
    const deck = e.getCardInstanceIdsInZone("deck", "player_two");
    expect(deck.slice(0, 2).sort()).toEqual(
      [e.findCardInstanceId(weak1, "deck", "player_two"), e.findCardInstanceId(weak2, "deck", "player_two")].sort(),
    );
  });
});

describe("It Means No Worries / action", () => {
  it("returns up to 3 character cards from discard to hand; next character costs 2 less", () => {
    const d1 = mk("d1", 3), d2 = mk("d2", 3), d3 = mk("d3", 3), d4 = mk("d4", 3);
    const next = mk("next", 3);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [itMeansNoWorries, next],
      discard: [d1, d2, d3, d4],
      inkwell: itMeansNoWorries.cost + 1,
      deck: 5,
    });
    expect(e.asPlayerOne().playCard(itMeansNoWorries)).toBeSuccessfulCommand();
    for (let i = 0; i < 4 && (e.asPlayerOne().getPendingEffects().length > 0 || e.asPlayerOne().getBagCount() > 0); i++) {
      const r = e.asPlayerOne().resolveNextPending({ targets: [d1, d2, d3] });
      if (!r.success) e.asPlayerOne().resolveNextBag({ targets: [d1, d2, d3] });
    }
    expect(e.asPlayerOne().getCardZone(d1)).toBe("hand");
    expect(e.asPlayerOne().getCardZone(d2)).toBe("hand");
    expect(e.asPlayerOne().getCardZone(d3)).toBe("hand");
    expect(e.asPlayerOne().getCardZone(d4)).toBe("discard");
    // 1 ink left; next costs 3 - 2 = 1
    expect(e.asPlayerOne().playCard(next)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(next)).toBe("play");
  });
});
