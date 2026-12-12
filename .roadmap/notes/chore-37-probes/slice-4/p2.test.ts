import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockAction, createMockSong } from "@tcg/lorcana-engine/testing";
import { PLAYER_ONE, PLAYER_TWO, mc, mi, ml, settle } from "./h";
import { kingsSensorCore } from "../006/items/200-kings-sensor-core";
import { maxGoofRockinTeen } from "../009/characters/112-max-goof-rockin-teen";
import { meilinLeeLeadVocalist } from "../013/characters/007-meilin-lee-lead-vocalist";
import { merlinEnvisioningTheFuturePD1Promo } from "../013/characters/pd1-007-merlin-envisioning-the-future-promo";
import { miguelRiveraAccomplishedMusician } from "../014/characters/026-miguel-rivera-accomplished-musician";
import { neverGonnaLetYouCry } from "../014/actions/030-never-gonna-let-you-cry";
import { owlIslandSecludedEntrance } from "../006/locations/102-owl-island-secluded-entrance";
import { peterPanNeverLandPrankster } from "../006/characters/085-peter-pan-never-land-prankster";
import { powerlineMegastar } from "../014/characters/017-powerline-megastar";
import { quackerjackLoonyToymaker } from "../013/characters/147-quackerjack-loony-toymaker";
import { restoringAtlantis } from "../007/actions/201-restoring-atlantis";
import { theColdNeverBotheredMe } from "../011/actions/130-the-cold-never-bothered-me";
import { tiggerHunnyBarbarian } from "../013/characters/126-tigger-hunny-barbarian";
import { ursulasLairEyeOfTheStorm } from "../004/locations/068-ursulas-lair-eye-of-the-storm";
import { unPocoLoco } from "../014/actions/063-un-poco-loco";

const song = (name: string, cost: number) =>
  createMockSong({ id: `p37-song-${name}`, name, cost, text: "", abilities: [] });
const act = (name: string, cost: number, abilities: any[] = []) =>
  createMockAction({ id: `p37-act-${name}`, name, cost, abilities });

describe("p2", () => {
  it("KINGSSENSORCORE|ROYALSEARCH: a Prince character on top may go to hand", () => {
    const prince = mc("Some Prince", 2, { classifications: ["Storyborn", "Prince"] });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: kingsSensorCore, isDrying: false }],
      inkwell: 2,
      deck: [mc("X", 1), mc("Y", 1), prince],
    });
    expect(e.asPlayerOne().activateAbility(kingsSensorCore)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "hand", cards: [prince] }] }),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(prince)).toBe("hand");
  });
  it("KINGSSENSORCORE|ROYALSEARCH: a non-Prince/King top card cannot go to hand and stays on top", () => {
    const pleb = mc("Pleb", 2);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: kingsSensorCore, isDrying: false }],
      inkwell: 2,
      deck: [mc("X", 1), mc("Y", 1), pleb],
    });
    expect(e.asPlayerOne().activateAbility(kingsSensorCore)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "hand", cards: [pleb] }] }).success,
    ).toBe(false);
    expect(
      e.asPlayerOne().resolveNextPending({ destinations: [] }),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(pleb)).toBe("deck");
    const deckIds = e.getCardInstanceIdsInZone("deck", PLAYER_ONE);
    expect(deckIds[deckIds.length - 1]).toBe(e.findCardInstanceId(pleb, "deck", PLAYER_ONE));
  });

  it("MAXGOOFROCKINTEEN|IJUSTWANNASTAYHOME: can't move to locations (control: another character can)", () => {
    const loc = ml("Place", 1);
    const other = mc("Mover", 2);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: maxGoofRockinTeen, isDrying: false }, { card: other, isDrying: false }, loc],
      inkwell: 4,
      deck: 3,
    });
    expect(e.asPlayerOne().moveCharacterToLocation(other, loc)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().moveCharacterToLocation(maxGoofRockinTeen, loc).success).toBe(false);
    expect(e.asPlayerOne().getCard(maxGoofRockinTeen)).toBeDefined();
  });

  describe("Meilin Lee BAND LOYALTY", () => {
    it("MEILINLEELEADVOCALIST|BANDLOYALTY: can't sing a song alone", () => {
      const s = song("Plain Song", 2);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [s],
        play: [{ card: meilinLeeLeadVocalist, isDrying: false }],
        deck: 3,
      });
      expect(e.asPlayerOne().singSong(s, meilinLeeLeadVocalist).success).toBe(false);
      expect(e.asPlayerOne().getCardZone(s)).toBe("hand");
    });
    it("MEILINLEELEADVOCALIST|BANDLOYALTY: can sing with Sing Together", () => {
      const buddy = mc("Buddy", 2);
      const t1 = mc("T1", 2);
      const t2 = mc("T2", 2);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [unPocoLoco],
        play: [{ card: meilinLeeLeadVocalist, isDrying: false }, { card: buddy, isDrying: false }, t1, t2],
        deck: 3,
      });
      const r = e.asPlayerOne().playCard(unPocoLoco, {
        cost: {
          cost: "singTogether",
          singers: [
            e.findCardInstanceId(meilinLeeLeadVocalist, "play", PLAYER_ONE),
            e.findCardInstanceId(buddy, "play", PLAYER_ONE),
          ],
        },
        targets: [t1, t2],
      });
      expect(r).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(unPocoLoco)).toBe("discard");
    });
  });

  it("MERLINENVISIONINGTHEFUTURE|AGEOFINCONVENIENCE: when banished, goes from discard to bottom of deck", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [merlinEnvisioningTheFuturePD1Promo],
      deck: [mc("D1", 1), mc("D2", 1)],
    });
    expect(e.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toHaveLength(2);
    expect(e.asServer().manualSetDamage(merlinEnvisioningTheFuturePD1Promo, 10)).toBeSuccessfulCommand();
    settle(e.asPlayerOne());
    expect(e.asPlayerOne().getCardZone(merlinEnvisioningTheFuturePD1Promo)).toBe("deck");
    const deck = e.getCardInstanceIdsInZone("deck", PLAYER_ONE);
    expect(deck).toHaveLength(3);
    // fixture deck arrays list bottom -> top, so index 0 is the bottom of the deck
    expect(deck[0]).toBe(e.findCardInstanceId(merlinEnvisioningTheFuturePD1Promo, "deck", PLAYER_ONE));
  });

  it("MIGUELRIVERAACCOMPLISHEDMUSICIAN|TRANSCENDENTPERFORMANCE: when played, return a character card from discard to hand", () => {
    const dead = mc("Dead", 2);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [miguelRiveraAccomplishedMusician],
      discard: [dead],
      inkwell: miguelRiveraAccomplishedMusician.cost,
      deck: 3,
    });
    expect(e.asPlayerOne().playCard(miguelRiveraAccomplishedMusician)).toBeSuccessfulCommand();
    settle(e.asPlayerOne(), { targets: [dead] });
    expect(e.asPlayerOne().getCardZone(dead)).toBe("hand");
  });

  it("NEVERGONNALETYOUCRY|action#1: returns up to 2 characters with cost 2 or less; a cost-3 character is refused", () => {
    const c1 = mc("C1", 1);
    const c2 = mc("C2", 2);
    const c3 = mc("C3", 3);
    const mk = () =>
      LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [neverGonnaLetYouCry],
        discard: [c1, c2, c3],
        inkwell: neverGonnaLetYouCry.cost,
        deck: 3,
      });
    const a = mk();
    expect(a.asPlayerOne().playCard(neverGonnaLetYouCry, { targets: [c1, c2] })).toBeSuccessfulCommand();
    settle(a.asPlayerOne());
    expect(a.asPlayerOne().getCardZone(c1)).toBe("hand");
    expect(a.asPlayerOne().getCardZone(c2)).toBe("hand");
    expect(a.asPlayerOne().getCardZone(c3)).toBe("discard");
    const b = mk();
    const r = b.asPlayerOne().playCard(neverGonnaLetYouCry, { targets: [c3] });
    settle(b.asPlayerOne(), { targets: [c3] });
    expect(b.asPlayerOne().getCardZone(c3)).toBe("discard");
    void r;
  });

  describe("Owl Island TEAMWORK", () => {
    it("OWLISLANDSECLUDEDENTRANCE|TEAMWORK: first action costs 1 less per character here, second is full price", () => {
      const a1 = act("A1", 3);
      const a2 = act("A2", 3);
      const x = mc("X", 1);
      const y = mc("Y", 1);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [a1, a2],
        play: [owlIslandSecludedEntrance, { card: x, atLocation: owlIslandSecludedEntrance }, { card: y, atLocation: owlIslandSecludedEntrance }],
        inkwell: 3,
        deck: 3,
      });
      expect(e.asPlayerOne().playCard(a1)).toBeSuccessfulCommand();
      expect(e.asServer().getAvailableInk(PLAYER_ONE)).toBe(2);
      expect(e.asPlayerOne().playCard(a2).success).toBe(false);
    });
    it("OWLISLANDSECLUDEDENTRANCE|TEAMWORK: no reduction with nobody here", () => {
      const a1 = act("A1", 3);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [a1],
        play: [owlIslandSecludedEntrance, mc("X", 1)],
        inkwell: 2,
        deck: 3,
      });
      expect(e.asPlayerOne().playCard(a1).success).toBe(false);
    });
  });

  describe("Peter Pan CAN'T TAKE A JOKE?", () => {
    const mk = () =>
      LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: peterPanNeverLandPrankster, exerted: true }], deck: 3 },
        {
          play: [
            { card: mc("Q1", 2, { strength: 1, willpower: 9 }), isDrying: false },
            { card: mc("Q2", 2), isDrying: false },
          ],
          deck: 3,
        },
      );
    it("PETERPANNEVERLANDPRANKSTER|CANTTAKEAJOKE: opponent can't gain lore from questing before challenging", () => {
      const e = mk();
      const [q1] = e.getCardInstanceIdsInZone("play", PLAYER_TWO);
      expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      e.asPlayerTwo().quest(q1!);
      expect(e.getLore(PLAYER_TWO)).toBe(0);
    });
    it("PETERPANNEVERLANDPRANKSTER|CANTTAKEAJOKE: after one of their characters challenged, they can gain lore", () => {
      const e = mk();
      const [q1, q2] = e.getCardInstanceIdsInZone("play", PLAYER_TWO);
      expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(e.asPlayerTwo().challenge(q1!, peterPanNeverLandPrankster)).toBeSuccessfulCommand();
      expect(e.asPlayerTwo().quest(q2!)).toBeSuccessfulCommand();
      expect(e.getLore(PLAYER_TWO)).toBe(1);
    });
  });

  describe("Powerline BACKUP SINGERS", () => {
    it("POWERLINEMEGASTAR|BACKUPSINGERS: first song each turn returns a Singer character, second does not", () => {
      const s1 = song("S1", 1);
      const s2 = song("S2", 1);
      const m2 = mc("Other Singer", 2, { abilities: [{ type: "keyword", keyword: "Singer", value: 3 }] });
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [s1, s2],
        play: [{ card: powerlineMegastar, isDrying: false }],
        discard: [meilinLeeLeadVocalist, m2],
        inkwell: 2,
        deck: 3,
      });
      expect(e.asPlayerOne().playCard(s1)).toBeSuccessfulCommand();
      settle(e.asPlayerOne(), { targets: [meilinLeeLeadVocalist] });
      expect(e.asPlayerOne().getCardZone(meilinLeeLeadVocalist)).toBe("hand");
      expect(e.asPlayerOne().playCard(s2)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getBagCount()).toBe(0);
      expect(e.asPlayerOne().getCardZone(m2)).toBe("discard");
    });
    it("POWERLINEMEGASTAR|BACKUPSINGERS: a non-Singer character in discard can't be chosen", () => {
      const s1 = song("S1b", 1);
      const plain = mc("Plain", 2);
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [s1],
        play: [{ card: powerlineMegastar, isDrying: false }],
        discard: [plain, meilinLeeLeadVocalist],
        inkwell: 1,
        deck: 3,
      });
      expect(e.asPlayerOne().playCard(s1)).toBeSuccessfulCommand();
      settle(e.asPlayerOne(), { targets: [plain] });
      expect(e.asPlayerOne().getCardZone(plain)).toBe("discard");
    });
  });

  describe("Quackerjack EVIL DESIGN", () => {
    const deckWith = () => [mc("C1", 1), mc("C2", 1), mi("I1", 1), mi("I2", 1), mc("C3", 1), mc("C4", 1)];
    it("QUACKERJACKLOONYTOYMAKER|EVILDESIGN: when played, mills 4 and deals 1 damage per item milled", () => {
      const victim = mc("Victim", 2, { willpower: 6 });
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [quackerjackLoonyToymaker], inkwell: quackerjackLoonyToymaker.cost, deck: deckWith() },
        { play: [victim], deck: 3 },
      );
      expect(e.asPlayerOne().playCard(quackerjackLoonyToymaker)).toBeSuccessfulCommand();
      settle(e.asPlayerOne(), { targets: [victim] });
      expect(e.getCardInstanceIdsInZone("discard", PLAYER_ONE)).toHaveLength(4);
      expect(e.asPlayerOne().getDamage(victim)).toBe(2);
    });
    it("QUACKERJACKLOONYTOYMAKER|EVILDESIGN: whenever he quests, same effect", () => {
      const victim = mc("Victim", 2, { willpower: 6 });
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: quackerjackLoonyToymaker, isDrying: false }], deck: deckWith() },
        { play: [victim], deck: 3 },
      );
      expect(e.asPlayerOne().quest(quackerjackLoonyToymaker)).toBeSuccessfulCommand();
      settle(e.asPlayerOne(), { targets: [victim] });
      expect(e.asPlayerOne().getDamage(victim)).toBe(2);
    });
    it("QUACKERJACKLOONYTOYMAKER|EVILDESIGN: no items milled means no damage", () => {
      const victim = mc("Victim", 2, { willpower: 6 });
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: quackerjackLoonyToymaker, isDrying: false }], deck: [mc("A", 1), mc("B", 1), mc("C", 1), mc("D", 1), mc("E", 1)] },
        { play: [victim], deck: 3 },
      );
      expect(e.asPlayerOne().quest(quackerjackLoonyToymaker)).toBeSuccessfulCommand();
      settle(e.asPlayerOne(), { targets: [victim] });
      expect(e.asPlayerOne().getDamage(victim)).toBe(0);
    });
  });

  describe("Restoring Atlantis", () => {
    const mk = (played: boolean) => {
      const mine = mc("Mine", 2);
      const atk = mc("Attacker", 2);
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [restoringAtlantis], play: [{ card: mine, exerted: true }], inkwell: 5, deck: 3 },
        { play: [{ card: atk, isDrying: false }], deck: 3 },
      );
      if (played) expect(e.asPlayerOne().playCard(restoringAtlantis)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      return { e, mine, atk };
    };
    for (const key of ["RESTORINGATLANTIS|action#1", "RESTORINGATLANTIS|action#1@7-222"]) {
      it(`${key}: your characters can't be challenged until your next turn`, () => {
        const { e, mine, atk } = mk(true);
        expect(e.asPlayerTwo().challenge(atk, mine).success).toBe(false);
      });
      it(`${key}: control - without the action the challenge is legal`, () => {
        const { e, mine, atk } = mk(false);
        expect(e.asPlayerTwo().challenge(atk, mine)).toBeSuccessfulCommand();
      });
    }
  });

  describe("The Cold Never Bothered Me", () => {
    for (const key of ["THECOLDNEVERBOTHEREDME|action#1", "THECOLDNEVERBOTHEREDME|action#1@11-234"]) {
      it(`${key}: reveal a location to hand, rest to discard, next location costs 3 less`, () => {
        const loc = ml("Big Place", 5);
        const loc2 = ml("Second Place", 5);
        const x = mc("X", 1), y = mc("Y", 1), z = mc("Z", 1);
        const e = LorcanaMultiplayerTestEngine.createWithFixture({
          hand: [theColdNeverBotheredMe, loc2],
          inkwell: theColdNeverBotheredMe.cost + 2,
          deck: [x, loc, y, z],
        });
        expect(e.asPlayerOne().playCard(theColdNeverBotheredMe)).toBeSuccessfulCommand();
        expect(
          e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "hand", cards: [loc] }] }),
        ).toBeSuccessfulCommand();
        expect(e.asPlayerOne().getCardZone(loc)).toBe("hand");
        for (const c of [x, y, z]) expect(e.asPlayerOne().getCardZone(c)).toBe("discard");
        // next location this turn costs 3 less: 5 -> 2 ink
        expect(e.asPlayerOne().playCard(loc)).toBeSuccessfulCommand();
        expect(e.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);
      });
    }
  });

  describe("Tigger PROTECTIVE CHARGE", () => {
    const mk = () => {
      const hunny = mc("Honey Pal", 2, { classifications: ["Storyborn", "Hunny"] });
      const plain = mc("Plain Pal", 2);
      const target = mc("Target", 2, { strength: 1, willpower: 6 });
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: tiggerHunnyBarbarian, isDrying: false }, { card: hunny, exerted: true, isDrying: false }, { card: plain, exerted: true, isDrying: false }], deck: 3 },
        { play: [{ card: target, exerted: true }], deck: 3 },
      );
      return { e, hunny, plain, target };
    };
    it("TIGGERHUNNYBARBARIAN|PROTECTIVECHARGE: readies chosen Hunny character, which can't quest this turn", () => {
      const { e, hunny, target } = mk();
      expect(e.asPlayerOne().challenge(tiggerHunnyBarbarian, target)).toBeSuccessfulCommand();
      settle(e.asPlayerOne(), { targets: [hunny] });
      expect(e.asPlayerOne().isExerted(hunny)).toBe(false);
      expect(e.asPlayerOne().quest(hunny).success).toBe(false);
    });
    it("TIGGERHUNNYBARBARIAN|PROTECTIVECHARGE: a non-Hunny character is not a legal choice", () => {
      const { e, plain, target } = mk();
      expect(e.asPlayerOne().challenge(tiggerHunnyBarbarian, target)).toBeSuccessfulCommand();
      settle(e.asPlayerOne(), { targets: [plain] });
      expect(e.asPlayerOne().isExerted(plain)).toBe(true);
    });
  });

  describe("Ursula's Lair SLIPPERY HALLS", () => {
    it("URSULASLAIREYEOFTHESTORM|SLIPPERYHALLS: not triggered when banished by an effect (not in a challenge)", () => {
      const resident = mc("Resident", 2);
      const kill = act("Smite", 1, [
        { type: "action", effect: { type: "banish", target: { selector: "chosen", count: 1, owner: "any", zones: ["play"], cardTypes: ["character"] } } },
      ]);
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [ursulasLairEyeOfTheStorm, { card: resident, atLocation: ursulasLairEyeOfTheStorm }], deck: 3 },
        { hand: [kill], inkwell: 1, deck: 3 },
      );
      expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(e.asPlayerTwo().playCard(kill, { targets: [resident] })).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(resident)).toBe("discard");
      // printed: "banished IN A CHALLENGE while here" - a plain banish effect must not trigger it
      settle(e.asPlayerOne());
      expect(e.asPlayerOne().getCardZone(resident)).toBe("discard");
    });
  });
});
