import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
  createMockItem,
  createMockLocation,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { mysticalRose } from "../004/items/064-mystical-rose";
import { namaariSinglemindedRival } from "../008/characters/198-namaari-single-minded-rival";
import { naveensUkulele } from "../006/items/031-naveens-ukulele";
import { ohanaMeansFamilyEnchanted } from "../011/actions/224-ohana-means-family-enchanted";
import { prototypeChemBall } from "../014/items/167-prototype-chem-ball";
import { redAlert } from "../013/actions/135-red-alert";
import { riveraFamilyPhoto } from "../014/items/132-rivera-family-photo";
import { secondStarToTheRight } from "../004/actions/061-second-star-to-the-right";
import { simbaPrideProtector } from "../006/characters/020-simba-pride-protector";
import { snowballFight } from "../011/actions/095-snowball-fight";
import { theLamp } from "../003/items/064-the-lamp";
import { theQueenCommandingPresence } from "../002/characters/026-the-queen-commanding-presence";
import { wasabiMethodicalEngineer } from "../006/characters/149-wasabi-methodical-engineer";
import { weCouldBeImmortalsEnchanted } from "../006/actions/219-we-could-be-immortals-enchanted";
import { wrongLever } from "../008/actions/116-wrong-lever";
import { pullTheLever } from "../008/actions/080-pull-the-lever";
const mc = (id: string, name: string, cost = 2, extra: Record<string, unknown> = {}) => createMockCharacter({ id, name, cost, ...extra } as never);
const fill = mc("p37c-fill", "Filler", 1);
const drain = (e: LorcanaMultiplayerTestEngine, p: "asPlayerOne" | "asPlayerTwo" = "asPlayerOne") => e[p]().resolveAllBagEffects({ maxIterations: 15 });

describe("Mystical Rose / DISPEL THE ENTANGLEMENT", () => {
  const beast = mc("p37c-beast", "Beast", 4, { lore: 1 });
  const belle = mc("p37c-belle", "Belle", 4);
  const ally = mc("p37c-ally", "Damaged Ally", 2);
  const foe = mc("p37c-foe", "Foe", 2);
  it("probe: Beast gets +2 lore this turn; with Belle in play, up to 3 damage moves to the opposing character", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [mysticalRose, beast, belle, ally], deck: 3 }, { play: [foe], deck: 3 });
    e.asServer().manualSetDamage(ally, 3);
    const base = e.asPlayerOne().getCardLore(beast);
    expect(e.asPlayerOne().activateAbility(mysticalRose, { targets: [beast, ally, foe] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardLore(beast)).toBe(base + 2);
    expect(e.asPlayerOne().getDamage(ally)).toBe(0);
    expect(e.asPlayerTwo().getDamage(foe)).toBe(3);
    expect(e.asPlayerOne().getCardZone(mysticalRose)).toBe("discard");
  });
  it("probe: without Belle only the lore bonus applies (damage stays)", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [mysticalRose, beast, ally], deck: 3 }, { play: [foe], deck: 3 });
    e.asServer().manualSetDamage(ally, 3);
    const base = e.asPlayerOne().getCardLore(beast);
    expect(e.asPlayerOne().activateAbility(mysticalRose, { targets: [beast, ally, foe] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardLore(beast)).toBe(base + 2);
    expect(e.asPlayerOne().getDamage(ally)).toBe(3);
    expect(e.asPlayerTwo().getDamage(foe)).toBe(0);
  });
});

describe("Namaari - Single-Minded Rival / STRATEGIC EDGE", () => {
  const drawn = mc("p37c-nam-drawn", "Drawn", 1);
  const fodder = mc("p37c-nam-fodder", "Fodder", 1);
  it("probe: when played, may draw then choose-and-discard", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ deck: [fill, fill, drawn], hand: [namaariSinglemindedRival, fodder], inkwell: 5 });
    expect(e.asPlayerOne().playCard(namaariSinglemindedRival)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(namaariSinglemindedRival, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(drawn)).toBe("hand");
    const fid = e.findCardInstanceId(fodder, "hand", "player_one");
    expect(e.asPlayerOne().resolveNextPending({ targets: [fid] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(fodder)).toBe("discard");
  });
  it("probe: at the start of my turn, may draw then choose-and-discard", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [namaariSinglemindedRival], deck: [fill, fill, fill, drawn], hand: [fodder] },
      { deck: 5 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(1);
    expect(e.asPlayerOne().resolvePendingByCard(namaariSinglemindedRival, { resolveOptional: true })).toBeSuccessfulCommand();
    const fid = e.findCardInstanceId(fodder, "hand", "player_one");
    expect(e.asPlayerOne().resolveNextPending({ targets: [fid] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(fodder)).toBe("discard");
  });
});

describe("Naveen's Ukulele / MAKE IT SING 1", () => {
  const kid = mc("p37c-uk-kid", "Kid", 1);
  const song4 = createMockSong({ id: "p37c-uk-song", name: "Song4", cost: 4, text: "x" });
  it("probe: pay 1 ink + banish: chosen character counts as +3 cost to sing this turn", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [naveensUkulele, { card: kid, isDrying: false }], hand: [song4], inkwell: 1, deck: 3 });
    expect(e.asPlayerOne().singSong(song4, kid)).not.toBeSuccessfulCommand();
    expect(e.asPlayerOne().activateAbility(naveensUkulele, { targets: [kid] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(naveensUkulele)).toBe("discard");
    expect(e.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
    expect(e.asPlayerOne().singSong(song4, kid)).toBeSuccessfulCommand();
  });
});

describe("Ohana Means Family", () => {
  const hurt = mc("p37c-ohana-hurt", "Hurt", 2, { willpower: 9 });
  it("probe: remove all damage from chosen character of mine, draw a card for each damage removed", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [ohanaMeansFamilyEnchanted], play: [{ card: hurt, damage: 3 }], inkwell: 3, deck: 6 });
    const before = e.asPlayerOne().getZonesCardCount().hand;
    expect(e.asPlayerOne().playCard(ohanaMeansFamilyEnchanted, { targets: [hurt] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getDamage(hurt)).toBe(0);
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(before - 1 + 3);
  });
  it("probe: an undamaged chosen character removes nothing and draws nothing", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [ohanaMeansFamilyEnchanted], play: [hurt], inkwell: 3, deck: 6 });
    const before = e.asPlayerOne().getZonesCardCount().hand;
    expect(e.asPlayerOne().playCard(ohanaMeansFamilyEnchanted, { targets: [hurt] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(before - 1);
  });
});

describe("Prototype Chem Ball / DESTABILIZE + ENIGMA BURST", () => {
  const mine = mc("p37c-pcb-mine", "Mine", 2);
  it("probe: Destabilize ({E}, 2 ink) banishes it; Enigma Burst on my turn: ink drop + chosen character of mine gains Resist +1", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [prototypeChemBall, mine], inkwell: 2, deck: 3 }, { deck: 3 });
    expect(e.asPlayerOne().activateAbility(prototypeChemBall, { ability: "Destabilize" })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(prototypeChemBall)).toBe("discard");
    expect(e.asPlayerOne().resolvePendingByCard(prototypeChemBall, { resolveOptional: true, targets: [mine] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.getInkDrops(PLAYER_ONE)).toBe(1);
    expect(e.getKeywordValue(mine, "Resist")).toBe(1);
  });
  it("probe: Destabilize is refused without {E}+2 ink", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [prototypeChemBall], inkwell: 1, deck: 3 });
    expect(e.asPlayerOne().activateAbility(prototypeChemBall, { ability: "Destabilize" })).not.toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(prototypeChemBall)).toBe("play");
  });
});

describe("Red Alert", () => {
  const small = mc("p37c-ra-small", "Small", 2, { strength: 3 });
  const big = mc("p37c-ra-big", "Big", 2, { strength: 4 });
  const monster = mc("p37c-ra-monster", "Monster Mate", 2, { classifications: ["Storyborn", "Monster"] });
  it("probe: banishes a chosen character with 3 S or less; 4 S is not a legal target", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [redAlert], inkwell: 4, deck: 3 }, { play: [small, big], deck: 3 });
    expect(e.asPlayerOne().playCard(redAlert, { targets: [big] })).not.toBeSuccessfulCommand();
    expect(e.asPlayerOne().playCard(redAlert, { targets: [small] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getCardZone(small)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(big)).toBe("play");
  });
  it("probe: with a Monster character in play, chosen opponent loses 1 lore", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [redAlert], play: [monster], inkwell: 4, deck: 3 }, { play: [small], lore: 5, deck: 3 });
    expect(e.asPlayerOne().playCard(redAlert, { targets: [small], playerTargets: PLAYER_TWO })).toBeSuccessfulCommand();
    drain(e);
    expect(e.getLore(PLAYER_TWO)).toBe(4);
  });
  it("probe: without a Monster character the opponent loses no lore", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [redAlert], inkwell: 4, deck: 3 }, { play: [small], lore: 5, deck: 3 });
    expect(e.asPlayerOne().playCard(redAlert, { targets: [small] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.getLore(PLAYER_TWO)).toBe(5);
  });
});

describe("Rivera Family Photo / HONOR THE PAST", () => {
  const d = (n: number) => Array.from({ length: n }, () => fill);
  it("probe: mode 1 puts the top 2 cards of my deck into my discard", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [riveraFamilyPhoto], inkwell: 1, deck: 5 });
    expect(e.asPlayerOne().activateAbility(riveraFamilyPhoto, { ability: "Honor the Past", choiceIndex: 0 })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getZonesCardCount().deck).toBe(3);
    expect(e.asPlayerOne().getZonesCardCount().discard).toBe(2);
  });
  it("probe: mode 2 with 10+ cards in discard gains 1 lore", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [riveraFamilyPhoto], inkwell: 1, discard: d(10), deck: 5 });
    expect(e.asPlayerOne().activateAbility(riveraFamilyPhoto, { ability: "Honor the Past", choiceIndex: 1 })).toBeSuccessfulCommand();
    drain(e);
    expect(e.getLore(PLAYER_ONE)).toBe(1);
  });
  it("probe: mode 2 with 9 cards in discard gains nothing", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [riveraFamilyPhoto], inkwell: 1, discard: d(9), deck: 5 });
    const r = e.asPlayerOne().activateAbility(riveraFamilyPhoto, { ability: "Honor the Past", choiceIndex: 1 });
    drain(e);
    expect(r.success ? e.getLore(PLAYER_ONE) : 0).toBe(0);
  });
});

describe("Second Star to the Right (Sing Together 10): chosen player draws 5", () => {
  it("probe: choosing myself draws 5 cards", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [secondStarToTheRight], inkwell: 10, deck: 8 }, { deck: 8 });
    const before = e.asPlayerOne().getZonesCardCount().hand;
    expect(e.asPlayerOne().playCardForPlayer(secondStarToTheRight, PLAYER_ONE)).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(before - 1 + 5);
  });
  it("probe: choosing the opponent makes them draw 5", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [secondStarToTheRight], inkwell: 10, deck: 8 }, { deck: 8 });
    const myBefore = e.asPlayerOne().getZonesCardCount().hand;
    const oppBefore = e.asPlayerTwo().getZonesCardCount().hand;
    expect(e.asPlayerOne().playCardForPlayer(secondStarToTheRight, PLAYER_TWO)).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerTwo().getZonesCardCount().hand).toBe(oppBefore + 5);
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(myBefore - 1);
  });
});

describe("Simba - Pride Protector / UNDERSTAND THE BALANCE", () => {
  const a = mc("p37c-simba-a", "A", 1);
  const b = mc("p37c-simba-b", "B", 1);
  it("probe: at end of my turn, exerted Simba may ready my other characters", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: simbaPrideProtector, exerted: true }, { card: a, exerted: true }, { card: b, exerted: true }], deck: 3 }, { deck: 3 });
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(1);
    expect(e.asPlayerOne().resolvePendingByCard(simbaPrideProtector, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().isExerted(a)).toBe(false);
    expect(e.asPlayerOne().isExerted(b)).toBe(false);
    expect(e.asPlayerOne().isExerted(simbaPrideProtector)).toBe(true);
  });
  it("probe: ready Simba -> nothing triggers", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [simbaPrideProtector, { card: a, exerted: true }], deck: 3 }, { deck: 3 });
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(0);
    expect(e.asPlayerOne().isExerted(a)).toBe(true);
  });
});

describe("Snowball Fight", () => {
  const evasive = mc("p37c-sf-eva", "Evasive Pal", 2, { abilities: [{ type: "keyword", keyword: "Evasive" }] });
  const plain = mc("p37c-sf-plain", "Plain Pal", 2);
  const discardMe = mc("p37c-sf-disc", "Discard Me", 1);
  it("probe: each opponent chooses and discards; with an Evasive character I gain 1 lore", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [snowballFight], play: [evasive], inkwell: 2, deck: 3 }, { hand: [discardMe], deck: 3 });
    expect(e.asPlayerOne().playCard(snowballFight)).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().respondWith(discardMe)).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(discardMe)).toBe("discard");
    expect(e.getLore(PLAYER_ONE)).toBe(1);
  });
  it("probe: without an Evasive character no lore", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [snowballFight], play: [plain], inkwell: 2, deck: 3 }, { hand: [discardMe], deck: 3 });
    expect(e.asPlayerOne().playCard(snowballFight)).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().respondWith(discardMe)).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(discardMe)).toBe("discard");
    expect(e.getLore(PLAYER_ONE)).toBe(0);
  });
});

describe("The Lamp / GOOD OR EVIL", () => {
  const jafar = mc("p37c-jafar", "Jafar", 2);
  const genie = mc("p37c-genie", "Genie", 2);
  const cheap = mc("p37c-lamp-cheap", "Cheap Foe", 4);
  const dear = mc("p37c-lamp-dear", "Dear Foe", 5);
  it("probe: Jafar in play -> draw 2", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [theLamp, jafar], deck: 5 });
    const before = e.asPlayerOne().getZonesCardCount().hand;
    expect(e.asPlayerOne().activateAbility(theLamp, { ability: "GOOD OR EVIL" })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(before + 2);
    expect(e.asPlayerOne().getCardZone(theLamp)).toBe("discard");
  });
  it("probe: no Jafar / Genie -> just banishes itself", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [theLamp], deck: 5 });
    const before = e.asPlayerOne().getZonesCardCount().hand;
    expect(e.asPlayerOne().activateAbility(theLamp, { ability: "GOOD OR EVIL" })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(before);
  });
  it("probe: Genie in play -> return chosen character with cost 4 or less; cost 5 is not legal", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [theLamp, genie], deck: 5 }, { play: [cheap, dear], deck: 3 });
    const r = e.asPlayerOne().activateAbility(theLamp, { ability: "GOOD OR EVIL", targets: [dear] });
    expect(r).not.toBeSuccessfulCommand();
    expect(e.asPlayerOne().activateAbility(theLamp, { ability: "GOOD OR EVIL", targets: [cheap] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerTwo().getCardZone(cheap)).toBe("hand");
    expect(e.asPlayerTwo().getCardZone(dear)).toBe("play");
  });
});

describe("The Queen - Commanding Presence / WHO IS THE FAIREST?", () => {
  const foe = mc("p37c-q-foe", "Foe", 2, { strength: 5 });
  const friend = mc("p37c-q-friend", "Friend", 2, { strength: 1 });
  it("probe: whenever she quests, chosen opposing character gets -4 S and chosen character gets +4 S this turn", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: theQueenCommandingPresence, isDrying: false }, friend], deck: 3 }, { play: [foe], deck: 3 });
    expect(e.asPlayerOne().quest(theQueenCommandingPresence)).toBeSuccessfulCommand();
    const fid = e.findCardInstanceId(foe, "play", "player_two");
    const mid = e.findCardInstanceId(friend, "play", "player_one");
    expect(e.asPlayerOne().resolvePendingByCard(theQueenCommandingPresence, { targets: [fid, mid] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getCardStrength(foe)).toBe(1);
    expect(e.asPlayerOne().getCardStrength(friend)).toBe(5);
  });
});

describe("Wasabi - Methodical Engineer / BLADES OF FURY", () => {
  const oppItem = createMockItem({ id: "p37c-was-item", name: "Opp Item", cost: 1 });
  it("probe: may banish chosen item; its player gains 1 lore", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [wasabiMethodicalEngineer], inkwell: 4, deck: 3 }, { play: [oppItem], deck: 3 });
    expect(e.asPlayerOne().playCard(wasabiMethodicalEngineer)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(wasabiMethodicalEngineer, { resolveOptional: true, targets: [oppItem] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerTwo().getCardZone(oppItem)).toBe("discard");
    expect(e.getLore(PLAYER_TWO)).toBe(1);
    expect(e.getLore(PLAYER_ONE)).toBe(0);
  });
  it("probe: declining banishes nothing and gives no lore", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [wasabiMethodicalEngineer], inkwell: 4, deck: 3 }, { play: [oppItem], deck: 3 });
    expect(e.asPlayerOne().playCard(wasabiMethodicalEngineer)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(wasabiMethodicalEngineer, { resolveOptional: false })).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(oppItem)).toBe("play");
    expect(e.getLore(PLAYER_TWO)).toBe(0);
  });
});

describe("We Could Be Immortals", () => {
  const inventor = mc("p37c-inv", "Inventor", 2, { classifications: ["Storyborn", "Inventor"] });
  const other = mc("p37c-notinv", "Not Inventor", 2);
  it("probe: Inventors gain Resist +6 this turn (others not); then this card goes into the inkwell facedown and exerted", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [weCouldBeImmortalsEnchanted], play: [inventor, other], inkwell: 4, deck: 3 });
    expect(e.asPlayerOne().playCard(weCouldBeImmortalsEnchanted)).toBeSuccessfulCommand();
    drain(e);
    expect(e.getKeywordValue(inventor, "Resist")).toBe(6);
    expect(e.hasKeyword(other, "Resist")).toBe(false);
    expect(e.asPlayerOne().getCardZone(weCouldBeImmortalsEnchanted)).toBe("inkwell");
    expect(e.isExerted(weCouldBeImmortalsEnchanted)).toBe(true);
    expect(e.isCardFaceDown(weCouldBeImmortalsEnchanted, "inkwell")).toBe(true);
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.hasKeyword(inventor, "Resist")).toBe(false);
  });
});

describe("Wrong Lever!", () => {
  const victim = mc("p37c-wl-victim", "Victim", 2);
  const deckTop = mc("p37c-wl-deck", "Deck Top", 1);
  it("probe: mode 1 returns chosen character to their player's hand", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [wrongLever], inkwell: 3, deck: 3 }, { play: [victim], deck: 3 });
    expect(e.asPlayerOne().playCardWithChoice(wrongLever, 0, { targets: [victim] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerTwo().getCardZone(victim)).toBe("hand");
  });
  it("probe: mode 2 puts ONE Pull the Lever! from my discard on the bottom of my deck and the chosen character on the bottom of its owner's deck", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [wrongLever], discard: [pullTheLever], inkwell: 3, deck: 3 }, { play: [victim], deck: [deckTop] });
    const vid = e.findCardInstanceId(victim, "play", "player_two");
    expect(e.asPlayerOne().playCardWithChoice(wrongLever, 1).success).toBe(true);
    expect(e.asPlayerOne().resolveNextPending({ targets: [vid] }).success).toBe(true);
    drain(e);
    expect(e.asPlayerOne().getCardZone(pullTheLever)).toBe("deck");
    expect(e.asPlayerTwo().getCardZone(victim)).toBe("deck");
  });
  it("probe: printed 'a Pull the Lever! card' - with TWO in my discard only ONE goes to the bottom", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [wrongLever], discard: [pullTheLever, pullTheLever], inkwell: 3, deck: 3 }, { play: [victim], deck: [deckTop] });
    const vid = e.findCardInstanceId(victim, "play", "player_two");
    expect(e.asPlayerOne().playCardWithChoice(wrongLever, 1).success).toBe(true);
    expect(e.asPlayerOne().resolveNextPending({ targets: [vid] }).success).toBe(true);
    drain(e);
    // printed: put "a Pull the Lever! card" (one) on the bottom. Deck had 3 cards: expect 3 + 1 = 4.
    expect(e.getCardInstanceIdsInZone("deck", "player_one")).toHaveLength(4);
    // discard keeps Wrong Lever! itself + the second Pull the Lever!
    expect(e.getCardInstanceIdsInZone("discard", "player_one")).toHaveLength(2);
    expect(e.asPlayerTwo().getCardZone(victim)).toBe("deck");
  });
});
