import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import { theQueenFairestOfAll } from "../005/characters/144-the-queen-fairest-of-all";
import { theQueenEvilRuler } from "../012/characters/075-the-queen-evil-ruler";
import { mickeyMouseStalwartExplorer } from "../003/characters/181-mickey-mouse-stalwart-explorer";
import { donaldDuckNotAgain } from "../002/characters/106-donald-duck-not-again";
import { minnieMouseDaringDefender } from "../008/characters/006-minnie-mouse-daring-defender";
import { theDodoOutlandishStoryteller } from "../008/characters/126-the-dodo-outlandish-storyteller";
import { trampStreetsmartDog } from "../007/characters/010-tramp-street-smart-dog";
import { rememberMe } from "../014/actions/029-remember-me";
import { clawhauserSafetyOfficer } from "../014/characters/015-clawhauser-safety-officer";
import { escapePlan } from "../012/actions/164-escape-plan";
import { rapunzelFlynnRiderUnlikelyPair } from "../013/characters/100-rapunzel-flynn-rider-unlikely-pair";
import { iWillFindMyWay } from "../003/actions/095-i-will-find-my-way";
import { madamMimHummingbird } from "../013/characters/086-madam-mim-hummingbird";
import { tugofwar } from "../005/actions/196-tug-of-war";
import { digALittleDeeper } from "../009/actions/166-dig-a-little-deeper";
import { neverTooFarApart } from "../014/actions/028-never-too-far-apart";
import { jollyRogerHooksShip } from "../003/locations/135-jolly-roger-hooks-ship";
import { pizzaPlanetSpaceport } from "../012/locations/102-pizza-planet-spaceport";
import { rlsLegacySolarGalleon } from "../003/locations/136-rls-legacy-solar-galleon";
import { sherwoodForestOutlawHideaway } from "../005/locations/101-sherwood-forest-outlaw-hideaway";
import { theSorcerersTowerWondrousWorkspace } from "../003/locations/068-the-sorcerers-tower-wondrous-workspace";
import { filler, song, item, loc, createMockCharacter } from "./_h";
import { createMockAction } from "@tcg/lorcana-engine/testing";

const E = LorcanaMultiplayerTestEngine;
const kw = (keyword: string, value?: number) => ({ type: "keyword", keyword, text: keyword + (value ? " " + value : ""), ...(value ? { value } : {}) });

describe("moves-a", () => {
  // ---- row 49
  it("MICKEYMOUSESTALWARTEXPLORER|LETSTAKEALOOK: +1 S for each location YOU have in play", () => {
    const e = E.createWithFixture({ play: [mickeyMouseStalwartExplorer, loc("sl1"), loc("sl2")] }, { play: [loc("sl3")] });
    expect(e.asPlayerOne().getCardStrength(mickeyMouseStalwartExplorer)).toBe(mickeyMouseStalwartExplorer.strength + 2);
    const none = E.createWithFixture({ play: [mickeyMouseStalwartExplorer] }, { play: [loc("sl4")] });
    expect(none.asPlayerOne().getCardStrength(mickeyMouseStalwartExplorer)).toBe(mickeyMouseStalwartExplorer.strength);
  });

  // ---- row 51
  it("THEQUEENFAIRESTOFALL|REFLECTIONSOFVANITY: +1 L for each OTHER character named The Queen you have in play (any version; not opposing)", () => {
    const sameName = createMockCharacter({ id: "p37-tq-mock", name: "The Queen", cost: 1, strength: 1, willpower: 3, lore: 1 } as never);
    const theirs = createMockCharacter({ id: "p37-tq-theirs", name: "The Queen", cost: 1, strength: 1, willpower: 3, lore: 1 } as never);
    const e = E.createWithFixture({ play: [theQueenFairestOfAll, theQueenEvilRuler, sameName, filler("tq-other")] }, { play: [theirs] });
    expect(e.asPlayerOne().getCardLore(theQueenFairestOfAll)).toBe(theQueenFairestOfAll.lore + 2);
    const alone = E.createWithFixture({ play: [theQueenFairestOfAll] });
    expect(alone.asPlayerOne().getCardLore(theQueenFairestOfAll)).toBe(theQueenFairestOfAll.lore);
  });

  // ---- rows 57,58,59
  it("DONALDDUCKNOTAGAIN|PHOOEY: +1 L per damage on him", () => {
    const e = E.createWithFixture({ play: [{ card: donaldDuckNotAgain, damage: 3 }] });
    expect(e.asPlayerOne().getCardLore(donaldDuckNotAgain)).toBe(donaldDuckNotAgain.lore + 3);
    const clean = E.createWithFixture({ play: [donaldDuckNotAgain] });
    expect(clean.asPlayerOne().getCardLore(donaldDuckNotAgain)).toBe(donaldDuckNotAgain.lore);
  });
  it("MINNIEMOUSEDARINGDEFENDER|TRUEVALOR: +1 S per damage on her", () => {
    const e = E.createWithFixture({ play: [{ card: minnieMouseDaringDefender, damage: 4 }] });
    expect(e.asPlayerOne().getCardStrength(minnieMouseDaringDefender)).toBe(4);
    const clean = E.createWithFixture({ play: [minnieMouseDaringDefender] });
    expect(clean.asPlayerOne().getCardStrength(minnieMouseDaringDefender)).toBe(0);
  });
  it("THEDODOOUTLANDISHSTORYTELLER|EXTRAORDINARYSITUATION: +1 S per damage on him", () => {
    const e = E.createWithFixture({ play: [{ card: theDodoOutlandishStoryteller, damage: 4 }] });
    expect(e.asPlayerOne().getCardStrength(theDodoOutlandishStoryteller)).toBe(4);
    const clean = E.createWithFixture({ play: [theDodoOutlandishStoryteller] });
    expect(clean.asPlayerOne().getCardStrength(theDodoOutlandishStoryteller)).toBe(0);
  });

  // ---- row 61
  it("TRAMPSTREETSMARTDOG|NOWITSAPARTY: costs 1 {I} less per character you have in play", () => {
    const three = () => [filler("tr1"), filler("tr2"), filler("tr3")];
    const can = E.createWithFixture({ play: three(), hand: [trampStreetsmartDog], inkwell: 4, deck: 5 });
    expect(can.asPlayerOne().playCard(trampStreetsmartDog)).toBeSuccessfulCommand();
    expect(can.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
    const cannot = E.createWithFixture({ play: three(), hand: [trampStreetsmartDog], inkwell: 3, deck: 5 });
    expect(cannot.asPlayerOne().playCard(trampStreetsmartDog)).not.toBeSuccessfulCommand();
    // opposing characters do not reduce the cost: 1 own character -> cost 6
    const opp5 = E.createWithFixture({ play: [filler("tr4")], hand: [trampStreetsmartDog], inkwell: 5, deck: 5 }, { play: [filler("tr5"), filler("tr6")] });
    expect(opp5.asPlayerOne().playCard(trampStreetsmartDog)).not.toBeSuccessfulCommand();
    const opp6 = E.createWithFixture({ play: [filler("tr7")], hand: [trampStreetsmartDog], inkwell: 6, deck: 5 }, { play: [filler("tr8"), filler("tr9")] });
    expect(opp6.asPlayerOne().playCard(trampStreetsmartDog)).toBeSuccessfulCommand();
  });

  // ---- rows 52-56 move-cost reductions
  it("JOLLYROGERHOOKSSHIP|ALLHANDSONDECK: your Pirate characters move here free; others pay", () => {
    const pirate = filler("jr-pirate", { classifications: ["Storyborn", "Pirate"] });
    const other = filler("jr-other", { classifications: ["Storyborn", "Hero"] });
    const e = E.createWithFixture({ play: [jollyRogerHooksShip, pirate, other] });
    expect(e.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
    expect(e.asPlayerOne().moveCharacterToLocation(other, jollyRogerHooksShip).success).toBe(false);
    expect(e.asPlayerOne().moveCharacterToLocation(pirate, jollyRogerHooksShip).success).toBe(true);
  });
  it("PIZZAPLANETSPACEPORT|YOUARECLEAREDTOENTER: your Toy characters move here free; others pay", () => {
    const toy = filler("pp-toy", { classifications: ["Storyborn", "Toy"] });
    const other = filler("pp-other", { classifications: ["Storyborn", "Hero"] });
    const e = E.createWithFixture({ play: [pizzaPlanetSpaceport, toy, other] });
    expect(e.asPlayerOne().moveCharacterToLocation(other, pizzaPlanetSpaceport).success).toBe(false);
    expect(e.asPlayerOne().moveCharacterToLocation(toy, pizzaPlanetSpaceport).success).toBe(true);
  });
  it("RLSLEGACYSOLARGALLEON|HEAVETOGETHERNOW: with a character of yours here, moving here costs 2 less (not free)", () => {
    const here = filler("rls-here");
    const mover = filler("rls-mover");
    // printed move cost 3. With a character here: pay 1.
    const reduced = E.createWithFixture({ play: [rlsLegacySolarGalleon, { card: here, atLocation: rlsLegacySolarGalleon }, mover], inkwell: 1 });
    expect(reduced.asPlayerOne().moveCharacterToLocation(mover, rlsLegacySolarGalleon).success).toBe(true);
    expect(reduced.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
    const noInk = E.createWithFixture({ play: [rlsLegacySolarGalleon, { card: here, atLocation: rlsLegacySolarGalleon }, mover] });
    expect(noInk.asPlayerOne().moveCharacterToLocation(mover, rlsLegacySolarGalleon).success).toBe(false);
    // no character here: full price 3
    const mover2 = filler("rls-mover2");
    const full2 = E.createWithFixture({ play: [rlsLegacySolarGalleon, mover2], inkwell: 2 });
    expect(full2.asPlayerOne().moveCharacterToLocation(mover2, rlsLegacySolarGalleon).success).toBe(false);
    const full3 = E.createWithFixture({ play: [rlsLegacySolarGalleon, mover2], inkwell: 3 });
    expect(full3.asPlayerOne().moveCharacterToLocation(mover2, rlsLegacySolarGalleon).success).toBe(true);
  });
  it("SHERWOODFORESTOUTLAWHIDEAWAY|FORESTHOME: your characters named Robin Hood move here free; others pay", () => {
    const robin = createMockCharacter({ id: "p37-robin", name: "Robin Hood", cost: 1, strength: 1, willpower: 3, lore: 1 } as never);
    const other = filler("sw-other");
    const e = E.createWithFixture({ play: [sherwoodForestOutlawHideaway, robin, other] });
    expect(e.asPlayerOne().moveCharacterToLocation(other, sherwoodForestOutlawHideaway).success).toBe(false);
    expect(e.asPlayerOne().moveCharacterToLocation(robin, sherwoodForestOutlawHideaway).success).toBe(true);
  });
  it("THESORCERERSTOWERWONDROUSWORKSPACE|BROOMCLOSET: your characters named Magic Broom move here free; others pay", () => {
    const broom = createMockCharacter({ id: "p37-broom", name: "Magic Broom", cost: 1, strength: 1, willpower: 3, lore: 1 } as never);
    const other = filler("st-other");
    const e = E.createWithFixture({ play: [theSorcerersTowerWondrousWorkspace, broom, other] });
    expect(e.asPlayerOne().moveCharacterToLocation(other, theSorcerersTowerWondrousWorkspace).success).toBe(false);
    expect(e.asPlayerOne().moveCharacterToLocation(broom, theSorcerersTowerWondrousWorkspace).success).toBe(true);
  });

  // ---- rows 62,63
  for (const key of ["REMEMBERME|action#1", "REMEMBERME|action#1@14-29"]) {
    it(key + ": for the rest of the turn play characters from your discard, entering exerted, no same-name replays", () => {
      const a1 = createMockCharacter({ id: "p37-rm-a1-" + key.length, name: "Twin", cost: 1, strength: 1, willpower: 3, lore: 1 } as never);
      const a2 = createMockCharacter({ id: "p37-rm-a2-" + key.length, name: "Twin", cost: 1, strength: 1, willpower: 3, lore: 1 } as never);
      const c = filler("rm-c-" + key.length);
      const e = E.createWithFixture({ hand: [rememberMe], discard: [a1, a2, c], inkwell: 9, deck: 5 });
      expect(e.asPlayerOne().playCard(c)).not.toBeSuccessfulCommand(); // before the song: not playable from discard
      expect(e.asPlayerOne().playCard(rememberMe)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().playCard(a1)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(a1)).toBe("play");
      expect(e.asPlayerOne().isExerted(a1)).toBe(true);
      expect(e.asPlayerOne().playCard(a2)).not.toBeSuccessfulCommand();
      expect(e.asPlayerOne().playCard(c)).toBeSuccessfulCommand();
    });
  }

  // ---- row 64
  it("CLAWHAUSERSAFETYOFFICER|EVERYONESBUDDY: can't be played unless you played another character this turn", () => {
    const first = filler("cl-first");
    const e = E.createWithFixture({ hand: [first, clawhauserSafetyOfficer], inkwell: 4, deck: 5 });
    expect(e.asPlayerOne().playCard(clawhauserSafetyOfficer)).not.toBeSuccessfulCommand();
    expect(e.asPlayerOne().playCard(first)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().playCard(clawhauserSafetyOfficer)).toBeSuccessfulCommand();
  });

  // ---- row 65
  it("ESCAPEPLAN|static#1: can't be played unless 2+ cards were put into your discard this turn", () => {
    const s1 = song("ep-s1");
    const s2 = song("ep-s2");
    const e = E.createWithFixture({ hand: [escapePlan, s1, s2], inkwell: 7, deck: 5, play: [filler("ep-a"), filler("ep-b")] }, { play: [filler("ep-c"), filler("ep-d")] });
    expect(e.asPlayerOne().playCard(escapePlan)).not.toBeSuccessfulCommand();
    expect(e.asPlayerOne().playCard(s1)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().canPlayCard(escapePlan)).toBe(false); // one card put into discard
    expect(e.asPlayerOne().playCard(s2)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().canPlayCard(escapePlan)).toBe(true); // two cards
  });

  // ---- rows 66,67
  for (const key of ["RAPUNZELFLYNNRIDERUNLIKELYPAIR|FRESHSTART", "RAPUNZELFLYNNRIDERUNLIKELYPAIR|FRESHSTART@13-239"]) {
    it(key + ": your turn, discard a CHARACTER card -> may play it from discard paying its cost; non-character discard does nothing", () => {
      const tag = String(key.length);
      const discardAct = createMockAction({ id: "p37-rf-act-" + tag, name: "Discard", cost: 1, text: "Choose and discard a card.", abilities: [{ type: "action", effect: { type: "discard", amount: 1, target: "CONTROLLER", chosen: true } }] } as never);
      const victim = filler("rf-victim-" + tag, { cost: 2 });
      const e = E.createWithFixture({ play: [rapunzelFlynnRiderUnlikelyPair], hand: [discardAct, victim], inkwell: 3, deck: 3 });
      expect(e.asPlayerOne().playCard(discardAct)).toBeSuccessfulCommand();
      const vid = e.findCardInstanceId(victim, "hand", PLAYER_ONE);
      expect(e.asPlayerOne().resolveNextPending({ targets: [vid] })).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(victim)).toBe("discard");
      expect(e.asPlayerOne().resolvePendingByCard(rapunzelFlynnRiderUnlikelyPair, { resolveOptional: true })).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(victim)).toBe("play");
      expect(e.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0); // paid victim cost 2 + action cost 1

      const act2 = createMockAction({ id: "p37-rf-act2-" + tag, name: "Discard2", cost: 1, text: "Choose and discard a card.", abilities: [{ type: "action", effect: { type: "discard", amount: 1, target: "CONTROLLER", chosen: true } }] } as never);
      const song2 = song("rf-song2-" + tag);
      const e2 = E.createWithFixture({ play: [rapunzelFlynnRiderUnlikelyPair], hand: [act2, song2], inkwell: 3, deck: 3 });
      expect(e2.asPlayerOne().playCard(act2)).toBeSuccessfulCommand();
      const sid = e2.findCardInstanceId(song2, "hand", PLAYER_ONE);
      expect(e2.asPlayerOne().resolveNextPending({ targets: [sid] })).toBeSuccessfulCommand();
      expect(e2.asPlayerOne().getCardZone(song2)).toBe("discard");
      expect(e2.asPlayerOne().getBagCount()).toBe(0);
    });
  }

  // ---- row 68
  it("IWILLFINDMYWAY|action#1: chosen character +2 S this turn; MAY move to a location for free (accept and decline)", () => {
    for (const move of [true, false]) {
      const c = filler("iw-c-" + move);
      const l = loc("iw-l-" + move);
      const e = E.createWithFixture({ hand: [iWillFindMyWay], inkwell: 1, play: [c, l] });
      expect(e.asPlayerOne().playCardOptional(iWillFindMyWay, move, { targets: move ? [c, l] : [c] }).success).toBe(true);
      expect(e.asPlayerOne().getCardStrength(c)).toBe(3);
      expect(e.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
      expect(e.asPlayerOne().getCardLocationId(c) !== undefined).toBe(move);
    }
  });

  // ---- row 69
  it("MADAMMIMHUMMINGBIRD|JUSTHOWILIKEIT: all cards in your hand count as inkable", () => {
    const dull = filler("mim-dull", { inkable: false });
    const without = E.createWithFixture({ hand: [dull], deck: 3 });
    expect(without.asPlayerOne().ink(dull)).not.toBeSuccessfulCommand();
    const dull2 = filler("mim-dull2", { inkable: false });
    const withMim = E.createWithFixture({ play: [madamMimHummingbird], hand: [dull2], deck: 3 });
    expect(withMim.asPlayerOne().ink(dull2)).toBeSuccessfulCommand();
    expect(withMim.asPlayerOne().getCardZone(dull2)).toBe("inkwell");
  });

  // ---- row 70
  it("TUGOFWAR|action#1: choose one - 1 damage to each opposing character without Evasive / 3 damage to each opposing character with Evasive", () => {
    for (const mode of [0, 1]) {
      const ev = createMockCharacter({ id: "p37-tw-ev-" + mode, name: "TW Evasive", cost: 1, strength: 1, willpower: 6, lore: 1, abilities: [kw("Evasive")] } as never);
      const plain = filler("tw-plain-" + mode, { willpower: 6 });
      const mine = filler("tw-mine-" + mode, { willpower: 6 });
      const e = E.createWithFixture({ hand: [tugofwar], inkwell: 5, play: [mine] }, { play: [ev, plain] });
      expect(e.asPlayerOne().playCardWithChoice(tugofwar, mode)).toBeSuccessfulCommand();
      expect(e.asPlayerTwo().getDamage(ev)).toBe(mode === 0 ? 0 : 3);
      expect(e.asPlayerTwo().getDamage(plain)).toBe(mode === 0 ? 1 : 0);
      expect(e.asPlayerOne().getDamage(mine)).toBe(0);
    }
  });

  // ---- rows 46,47
  for (const key of ["DIGALITTLEDEEPER|action#1", "DIGALITTLEDEEPER|action#1@9-166"]) {
    it(key + ": look at top 7; put 2 into hand and the rest on the bottom in chosen order; the 8th card is untouched", () => {
      const t = String(key.length);
      // d[0] is the TOP card. Fixture deck arrays list the TOP card LAST.
      const d = Array.from({ length: 9 }, (_, i) => filler("dig-" + t + "-" + i));
      const deckFixture = () => [...d].reverse();
      const e = E.createWithFixture({ hand: [digALittleDeeper], inkwell: 8, deck: deckFixture() });
      expect(
        e.asPlayerOne().playCard(digALittleDeeper, {
          destinations: [
            { zone: "hand", cards: [d[1], d[4]] },
            { zone: "deck-bottom", cards: [d[6], d[5], d[3], d[2], d[0]] },
          ],
        }),
      ).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(d[1])).toBe("hand");
      expect(e.asPlayerOne().getCardZone(d[4])).toBe("hand");
      // storage order: index 0 is the bottom; d[7], d[8] were never looked at
      expect(e.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([d[0], d[2], d[3], d[5], d[6], d[8], d[7]].map((c) => c.id));
      // exactly 2 are required
      const e2 = E.createWithFixture({ hand: [digALittleDeeper], inkwell: 8, deck: deckFixture() });
      expect(
        e2.asPlayerOne().playCard(digALittleDeeper, { destinations: [{ zone: "hand", cards: [d[1]] }, { zone: "deck-bottom", cards: [d[0], d[2], d[3], d[4], d[5], d[6]] }] }),
      ).not.toBeSuccessfulCommand();
    });
  }

  // ---- row 50
  it("NEVERTOOFARAPART|action#1: look at top 9; reveal up to 3 Singer character cards into hand; the rest on the bottom", () => {
    const singer = (i: number) => createMockCharacter({ id: "p37-ntfa-s" + i, name: "NTFA singer " + i, cost: 2, strength: 1, willpower: 2, lore: 1, abilities: [kw("Singer", 2)] } as never);
    const s = [singer(1), singer(2), singer(3), singer(4)];
    const plainChars = [filler("ntfa-p1"), filler("ntfa-p2"), filler("ntfa-p3"), filler("ntfa-p4"), filler("ntfa-p5")];
    const top9 = [s[0], plainChars[0], s[1], plainChars[1], s[2], plainChars[2], s[3], plainChars[3], plainChars[4]];
    const eTen = filler("ntfa-tenth");
    // fixture deck arrays list the TOP card LAST
    const mk = () => E.createWithFixture({ hand: [neverTooFarApart], inkwell: 9, deck: [eTen, ...[...top9].reverse()] });
    // legal: 3 Singers to hand, the rest to bottom
    const e = mk();
    const rest = [s[3], ...plainChars];
    expect(
      e.asPlayerOne().playCard(neverTooFarApart, { destinations: [{ zone: "hand", cards: [s[0], s[1], s[2]] }, { zone: "deck-bottom", cards: rest }] }),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(s[0])).toBe("hand");
    expect(e.asPlayerOne().getCardZone(s[2])).toBe("hand");
    expect(e.asPlayerOne().getCardZone(eTen)).toBe("deck");
    // illegal: a non-Singer character into hand
    const bad = mk();
    expect(
      bad.asPlayerOne().playCard(neverTooFarApart, { destinations: [{ zone: "hand", cards: [plainChars[0]] }, { zone: "deck-bottom", cards: top9.filter((c) => c !== plainChars[0]) }] }),
    ).not.toBeSuccessfulCommand();
    // illegal: 4 Singers (limit 3)
    const four = mk();
    expect(
      four.asPlayerOne().playCard(neverTooFarApart, { destinations: [{ zone: "hand", cards: s }, { zone: "deck-bottom", cards: plainChars }] }),
    ).not.toBeSuccessfulCommand();
  });
});
