import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  createMockItem,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { cybugInvasiveEnemy } from "../007/characters/127-cy-bug-invasive-enemy";
import { illuminaryTunnelsLinkedCaverns } from "../010/locations/202-illuminary-tunnels-linked-caverns";
import { johnSilverGreedyTreasureSeeker } from "../009/characters/192-john-silver-greedy-treasure-seeker";
import { robinHoodSneakySleuth } from "../005/characters/088-robin-hood-sneaky-sleuth";
import { tritonChampionOfAtlantica } from "../004/characters/158-triton-champion-of-atlantica";
import { tadashiHamadaBaymaxInventor } from "../006/characters/153-tadashi-hamada-baymax-inventor";
import { liShangNewlyPromotedP2Challenge } from "../007/characters/p2-022-li-shang-newly-promoted-challenge";
import { maximusRelentlessStallion } from "../013/characters/195-maximus-relentless-stallion";
import { grandDukeAdvisorToTheKing } from "../002/characters/009-grand-duke-advisor-to-the-king";
import { kingsSensorCore } from "../006/items/200-kings-sensor-core";
import { judyHoppsAlwaysVigilant } from "../014/characters/024-judy-hopps-always-vigilant";
import { angelaNightWarrior } from "../011/characters/187-angela-night-warrior";
import { fredGiantsized } from "../008/characters/098-fred-giant-sized";
import { boPeepCaringShepherd } from "../012/characters/013-bo-peep-caring-shepherd";
import { theMadrigalFamilyEveryGeneration } from "../013/characters/030-the-madrigal-family-every-generation";
import { hanasInkcaster } from "../013/items/171-hanas-inkcaster";
import { desperatePlanEnchanted } from "../008/actions/222-desperate-plan-enchanted";

const char = (id: string, o: Record<string, unknown> = {}) =>
  createMockCharacter({ id, name: id, cost: 1, strength: 2, willpower: 3, lore: 1, ...o });
const loc = (id: string) => createMockLocation({ id, name: id, cost: 1, moveCost: 1, willpower: 5, lore: 1 });
const item = (id: string) => createMockItem({ id, name: id, cost: 1 });

describe("47 Cy-Bug - HIVE MIND", () => {
  it("+1 S for each other character you have in play (opposing characters do not count)", () => {
    const f1 = char("p5-cy-f1");
    const f2 = char("p5-cy-f2");
    const foe = char("p5-cy-foe");
    const solo = LorcanaMultiplayerTestEngine.createWithFixture({ play: [cybugInvasiveEnemy], deck: 3 });
    const base = solo.asPlayerOne().getDerivedStrengthForCard(cybugInvasiveEnemy);
    const many = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [cybugInvasiveEnemy, f1, f2], deck: 3 },
      { play: [foe], deck: 3 },
    );
    expect(many.asPlayerOne().getDerivedStrengthForCard(cybugInvasiveEnemy)).toBe(base + 2);
  });
  it("updates when another character is played", () => {
    const f1 = char("p5-cy-f3");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [cybugInvasiveEnemy], hand: [f1], inkwell: 1, deck: 3 });
    const p = e.asPlayerOne();
    const s0 = p.getDerivedStrengthForCard(cybugInvasiveEnemy);
    expect(p.playCard(f1)).toBeSuccessfulCommand();
    expect(p.getDerivedStrengthForCard(cybugInvasiveEnemy)).toBe(s0 + 1);
  });
});

describe("48 Illuminary Tunnels - SUBTERRANEAN NETWORK", () => {
  it("while you have a character here: +1 L per other location you have in play", () => {
    const l2 = loc("p5-ill-l2");
    const l3 = loc("p5-ill-l3");
    const walker = char("p5-ill-walker");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [illuminaryTunnelsLinkedCaverns, l2, l3, walker],
      inkwell: illuminaryTunnelsLinkedCaverns.moveCost ?? 0,
      deck: 3,
    });
    const p = e.asPlayerOne();
    const base = p.getCardLore(illuminaryTunnelsLinkedCaverns);
    expect(p.moveCharacterToLocation(walker, illuminaryTunnelsLinkedCaverns)).toBeSuccessfulCommand();
    expect(p.getCardLore(illuminaryTunnelsLinkedCaverns)).toBe(base + 2);
  });
  it("without a character here: no bonus", () => {
    const l2 = loc("p5-ill-l2b");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [illuminaryTunnelsLinkedCaverns, l2], deck: 3 });
    const solo = LorcanaMultiplayerTestEngine.createWithFixture({ play: [illuminaryTunnelsLinkedCaverns], deck: 3 });
    expect(e.asPlayerOne().getCardLore(illuminaryTunnelsLinkedCaverns)).toBe(
      solo.asPlayerOne().getCardLore(illuminaryTunnelsLinkedCaverns),
    );
  });
});

describe("49 John Silver - CHART YOUR OWN COURSE", () => {
  it("for each location you have in play: Resist +1 and +1 L", () => {
    const l1 = loc("p5-js-l1");
    const l2 = loc("p5-js-l2");
    const solo = LorcanaMultiplayerTestEngine.createWithFixture({ play: [johnSilverGreedyTreasureSeeker], deck: 3 });
    const base = solo.asPlayerOne().getCardLore(johnSilverGreedyTreasureSeeker);
    expect(solo.asPlayerOne().getKeywordValue(johnSilverGreedyTreasureSeeker, "Resist") ?? 0).toBe(0);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [johnSilverGreedyTreasureSeeker, l1, l2], deck: 3 });
    expect(e.asPlayerOne().getCardLore(johnSilverGreedyTreasureSeeker)).toBe(base + 2);
    expect(e.asPlayerOne().getKeywordValue(johnSilverGreedyTreasureSeeker, "Resist")).toBe(2);
  });
});

describe("50 Robin Hood - Sneaky Sleuth - CLEVER PLAN", () => {
  it("+1 L for each opposing damaged character (own damaged and undamaged opposing do not count)", () => {
    const d1 = char("p5-rh-d1", { willpower: 5 });
    const d2 = char("p5-rh-d2", { willpower: 5 });
    const und = char("p5-rh-und", { willpower: 5 });
    const mine = char("p5-rh-mine", { willpower: 5 });
    const solo = LorcanaMultiplayerTestEngine.createWithFixture({ play: [robinHoodSneakySleuth], deck: 3 });
    const base = solo.asPlayerOne().getCardLore(robinHoodSneakySleuth);
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [robinHoodSneakySleuth, { card: mine, damage: 1 }], deck: 3 },
      { play: [{ card: d1, damage: 1 }, { card: d2, damage: 2 }, und], deck: 3 },
    );
    expect(e.asPlayerOne().getCardLore(robinHoodSneakySleuth)).toBe(base + 2);
  });
});

describe("51 Triton - Champion of Atlantica - IMPOSING PRESENCE", () => {
  it("opposing characters get -1 S for each location you have in play; yours do not", () => {
    const l1 = loc("p5-tri-l1");
    const l2 = loc("p5-tri-l2");
    const foe = char("p5-tri-foe", { strength: 4 });
    const mine = char("p5-tri-mine", { strength: 4 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [tritonChampionOfAtlantica, l1, l2, mine], deck: 3 },
      { play: [foe], deck: 3 },
    );
    expect(e.asPlayerTwo().getDerivedStrengthForCard(foe)).toBe(2);
    expect(e.asPlayerOne().getDerivedStrengthForCard(mine)).toBe(4);
  });
});

describe("60/61 Tadashi Hamada - LET'S GET BACK TO WORK", () => {
  it("+1 S and +1 W for each item you have in play (opposing items do not count)", () => {
    const i1 = item("p5-tad-i1");
    const i2 = item("p5-tad-i2");
    const oppItem = item("p5-tad-oi");
    const solo = LorcanaMultiplayerTestEngine.createWithFixture({ play: [tadashiHamadaBaymaxInventor], deck: 3 });
    const s0 = solo.asPlayerOne().getDerivedStrengthForCard(tadashiHamadaBaymaxInventor);
    const w0 = solo.asPlayerOne().getDerivedWillpowerForCard(tadashiHamadaBaymaxInventor);
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [tadashiHamadaBaymaxInventor, i1, i2], deck: 3 },
      { play: [oppItem], deck: 3 },
    );
    expect(e.asPlayerOne().getDerivedStrengthForCard(tadashiHamadaBaymaxInventor)).toBe(s0 + 2);
    expect(e.asPlayerOne().getDerivedWillpowerForCard(tadashiHamadaBaymaxInventor)).toBe(w0 + 2);
  });
});

describe("62 Li Shang (Challenge) - I WON'T LET YOU DOWN", () => {
  it("can challenge ready characters; other characters cannot", () => {
    const foe = char("p5-ls-foe");
    const other = char("p5-ls-other");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [liShangNewlyPromotedP2Challenge, other], deck: 3 },
      { play: [foe], deck: 3 },
    );
    const p = e.asPlayerOne();
    expect(p.challenge(other, foe)).not.toBeSuccessfulCommand();
    expect(p.challenge(liShangNewlyPromotedP2Challenge, foe)).toBeSuccessfulCommand();
  });
});

describe("63 Maximus - NO ESCAPE (#2: can challenge ready characters)", () => {
  it("only after you discarded a card this turn: Challenger +2 and can challenge ready characters", () => {
    const foe = char("p5-max-foe", { willpower: 6 });
    const fodder = char("p5-max-fodder");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [maximusRelentlessStallion], hand: [desperatePlanEnchanted, fodder], inkwell: desperatePlanEnchanted.cost, deck: 5 },
      { play: [foe], deck: 3 },
    );
    const p = e.asPlayerOne();
    expect(p.getKeywordValue(maximusRelentlessStallion, "Challenger") ?? 0).toBe(0);
    expect(p.challenge(maximusRelentlessStallion, foe)).not.toBeSuccessfulCommand();
    expect(p.playCard(desperatePlanEnchanted)).toBeSuccessfulCommand();
    expect(p.respondWith(fodder)).toBeSuccessfulCommand();
    expect(p.getCardZone(fodder)).toBe("discard");
    expect(p.getKeywordValue(maximusRelentlessStallion, "Challenger")).toBe(2);
    expect(p.challenge(maximusRelentlessStallion, foe)).toBeSuccessfulCommand();
  });
});

describe("64 Grand Duke - YES, YOUR MAJESTY", () => {
  it("Prince, Princess, King and Queen characters get +1 S; others do not", () => {
    const mk = (id: string, c: string) => char(id, { classifications: ["Storyborn", c] });
    const prince = mk("p5-gd-prince", "Prince");
    const princess = mk("p5-gd-princess", "Princess");
    const king = mk("p5-gd-king", "King");
    const queen = mk("p5-gd-queen", "Queen");
    const knight = mk("p5-gd-knight", "Knight");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [grandDukeAdvisorToTheKing, prince, princess, king, queen, knight],
      deck: 3,
    });
    const p = e.asPlayerOne();
    for (const c of [prince, princess, king, queen]) expect(p.getDerivedStrengthForCard(c)).toBe(3);
    expect(p.getDerivedStrengthForCard(knight)).toBe(2);
  });
});

describe("65 King's Sensor Core - SYMBOL OF ROYALTY", () => {
  it("Prince and King characters gain Resist +1; Princess does not", () => {
    const mk = (id: string, c: string) => char(id, { classifications: ["Storyborn", c] });
    const prince = mk("p5-ksc-prince", "Prince");
    const king = mk("p5-ksc-king", "King");
    const princess = mk("p5-ksc-princess", "Princess");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [kingsSensorCore, prince, king, princess], deck: 3 });
    const p = e.asPlayerOne();
    expect(p.getKeywordValue(prince, "Resist")).toBe(1);
    expect(p.getKeywordValue(king, "Resist")).toBe(1);
    expect(p.getKeywordValue(princess, "Resist") ?? 0).toBe(0);
  });
});

describe("66 Judy Hopps - Always Vigilant - GOT YOU NOW", () => {
  it("played another character this turn: may banish chosen character with 5 S or more", () => {
    const warmup = char("p5-judy-warm");
    const big = char("p5-judy-big", { strength: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [warmup, judyHoppsAlwaysVigilant], inkwell: 1 + judyHoppsAlwaysVigilant.cost, deck: 3 },
      { play: [big], deck: 3 },
    );
    const p = e.asPlayerOne();
    expect(p.playCard(warmup)).toBeSuccessfulCommand();
    expect(p.playCard(judyHoppsAlwaysVigilant)).toBeSuccessfulCommand();
    expect(p.resolvePendingByCard(judyHoppsAlwaysVigilant, { resolveOptional: true, targets: [big] })).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(big)).toBe("discard");
  });
  it("Judy is the first character played this turn: no trigger effect", () => {
    const big = char("p5-judy-big2", { strength: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [judyHoppsAlwaysVigilant], inkwell: judyHoppsAlwaysVigilant.cost, deck: 3 },
      { play: [big], deck: 3 },
    );
    const p = e.asPlayerOne();
    expect(p.playCard(judyHoppsAlwaysVigilant)).toBeSuccessfulCommand();
    p.resolveAllBagEffects();
    expect(p.getPendingEffects()).toHaveLength(0);
    expect(e.asPlayerTwo().getCardZone(big)).toBe("play");
  });
  it("a character with 4 S is not a legal choice", () => {
    const warmup = char("p5-judy-warm3");
    const four = char("p5-judy-four", { strength: 4 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [warmup, judyHoppsAlwaysVigilant], inkwell: 1 + judyHoppsAlwaysVigilant.cost, deck: 3 },
      { play: [four], deck: 3 },
    );
    const p = e.asPlayerOne();
    expect(p.playCard(warmup)).toBeSuccessfulCommand();
    expect(p.playCard(judyHoppsAlwaysVigilant)).toBeSuccessfulCommand();
    p.resolvePendingByCard(judyHoppsAlwaysVigilant, { resolveOptional: true, targets: [four] });
    expect(e.asPlayerTwo().getCardZone(four)).toBe("play");
  });
});

describe("67 Angela - Night Warrior - SHADOW POWER", () => {
  it("play: chosen character gains Challenger +2 and Resist +2 until the start of your next turn", () => {
    const ally = char("p5-ang-ally");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [angelaNightWarrior], play: [ally], inkwell: angelaNightWarrior.cost, deck: 5 },
      { deck: 5 },
    );
    const p = e.asPlayerOne();
    expect(p.playCard(angelaNightWarrior)).toBeSuccessfulCommand();
    expect(p.resolvePendingByCard(angelaNightWarrior, { resolveOptional: true, targets: [ally] })).toBeSuccessfulCommand();
    expect(p.getKeywordValue(ally, "Challenger")).toBe(2);
    expect(p.getKeywordValue(ally, "Resist")).toBe(2);
    expect(p.passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getKeywordValue(ally, "Resist")).toBe(2); // still active during opponent's turn
    expect(e.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getKeywordValue(ally, "Resist") ?? 0).toBe(0); // expired at start of your next turn
    expect(e.asPlayerOne().getKeywordValue(ally, "Challenger") ?? 0).toBe(0);
  });
});

describe("68 Fred - Giant-Sized - I LIKE WHERE THIS IS HEADING", () => {
  it("quest: reveal until a Floodborn character, put it into hand, shuffle the rest into the deck", () => {
    const fb = char("p5-fred-fb", { classifications: ["Floodborn"] });
    const n1 = char("p5-fred-n1");
    const n2 = char("p5-fred-n2");
    const n3 = char("p5-fred-n3");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [fredGiantsized],
      deck: [n3, fb, n2, n1], // top = last
    });
    const p = e.asPlayerOne();
    expect(p.quest(fredGiantsized)).toBeSuccessfulCommand();
    p.resolveAllBagEffects();
    expect(p.getCardZone(fb)).toBe("hand");
    expect(p.getZonesCardCount().hand).toBe(1);
    expect(p.getZonesCardCount().deck).toBe(3);
    expect(p.getCardZone(n1)).toBe("deck");
    expect(p.getCardZone(n2)).toBe("deck");
    expect(p.getCardZone(n3)).toBe("deck");
  });
});

describe("69 Bo Peep - Caring Shepherd - SOMEBODY DO SOMETHING!", () => {
  it("your characters named Woody gain Bodyguard; others do not", () => {
    const woody = createMockCharacter({ id: "p5-bp-woody", name: "Woody", cost: 1, strength: 2, willpower: 3 });
    const buzz = char("p5-bp-buzz");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [boPeepCaringShepherd, woody, buzz], deck: 3 });
    const p = e.asPlayerOne();
    expect(p.hasKeyword(woody, "Bodyguard")).toBe(true);
    expect(p.hasKeyword(buzz, "Bodyguard")).toBe(false);
  });
  it("an opposing challenger must choose the exerted Woody over another exerted character", () => {
    const woody = createMockCharacter({ id: "p5-bp-woody2", name: "Woody", cost: 1, strength: 2, willpower: 3 });
    const buzz = char("p5-bp-buzz2");
    const attacker = char("p5-bp-att", { strength: 1, willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [boPeepCaringShepherd, { card: woody, exerted: true }, { card: buzz, exerted: true }], deck: 3 },
      { play: [attacker], deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    const p2 = e.asPlayerTwo();
    expect(p2.challenge(attacker, buzz)).not.toBeSuccessfulCommand();
    expect(p2.challenge(attacker, woody)).toBeSuccessfulCommand();
  });
});

describe("70 The Madrigal Family - Every Generation - FAMILY BLESSINGS", () => {
  const healer = createMockItem({
    id: "p5-mad-healer",
    name: "Healer",
    cost: 1,
    abilities: [
      {
        id: "p5-mad-healer-1",
        type: "activated",
        name: "HEAL",
        text: "{E} - Remove up to 1 damage from chosen character.",
        cost: { exert: true },
        effect: {
          type: "remove-damage",
          amount: 1,
          target: { selector: "chosen", count: 1, owner: "any", zones: ["play"], cardTypes: ["character"] },
        },
      },
    ],
  });
  it("once during your turn, removing damage from your character: top card of deck into inkwell facedown and exerted", () => {
    const hurt = char("p5-mad-hurt", { willpower: 6 });
    const hurtOpp = char("p5-mad-hurtopp", { willpower: 6 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [theMadrigalFamilyEveryGeneration, hanasInkcaster, healer, { card: hurt, damage: 4 }], deck: 5 },
      { play: [{ card: hurtOpp, damage: 2 }], deck: 3 },
    );
    const p = e.asPlayerOne();
    const ink0 = p.getZonesCardCount().inkwell;
    // removing damage from an opposing character does not trigger
    expect(p.activateAbility(healer, { ability: "HEAL", targets: [hurtOpp] })).toBeSuccessfulCommand();
    p.resolveAllBagEffects();
    expect(p.getZonesCardCount().inkwell).toBe(ink0);
    // first removal from your own character triggers
    expect(p.activateAbility(hanasInkcaster, { ability: "REJUVENATING FLOURISH", targets: [hurt] })).toBeSuccessfulCommand();
    p.resolveAllBagEffects();
    expect(p.getZonesCardCount().inkwell).toBe(ink0 + 1);
    const inkIds = e.getCardInstanceIdsInZone("inkwell", PLAYER_ONE);
    const newest = inkIds[inkIds.length - 1]!;
    expect(e.isExerted(newest)).toBe(true);
    expect(e.isCardFaceDown(newest, "inkwell", PLAYER_ONE)).toBe(true);
  });
  it("only once per turn: a second removal from your characters does not add another card", () => {
    const hurt = char("p5-mad-hurt2", { willpower: 8 });
    const healer2 = createMockItem({ ...healer, id: "p5-mad-healer2", name: "Healer Two" } as never);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [theMadrigalFamilyEveryGeneration, hanasInkcaster, healer, { card: hurt, damage: 5 }],
      deck: 6,
    });
    const p = e.asPlayerOne();
    const ink0 = p.getZonesCardCount().inkwell;
    expect(p.activateAbility(hanasInkcaster, { ability: "REJUVENATING FLOURISH", targets: [hurt] })).toBeSuccessfulCommand();
    p.resolveAllBagEffects();
    expect(p.activateAbility(healer, { ability: "HEAL", targets: [hurt] })).toBeSuccessfulCommand();
    p.resolveAllBagEffects();
    expect(p.getZonesCardCount().inkwell).toBe(ink0 + 1);
    void healer2;
  });
});
