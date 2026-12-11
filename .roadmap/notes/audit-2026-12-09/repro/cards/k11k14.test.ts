
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockSong } from "@tcg/lorcana-engine/testing";
import { evasive } from "../../../helpers/abilities/evasive";
import { singTogether } from "../../../helpers/abilities/singTogether";
import { crikeeGoodLuckCharm } from "../../010/characters/142-cri-kee-good-luck-charm";
import { amosSladeTenaciousTracker } from "../../011/characters/180-amos-slade-tenacious-tracker";
import { sinaVigilantParent } from "../../011/characters/142-sina-vigilant-parent";
import { violetParrAtWitsEnd } from "../../012/characters/178-violet-parr-at-wits-end";
import { syndromeEvilInventor } from "../../012/characters/143-syndrome-evil-inventor";
import { moanaOfMotunui } from "../../009/characters/020-moana-of-motunui";
import { pongoDeterminedFather } from "../../009/characters/002-pongo-determined-father";
import { _4townHottestBandOfTheYear } from "../../013/characters/017-4town-hottest-band-of-the-year";
import { imNeverNotByYourSide } from "../../013/actions/033-im-never-not-by-your-side";
import { namaariHeirOfFang } from "../../004/characters/117-namaari-heir-of-fang";

const evasiveOpp = createMockCharacter({ id: "k11-evasive", name: "EvasiveOpp", cost: 1, strength: 1, willpower: 5, abilities: [evasive] });

describe("K11 Alert on missingImplementation cards", () => {
  const cases: [string, any][] = [
    ["Cri-Kee", crikeeGoodLuckCharm],
    ["Amos Slade", amosSladeTenaciousTracker],
    ["Sina", sinaVigilantParent],
    ["Violet Parr", violetParrAtWitsEnd],
    ["Syndrome", syndromeEvilInventor],
  ];
  for (const [name, card] of cases) {
    it(name + ": Alert lets it challenge an Evasive character", () => {
      const g = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [card], deck: 3 },
        { play: [{ card: evasiveOpp, exerted: true }], deck: 3 },
      );
      expect(g.asPlayerOne().getCardZone(card)).toBe("play"); // control
      console.log("K11", name, "defAbilities", JSON.stringify((card as any).abilities), "hasKeyword Alert", g.hasKeyword(card, "Alert"));
      const r = g.asPlayerOne().challenge(card, evasiveOpp);
      console.log("K11", name, "challenge", JSON.stringify(r));
      expect(r).toBeSuccessfulCommand();
    });
  }
  it("control: non-Alert, non-Evasive char cannot challenge an Evasive opponent", () => {
    const plain = createMockCharacter({ id: "k11-plain", name: "Plain", cost: 1 });
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [plain], deck: 3 }, { play: [{ card: evasiveOpp, exerted: true }], deck: 3 });
    expect(g.asPlayerOne().challenge(plain, evasiveOpp).success).toBe(false);
  });
});

describe("K12 Moana set 9 / Pongo", () => {
  const exertedPrincess = createMockCharacter({ id: "k12-exp", name: "ExertedPrincess", cost: 1, classifications: ["Storyborn", "Hero", "Princess"] });
  const readyPrincess = createMockCharacter({ id: "k12-rdy", name: "ReadyPrincess", cost: 1, classifications: ["Storyborn", "Hero", "Princess"] });
  it("Moana 009/020: only the exerted Princesses that were readied get cant-quest", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [moanaOfMotunui, { card: exertedPrincess, exerted: true }, readyPrincess], deck: 3,
    });
    expect(g.asPlayerOne().quest(moanaOfMotunui)).toBeSuccessfulCommand();
    const r = g.asPlayerOne().resolveNextBag({ resolveOptional: true });
    console.log("K12 moana resolve", JSON.stringify(r));
    expect(g.isExerted(exertedPrincess)).toBe(false); // control: readied
    console.log("K12 cant-quest exerted/ready/moana", g.hasRestriction(exertedPrincess, "cant-quest"), g.hasRestriction(readyPrincess, "cant-quest"), g.hasRestriction(moanaOfMotunui, "cant-quest"));
    expect(g.hasRestriction(exertedPrincess, "cant-quest")).toBe(true); // control
    expect(g.hasRestriction(readyPrincess, "cant-quest")).toBe(false);
  });
  it("Pongo 009/002 control: usable on own turn", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [pongoDeterminedFather], inkwell: 4, deck: 4 }, { deck: 4 });
    const own = g.asPlayerOne().activateAbility(pongoDeterminedFather, { ability: "TWILIGHT BARK" });
    expect(own).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getAvailableInk("player_one")).toBe(2);
  });
  it("Pongo 009/002: not usable on the opponent's turn", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [pongoDeterminedFather], inkwell: 4, deck: 4 }, { deck: 4 });
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.getActivePlayer()).toBe("player_two"); // control
    const opp = g.asPlayerOne().activateAbility(pongoDeterminedFather, { ability: "TWILIGHT BARK" });
    console.log("K12 pongo opp turn", JSON.stringify(opp), "ink", g.asPlayerOne().getAvailableInk("player_one"));
    expect(opp.success).toBe(false);
  });
});

describe("K13 4*Town Sing Together", () => {
  const helper = createMockCharacter({ id: "k13-helper", name: "Helper", cost: 3 });
  it("real song with Sing Together: draws a card", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [_4townHottestBandOfTheYear, helper], hand: [imNeverNotByYourSide], deck: 4 });
    console.log("K13 song abilities", JSON.stringify((imNeverNotByYourSide as any).abilities.map((a: any) => a.keyword ?? a.type)));
    const r = g.asPlayerOne().playSongTogether(imNeverNotByYourSide, [_4townHottestBandOfTheYear, helper]);
    console.log("K13 sing together", JSON.stringify(r));
    expect(r).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(imNeverNotByYourSide)).toBe("discard"); // control
    g.asPlayerOne().resolveAllBagEffects();
    console.log("K13 hand", g.asPlayerOne().getZonesCardCount().hand, "bag", g.asPlayerOne().getBagCount(), "pend", g.asPlayerOne().getPendingEffects().length);
    expect(g.asPlayerOne().getZonesCardCount().hand).toBe(1);
  });
  it("mock song with singTogether helper: draws a card", () => {
    const mock = createMockSong({ id: "k13-mock", name: "MockTogether", cost: 5, text: "x", abilities: [singTogether(5)] as any });
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [_4townHottestBandOfTheYear, helper], hand: [mock], deck: 4 });
    const r = g.asPlayerOne().playSongTogether(mock, [_4townHottestBandOfTheYear, helper]);
    expect(r).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(mock)).toBe("discard");
    g.asPlayerOne().resolveAllBagEffects();
    console.log("K13 mock hand", g.asPlayerOne().getZonesCardCount().hand);
    expect(g.asPlayerOne().getZonesCardCount().hand).toBe(1);
  });
});

describe("K14 Namaari", () => {
  it("another chosen character cannot be Namaari herself", () => {
    const oppDef = createMockCharacter({ id: "k14-def", name: "OppDef", cost: 1, strength: 1, willpower: 5 });
    const other = createMockCharacter({ id: "k14-other", name: "OtherOpp", cost: 1, strength: 1, willpower: 5 });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [namaariHeirOfFang], deck: 3 },
      { play: [{ card: oppDef, exerted: true }, other], deck: 3 },
    );
    expect(g.asPlayerOne().challenge(namaariHeirOfFang, oppDef)).toBeSuccessfulCommand();
    expect(g.getDamage?.(oppDef) ?? g.asPlayerOne().getDamage(oppDef)).toBe(2); // control: challenge dealt 2
    const bag = g.asPlayerOne().getBagEffects();
    console.log("K14 bag count", bag.length, JSON.stringify(bag).slice(0, 300));
    expect(bag.length).toBe(1); // control: trigger queued
    const r = g.asPlayerOne().resolveNextBag({ resolveOptional: true });
    console.log("K14 accept", JSON.stringify(r));
    const pend: any[] = g.asPlayerOne().getPendingEffects();
    const sc = pend[0]?.selectionContext;
    const nid = g.findCardInstanceId(namaariHeirOfFang, "play", "player_one");
    console.log("K14 pending cands", JSON.stringify(sc?.cardCandidateIds), "namaari id", nid, "pendcount", pend.length);
    expect(sc?.cardCandidateIds?.length).toBeGreaterThan(0);
    expect(sc.cardCandidateIds).not.toContain(nid);
  });
});
