import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { shereKhanFearsomeTiger } from "../../010/characters/088-shere-khan-fearsome-tiger";
import { magicalHunnyStaff } from "../../013/items/071-magical-hunny-staff";
import { annaTrustingSister } from "../../008/characters/157-anna-trusting-sister";
import { mickeyMouseMusketeerCaptain } from "../../004/characters/016-mickey-mouse-musketeer-captain";
import { brunoMadrigalOutOfTheShadows } from "../../004/characters/038-bruno-madrigal-out-of-the-shadows";
import { bodyguard } from "../../../helpers/abilities/bodyguard";

const L = (...a: unknown[]) => console.log("X10", ...a);

// ---------- 1. Shere Khan: "another chosen character" (CR 6.1.6: "another" = a card the ability does not originate from) ----------
describe("X10-1 Shere Khan ON THE HUNT: 'another chosen character' excludes Shere Khan", () => {
  const damaged = createMockCharacter({ id: "x10-sk-dmg", name: "Damaged Opp", cost: 1, strength: 1, willpower: 5 });
  const other = createMockCharacter({ id: "x10-sk-other", name: "Other Opp", cost: 1, strength: 1, willpower: 5 });
  it("Shere Khan is not among the candidates of the second (optional) choice", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: shereKhanFearsomeTiger, isDrying: false }], deck: 3 },
      { play: [{ card: damaged, damage: 1 }, other], deck: 3 },
    );
    expect(g.asPlayerOne().quest(shereKhanFearsomeTiger)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getBagCount()).toBe(1); // control: trigger queued
    expect(g.asPlayerOne().resolvePendingByCard(shereKhanFearsomeTiger, { targets: [damaged] })).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getCardZone(damaged)).toBe("discard"); // control: step 1 banished
    const nid = g.findCardInstanceId(shereKhanFearsomeTiger, "play", PLAYER_ONE);
    const otherId = g.findCardInstanceId(other, "play", "player_two");
    let pend: any[] = g.asPlayerOne().getPendingEffects();
    L("SK pending after step1", pend.length, JSON.stringify(pend[0]?.selectionContext ?? pend[0]).slice(0, 400));
    // accept the optional "may" without choosing a target yet, so the selection prompt appears
    const r = g.asPlayerOne().resolveNextPending({ resolveOptional: true });
    L("SK accept", JSON.stringify(r));
    pend = g.asPlayerOne().getPendingEffects();
    const cands: string[] | undefined = pend[0]?.selectionContext?.cardCandidateIds;
    L("SK candidates", JSON.stringify(cands), "sheretKhanId", nid, "otherId", otherId);
    expect(cands?.length).toBeGreaterThan(0); // control: a selection prompt exists
    expect(cands).toContain(otherId); // control: the other character is a legal candidate
    expect(cands).not.toContain(nid);
  });
});

// CR 6.1.13 / 3.2.1.3: "until the start of your next turn" ends at the start of your next turn (Ready step); CR 6.1.4 "may": the player can choose not to have the effect happen.
// ---------- 2. Magical Hunny Staff duration ----------
describe("X10-2 Magical Hunny Staff GIFT OF THE HIVE: Hunny lasts until the start of your next turn", () => {
  const tgt = createMockCharacter({ id: "x10-hs-tgt", name: "Gift Target", cost: 2, classifications: ["Storyborn", "Hero"] });
  const hasHunny = (g: any) => !!g.getCard(tgt).classifications?.includes("Hunny");
  it("gained now, kept through opponent's turn, lost at start of your next turn", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ inkwell: 1, play: [magicalHunnyStaff, tgt], deck: 5 }, { deck: 5 });
    expect(hasHunny(g)).toBe(false); // control: no Hunny before
    expect(g.asPlayerOne().activateAbility(magicalHunnyStaff, { ability: "GIFT OF THE HIVE", targets: [tgt] })).toBeSuccessfulCommand();
    expect(hasHunny(g)).toBe(true); // control: granted
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.getActivePlayer()).toBe("player_two"); // control: opponent's turn
    L("HS during opp turn: hunny", hasHunny(g));
    expect(hasHunny(g)).toBe(true); // lower bound: persists through the opponent's turn
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(g.getActivePlayer()).toBe("player_one"); // control: my next turn started
    L("HS at start of my next turn: hunny", hasHunny(g));
    expect(hasHunny(g)).toBe(false); // upper bound: gone at the start of my next turn
  });
});

// ---------- 3. Anna ----------
describe("X10-3 Anna Trusting Sister WE CAN DO THIS TOGETHER: 'you may' put top card into inkwell", () => {
  const elsa = createMockCharacter({ id: "x10-anna-elsa", name: "Elsa", cost: 1 });
  const mk = () => LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [annaTrustingSister], play: [elsa], inkwell: annaTrustingSister.cost, deck: 5 }, { deck: 3 });
  it("CONTROL: accepting puts one card into the inkwell", () => {
    const g = mk();
    const before = g.asPlayerOne().getZonesCardCount();
    expect(g.asPlayerOne().playCard(annaTrustingSister)).toBeSuccessfulCommand();
    L("ANNA after play bag", g.asPlayerOne().getBagCount(), "pend", g.asPlayerOne().getPendingEffects().length, JSON.stringify(g.asPlayerOne().getZonesCardCount()), "before", JSON.stringify(before));
    g.asPlayerOne().resolveAllBagEffects?.();
    const after = g.asPlayerOne().getZonesCardCount();
    L("ANNA accept-all counts", JSON.stringify(after));
    expect(after.inkwell).toBe(before.inkwell + 1);
  });
  it("the player can decline: inkwell unchanged and deck unchanged", () => {
    const g = mk();
    const before = g.asPlayerOne().getZonesCardCount();
    expect(g.asPlayerOne().playCard(annaTrustingSister)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(annaTrustingSister)).toBe("play"); // control
    const queued = g.asPlayerOne().getBagCount() + g.asPlayerOne().getPendingEffects().length;
    L("ANNA queued prompts", queued);
    expect(queued).toBeGreaterThan(0); // there is something the player can answer
    const r = g.asPlayerOne().resolveNextBag({ resolveOptional: false });
    L("ANNA decline", JSON.stringify(r));
    const after = g.asPlayerOne().getZonesCardCount();
    L("ANNA counts after decline", JSON.stringify(after));
    expect(after.inkwell).toBe(before.inkwell);
    expect(after.deck).toBe(before.deck);
  });
});

describe("X10-3c CONTROL: the same effect wrapped in optional IS declinable in this harness", () => {
  const optAnna = createMockCharacter({
    id: "x10-opt-anna", name: "OptAnna", cost: 1,
    abilities: [{
      id: "x10-opt-1", name: "OPT", type: "triggered", trigger: { event: "play", on: "SELF", timing: "when" },
      effect: { type: "optional", chooser: "CONTROLLER", effect: { exerted: true, facedown: true, source: "top-of-deck", target: "CONTROLLER", type: "put-into-inkwell" } },
      text: "OPT When you play this character, you may put the top card of your deck into your inkwell facedown and exerted.",
    }] as any,
  });
  it("wrapped-in-optional: a prompt exists and declining leaves the inkwell unchanged", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [optAnna], inkwell: 1, deck: 5 }, { deck: 3 });
    const before = g.asPlayerOne().getZonesCardCount();
    expect(g.asPlayerOne().playCard(optAnna)).toBeSuccessfulCommand();
    const queued = g.asPlayerOne().getBagCount() + g.asPlayerOne().getPendingEffects().length;
    L("OPTCONTROL queued", queued);
    expect(queued).toBeGreaterThan(0);
    expect(g.asPlayerOne().resolveNextBag({ resolveOptional: false })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getZonesCardCount().inkwell).toBe(before.inkwell - 0);
  });
});

// ---------- 4. Mickey Musketeer Captain ----------
describe("X10-4 Mickey Musketeer Captain MUSKETEERS UNITED: 'you may draw'", () => {
  const mickeyBase = createMockCharacter({ id: "x10-mk-base", name: "Mickey Mouse", cost: 2 });
  const guard = createMockCharacter({ id: "x10-mk-guard", name: "Guard", cost: 1, abilities: [bodyguard] as any });
  const mk = () => LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [mickeyMouseMusketeerCaptain], play: [{ card: mickeyBase, isDrying: false }, guard], inkwell: 5, deck: 6 }, { deck: 3 });
  const shiftIn = (g: any) => {
    const target = g.findCardInstanceId(mickeyBase, "play", PLAYER_ONE);
    return g.asPlayerOne().playCard(mickeyMouseMusketeerCaptain, { cost: { cost: "shift", shiftTarget: target } as any });
  };
  it("CONTROL: accepting draws one per Bodyguard character (Mickey + Guard = 2)", () => {
    const g = mk();
    expect(g.hasKeyword(guard, "Bodyguard")).toBe(true);
    const before = g.asPlayerOne().getZonesCardCount().hand;
    expect(shiftIn(g)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(mickeyMouseMusketeerCaptain)).toBe("play");
    L("MICKEY after shift bag", g.asPlayerOne().getBagCount(), "pend", g.asPlayerOne().getPendingEffects().length, "hand", g.asPlayerOne().getZonesCardCount().hand, "before", before);
    g.asPlayerOne().resolveAllBagEffects?.();
    L("MICKEY hand after accept-all", g.asPlayerOne().getZonesCardCount().hand);
    expect(g.asPlayerOne().getZonesCardCount().hand).toBe(before - 1 + 2); // Mickey left hand, drew 2
  });
  it("the player can decline: no card drawn", () => {
    const g = mk();
    expect(shiftIn(g)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(mickeyMouseMusketeerCaptain)).toBe("play"); // control
    const handAfterPlay = g.asPlayerOne().getZonesCardCount().hand;
    const queued = g.asPlayerOne().getBagCount() + g.asPlayerOne().getPendingEffects().length;
    L("MICKEY queued", queued, "handAfterPlay", handAfterPlay);
    expect(queued).toBeGreaterThan(0);
    const r = g.asPlayerOne().resolveNextBag({ resolveOptional: false });
    L("MICKEY decline", JSON.stringify(r));
    expect(g.asPlayerOne().getZonesCardCount().hand).toBe(0); // Mickey left the hand, nothing drawn
  });
});

// CR 6.1.4 (may), CR 1.8-ish banish in challenge; CR 6.1.4 example "Durable": 'you may return this card to your hand'.
// ---------- 5. Bruno ----------
describe("X10-5 Bruno Out of the Shadows: granted 'you may return this card to your hand'", () => {
  const ally = createMockCharacter({ id: "x10-br-ally", name: "Ally", cost: 2, strength: 1, willpower: 2 });
  const big = createMockCharacter({ id: "x10-br-big", name: "Big Opp", cost: 3, strength: 5, willpower: 6 });
  const mk = () => LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [brunoMadrigalOutOfTheShadows], play: [{ card: ally, isDrying: false }], inkwell: brunoMadrigalOutOfTheShadows.cost, deck: 3 },
    { play: [{ card: big, exerted: true }], deck: 3 });
  const grant = (g: any) => {
    expect(g.asPlayerOne().playCard(brunoMadrigalOutOfTheShadows)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().resolvePendingByCard(brunoMadrigalOutOfTheShadows, { targets: [ally] })).toBeSuccessfulCommand();
    expect(g.hasGrantedAbility(ally, "may-return-to-hand-when-banished")).toBe(true); // control
  };
  it("CONTROL: banished in a challenge -> card is in hand", () => {
    const g = mk(); grant(g);
    expect(g.asPlayerOne().challenge(ally, big)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(ally)).toBe("discard"); // the "may" waits for the answer
    expect(g.asPlayerOne().getBagCount()).toBe(1);
    expect(g.asPlayerOne().resolvePendingByCard(ally, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(ally)).toBe("hand");
  });
  it("the return is optional: a prompt exists and declining leaves the card in the discard", () => {
    const g = mk(); grant(g);
    expect(g.asPlayerOne().getBagCount()).toBe(0); // control
    expect(g.asPlayerOne().challenge(ally, big)).toBeSuccessfulCommand();
    L("BRUNO zone right after challenge", g.asPlayerOne().getCardZone(ally), "bag", g.asPlayerOne().getBagCount());
    expect(g.asPlayerOne().getCardZone(ally)).toBe("discard");
    expect(g.asPlayerOne().getBagCount()).toBe(1); // the optional prompt exists
    expect(g.asPlayerOne().resolvePendingByCard(ally, { resolveOptional: false })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getBagCount()).toBe(0);
    expect(g.asPlayerOne().getCardZone(ally)).toBe("discard");
  });
});
