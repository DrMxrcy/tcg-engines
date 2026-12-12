import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import { heiheiBoatSnack } from "../001";
import { annaSoothingSisterEnchanted } from "../011/characters/227-anna-soothing-sister-enchanted";
import { annaLittleSister } from "../011/characters/052-anna-little-sister";
import { arielEtherealVoiceIconic } from "../010/characters/241-ariel-ethereal-voice-iconic";
import { buckyNuttyRascal } from "../007/characters/060-bucky-nutty-rascal";
import { heiheiCreatedByTheVine } from "../013/characters/054-heihei-created-by-the-vine";
import { honeyLemonChemistryWhiz } from "../007/characters/169-honey-lemon-chemistry-whiz";
import { mickeyMouseExperiencedTraveler } from "../012/characters/052-mickey-mouse-experienced-traveler";
import { miloThatchCourageousExplorer } from "../012/characters/108-milo-thatch-courageous-explorer";
import { mushuStealthyDragon } from "../013/characters/097-mushu-stealthy-dragon";
import { scarCreatedByTheVine } from "../013/characters/194-scar-created-by-the-vine";
import { mickeyMouseMusketeerCaptain } from "../004/characters/016-mickey-mouse-musketeer-captain";
import { brunoMadrigalSingingSeer } from "../008/characters/020-bruno-madrigal-singing-seer";
import { shift } from "../../helpers/abilities/shift";
import { filler, song, createMockCharacter } from "./_h";

const E = LorcanaMultiplayerTestEngine;
const P1 = "player_one";

describe("triggers-a", () => {
  // ---- rows 3,4
  for (const key of ["ANNASOOTHINGSISTER|keyword:Shift", "ANNASOOTHINGSISTER|keyword:Shift@11-50"]) {
    it(key + ": Shift 0 only after a card left a discard this turn", () => {
      const yes = E.createWithFixture({
        hand: [annaLittleSister, annaSoothingSisterEnchanted],
        discard: [heiheiBoatSnack],
        inkwell: annaLittleSister.cost,
        deck: 10,
      });
      expect(yes.asPlayerOne().playCard(annaLittleSister)).toBeSuccessfulCommand();
      const hid = yes.findCardInstanceId(heiheiBoatSnack, "discard", PLAYER_ONE);
      expect(yes.asPlayerOne().resolvePendingByCard(annaLittleSister, { resolveOptional: true, targets: [hid] })).toBeSuccessfulCommand();
      expect(yes.asPlayerOne().getCardZone(heiheiBoatSnack)).toBe("deck");
      const shiftTarget = yes.findCardInstanceId(annaLittleSister, "play", PLAYER_ONE);
      expect(yes.asPlayerOne().playCard(annaSoothingSisterEnchanted, { cost: { cost: "shift", shiftTarget } })).toBeSuccessfulCommand();
      expect(yes.asPlayerOne().getCardZone(annaSoothingSisterEnchanted)).toBe("play");

      const no = E.createWithFixture({
        play: [{ card: annaLittleSister, isDrying: false }],
        hand: [annaSoothingSisterEnchanted],
        deck: 10,
      });
      const st = no.findCardInstanceId(annaLittleSister, "play", PLAYER_ONE);
      expect(no.asPlayerOne().playCard(annaSoothingSisterEnchanted, { cost: { cost: "shift", shiftTarget: st } })).not.toBeSuccessfulCommand();
    });
  }

  // ---- rows 5,6
  for (const key of ["ARIELETHEREALVOICE|COMMANDPERFORMANCEONCE", "ARIELETHEREALVOICE|COMMANDPERFORMANCEONCE@10-241"]) {
    it(key + ": may draw (accept/decline) on playing a song while a card is under her; nothing without a card under", () => {
      const under = filler("ariel-under");
      const d1 = filler("ariel-d1");
      const s1 = song("ariel-s1");
      const accept = E.createWithFixture({ play: [{ card: arielEtherealVoiceIconic, cardsUnder: [under] }], hand: [s1], inkwell: 1, deck: [d1] });
      expect(accept.asPlayerOne().playCard(s1)).toBeSuccessfulCommand();
      expect(accept.asPlayerOne().getBagCount()).toBe(1);
      expect(accept.asPlayerOne().resolvePendingByCard(arielEtherealVoiceIconic, { resolveOptional: true })).toBeSuccessfulCommand();
      expect(accept.asPlayerOne().getCardZone(d1)).toBe("hand");

      const s2 = song("ariel-s2");
      const d2 = filler("ariel-d2");
      const decline = E.createWithFixture({ play: [{ card: arielEtherealVoiceIconic, cardsUnder: [under] }], hand: [s2], inkwell: 1, deck: [d2] });
      expect(decline.asPlayerOne().playCard(s2)).toBeSuccessfulCommand();
      expect(decline.asPlayerOne().resolvePendingByCard(arielEtherealVoiceIconic, { resolveOptional: false })).toBeSuccessfulCommand();
      expect(decline.asPlayerOne().getCardZone(d2)).toBe("deck");

      const s3 = song("ariel-s3");
      const none = E.createWithFixture({ play: [arielEtherealVoiceIconic], hand: [s3], inkwell: 1, deck: [filler("ariel-d3")] });
      expect(none.asPlayerOne().playCard(s3)).toBeSuccessfulCommand();
      expect(none.asPlayerOne().getBagCount()).toBe(0);
    });
  }

  // ---- row 10
  it("BUCKYNUTTYRASCAL|POP: banished in a challenge -> may draw a card (accept and decline)", () => {
    const mk = (id: string) => ({ card: filler(id, { strength: 2, willpower: 3 }), exerted: true });
    for (const accept of [true, false]) {
      const def = mk("bucky-def-" + accept);
      const draw = filler("bucky-draw-" + accept);
      const e = E.createWithFixture({ play: [buckyNuttyRascal] , deck: [draw] }, { play: [def] });
      expect(e.asPlayerOne().challenge(buckyNuttyRascal, def.card)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(buckyNuttyRascal)).toBe("discard");
      expect(e.asPlayerOne().getBagCount()).toBe(1);
      expect(e.asPlayerOne().resolveNextBag({ resolveOptional: accept })).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(draw)).toBe(accept ? "hand" : "deck");
    }
  });

  // ---- row 17
  it("HEIHEICREATEDBYTHEVINE|BOTANICALREMEDY: Floodborn quest -> may move 1 damage from chosen character to chosen opposing character; non-Floodborn quest does nothing", () => {
    const src = filler("hei-src");
    const flood = filler("hei-flood", { classifications: ["Floodborn", "Hero"] });
    const plain = filler("hei-plain", { classifications: ["Storyborn", "Hero"] });
    const tgt = filler("hei-tgt");
    const e = E.createWithFixture({ play: [heiheiCreatedByTheVine, { card: src, damage: 2 }, flood, plain] }, { play: [tgt] });
    expect(e.asPlayerOne().quest(plain)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(0);
    expect(e.asPlayerOne().quest(flood)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(1);
    const from = e.findCardInstanceId(src, "play", P1);
    const to = e.findCardInstanceId(tgt, "play", "player_two");
    expect(
      e.asPlayerOne().resolvePendingByCard(heiheiCreatedByTheVine, { resolveOptional: true, targets: { kind: "move-damage", from: [from], to: [to] } as never } as never),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getDamage(src)).toBe(1);
    expect(e.asPlayerTwo().getDamage(tgt)).toBe(1);
  });

  // ---- row 18
  it("HONEYLEMONCHEMISTRYWHIZ|PRETTYGREATHUH: playing a Floodborn WITH Shift -> may remove up to 2 damage; without Shift nothing", () => {
    const base = createMockCharacter({ id: "p37-hl-base", name: "Gamma", cost: 1, strength: 1, willpower: 3, lore: 1 } as never);
    const fb = createMockCharacter({ id: "p37-hl-fb", name: "Gamma", cost: 2, strength: 1, willpower: 3, lore: 1, classifications: ["Floodborn", "Hero"], abilities: [shift(1)] } as never);
    const fb2 = createMockCharacter({ id: "p37-hl-fb2", name: "Delta", cost: 1, strength: 1, willpower: 3, lore: 1, classifications: ["Floodborn", "Hero"] } as never);
    // shift play
    const hurt = filler("hl-hurt");
    const e = E.createWithFixture({ play: [honeyLemonChemistryWhiz, base, { card: hurt, damage: 2 }], hand: [fb], inkwell: 1 });
    const shiftTarget = e.findCardInstanceId(base, "play", P1);
    expect(e.asPlayerOne().playCard(fb, { cost: { cost: "shift", shiftTarget } })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(1);
    expect(e.asPlayerOne().resolvePendingByCard(honeyLemonChemistryWhiz, { resolveOptional: true, targets: [hurt] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getDamage(hurt)).toBe(0);
    // hard-cast Floodborn: no trigger
    const hurt2 = filler("hl-hurt2");
    const e2 = E.createWithFixture({ play: [honeyLemonChemistryWhiz, { card: hurt2, damage: 2 }], hand: [fb2], inkwell: 1 });
    expect(e2.asPlayerOne().playCard(fb2)).toBeSuccessfulCommand();
    expect(e2.asPlayerOne().getBagCount()).toBe(0);
    expect(e2.asPlayerOne().getDamage(hurt2)).toBe(2);
  });

  // ---- row 20
  it("MICKEYMOUSEEXPERIENCEDTRAVELER|LIGHTINGTHEWAY: quest after playing ANOTHER character this turn -> may draw; none without", () => {
    const other = filler("mick-other");
    const draw = filler("mick-draw");
    const yes = E.createWithFixture({ play: [mickeyMouseExperiencedTraveler], hand: [other], inkwell: 1, deck: [draw] });
    expect(yes.asPlayerOne().playCard(other)).toBeSuccessfulCommand();
    expect(yes.asPlayerOne().quest(mickeyMouseExperiencedTraveler)).toBeSuccessfulCommand();
    expect(yes.asPlayerOne().getBagCount()).toBe(1);
    expect(yes.asPlayerOne().resolvePendingByCard(mickeyMouseExperiencedTraveler, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(yes.asPlayerOne().getCardZone(draw)).toBe("hand");
    const no = E.createWithFixture({ play: [mickeyMouseExperiencedTraveler, filler("mick-other2")], deck: [filler("mick-draw2")] });
    expect(no.asPlayerOne().quest(mickeyMouseExperiencedTraveler)).toBeSuccessfulCommand();
    expect(no.asPlayerOne().getBagCount()).toBe(0);
  });

  // ---- row 23
  it("MILOTHATCHCOURAGEOUSEXPLORER|FASCINATINGDISCOVERY: +1 L during your turn once 2+ cards were put into your discard this turn", () => {
    const s1 = song("milo-s1");
    const s2 = song("milo-s2");
    const e = E.createWithFixture({ play: [miloThatchCourageousExplorer], hand: [s1, s2], inkwell: 2, deck: 2 });
    expect(e.asPlayerOne().getCardLore(miloThatchCourageousExplorer)).toBe(1);
    expect(e.asPlayerOne().playCard(s1)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardLore(miloThatchCourageousExplorer)).toBe(1);
    expect(e.asPlayerOne().playCard(s2)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardLore(miloThatchCourageousExplorer)).toBe(2);
  });

  // ---- row 25
  it("MUSHUSTEALTHYDRAGON|TIPTHESCALES: quest while an opponent has MORE cards in hand -> may draw; equal hands -> none", () => {
    const draw = filler("mushu-draw");
    const more = E.createWithFixture({ play: [mushuStealthyDragon], hand: 0, deck: [draw] }, { hand: 2 });
    expect(more.asPlayerOne().quest(mushuStealthyDragon)).toBeSuccessfulCommand();
    expect(more.asPlayerOne().getBagCount()).toBe(1);
    expect(more.asPlayerOne().resolvePendingByCard(mushuStealthyDragon, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(more.asPlayerOne().getCardZone(draw)).toBe("hand");
    const eq = E.createWithFixture({ play: [mushuStealthyDragon], hand: 2, deck: 2 }, { hand: 2 });
    expect(eq.asPlayerOne().quest(mushuStealthyDragon)).toBeSuccessfulCommand();
    expect(eq.asPlayerOne().getBagCount()).toBe(0);
  });

  // ---- row 39
  it("SCARCREATEDBYTHEVINE|VICTORSREWARD: your turn, your Floodborn banishes another character in a challenge -> gain 1 lore; a non-Floodborn does not", () => {
    for (const [cls, gain] of [[["Floodborn", "Hero"], 1], [["Storyborn", "Hero"], 0]] as const) {
      const atk = filler("scar-atk-" + gain, { strength: 3, willpower: 3, classifications: cls });
      const def = { card: filler("scar-def-" + gain, { strength: 1, willpower: 2 }), exerted: true };
      const e = E.createWithFixture({ play: [scarCreatedByTheVine, atk] }, { play: [def] });
      expect(e.asPlayerOne().challenge(atk, def.card)).toBeSuccessfulCommand();
      while (e.asPlayerOne().getBagCount() > 0) {
        expect(e.asPlayerOne().resolveNextBag({ resolveOptional: true })).toBeSuccessfulCommand();
      }
      expect(e.getLore(PLAYER_ONE)).toBe(gain);
    }
  });

  // ---- row 48
  const musketeersSetup = (tag: string) => {
    const bg = (id: string) => createMockCharacter({ id: "p37-" + id, name: "P37 " + id, cost: 1, strength: 1, willpower: 3, lore: 1, abilities: [{ type: "keyword", keyword: "Bodyguard", text: "Bodyguard" }] } as never);
    const base = createMockCharacter({ id: "p37-mmc-base-" + tag, name: "Mickey Mouse", cost: 1, strength: 1, willpower: 3, lore: 1 } as never);
    const d = [filler("mmc-d1-" + tag), filler("mmc-d2-" + tag), filler("mmc-d3-" + tag), filler("mmc-d4-" + tag)];
    const e = E.createWithFixture({ play: [base, bg("mmc-b1-" + tag), bg("mmc-b2-" + tag)], hand: [mickeyMouseMusketeerCaptain], inkwell: 5, deck: d });
    const st = e.findCardInstanceId(base, "play", P1);
    expect(e.asPlayerOne().playCard(mickeyMouseMusketeerCaptain, { cost: { cost: "shift", shiftTarget: st } })).toBeSuccessfulCommand();
    return e;
  };
  it("MICKEYMOUSEMUSKETEERCAPTAIN|MUSKETEERSUNITED [amount]: shift-play draws one card per Bodyguard character you have in play, himself included (2 + 1 = 3)", () => {
    const e = musketeersSetup("amt");
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(3);
  });
  it("MICKEYMOUSEMUSKETEERCAPTAIN|MUSKETEERSUNITED [may]: printed 'you MAY draw' -> a prompt is offered and declining draws nothing (CR 6.1.4)", () => {
    const e = musketeersSetup("may");
    // printed: "you may draw a card for each character with Bodyguard you have in play"
    // the draw must wait for the player's choice: nothing drawn yet, a pending optional effect exists
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(0);
    expect(e.asPlayerOne().getBagCount()).toBe(1);
    expect(e.asPlayerOne().resolvePendingByCard(mickeyMouseMusketeerCaptain, { resolveOptional: false })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(0);
  });

  // ---- row 60
  it("BRUNOMADRIGALSINGINGSEER|BRIGHTFUTURE: sings a song -> may draw a card per character you have in play; decline draws none", () => {
    for (const accept of [true, false]) {
      const s = song("bruno-s-" + accept, 5);
      const d = [filler("bruno-d1-" + accept), filler("bruno-d2-" + accept), filler("bruno-d3-" + accept)];
      const e = E.createWithFixture({ play: [{ card: brunoMadrigalSingingSeer, isDrying: false }, filler("bruno-a-" + accept), filler("bruno-b-" + accept)], hand: [s], deck: d });
      expect(e.asPlayerOne().singSong(s, brunoMadrigalSingingSeer)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getBagCount()).toBe(1);
      expect(e.asPlayerOne().resolvePendingByCard(brunoMadrigalSingingSeer, { resolveOptional: accept })).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getZonesCardCount().hand).toBe(accept ? 3 : 0);
    }
  });
});
