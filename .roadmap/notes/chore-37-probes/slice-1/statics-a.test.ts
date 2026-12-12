import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockAction } from "@tcg/lorcana-engine/testing";
import { agnarrKingOfArendelle } from "../011/characters/114-agnarr-king-of-arendelle";
import { aliceGrowingGirl } from "../009/characters/160-alice-growing-girl";
import { arielTreasureCollector } from "../004/characters/139-ariel-treasure-collector";
import { arielsGrottoASecretPlaceEnchanted } from "../004/locations/219-ariels-grotto-a-secret-place-enchanted";
import { booHumanChild } from "../013/characters/160-boo-human-child";
import { cardSoldiersRoyalTroops } from "../007/characters/129-card-soldiers-royal-troops";
import { cogsworthClimbingClock } from "../007/characters/130-cogsworth-climbing-clock";
import { danteStrangeAndEndearing } from "../014/characters/048-dante-strange-and-endearing";
import { donaldDuckFirstMate } from "../006/characters/080-donald-duck-first-mate";
import { donaldDuckPieSlinger } from "../005/characters/107-donald-duck-pie-slinger";
import { ernestoDeLaCruzIdolOfMillions } from "../014/characters/118-ernesto-de-la-cruz-idol-of-millions";
import { mickeyMouseCourageousSailor } from "../006/characters/115-mickey-mouse-courageous-sailor";
import { miguelRiveraStreetMusician } from "../014/characters/021-miguel-rivera-street-musician";
import { miloThatchSpiritedScholar } from "../003/characters/115-milo-thatch-spirited-scholar";
import { pachaTrekmate } from "../007/characters/102-pacha-trekmate";
import { painUnderworldImp } from "../002/characters/086-pain-underworld-imp";
import { paradiseFallsExoticDestination } from "../013/locations/108-paradise-falls-exotic-destination";
import { pepitaImeldasRightHand } from "../014/characters/119-pepita-imeldas-right-hand";
import { queenOfHeartsHaughtyMonarch } from "../008/characters/105-queen-of-hearts-haughty-monarch";
import { queenOfHeartsLosingHerTemper } from "../007/characters/122-queen-of-hearts-losing-her-temper";
import { randallBoggsEnviousCoworker } from "../013/characters/123-randall-boggs-envious-coworker";
import { ratigansPartySeedyBackRoom } from "../005/locations/136-ratigans-party-seedy-back-room";
import { roxannePowerlineFan } from "../009/characters/113-roxanne-powerline-fan";
import { starkeyHooksHenchman } from "../001/characters/191-starkey-hooks-henchman";
import { sulleyStrategicScarer } from "../013/characters/152-sulley-strategic-scarer";
import { theQueenEvilRuler } from "../012/characters/075-the-queen-evil-ruler";
import { tinkerBellSnowflakeCollectorP3Challenge } from "../011/characters/p3-033-tinker-bell-snowflake-collector-challenge";
import { ursulasGardenFullOfTheUnfortunate } from "../004/locations/102-ursulas-garden-full-of-the-unfortunate";
import { wasabiCalledIntoBattle } from "../014/characters/125-wasabi-called-into-battle";
import { filler, strBuff, item, song, loc, createMockCharacter } from "./_h";

const E = LorcanaMultiplayerTestEngine;
const S = (e: InstanceType<typeof E>, c: any) => e.asPlayerOne().getCardStrength(c);
const L = (e: InstanceType<typeof E>, c: any) => e.asPlayerOne().getCardLore(c);

describe("statics-a", () => {
  // ---- row 0
  it("AGNARRKINGOFARENDELLE|PROTECTIVEINSTINCT: +2 S only with a Queen of yours in play", () => {
    const queen = filler("queen", { classifications: ["Storyborn", "Queen"] });
    const notQueen = filler("notqueen", { classifications: ["Storyborn", "King"] });
    const without = E.createWithFixture({ play: [agnarrKingOfArendelle, notQueen], deck: 2 });
    expect(S(without, agnarrKingOfArendelle)).toBe(3);
    const withQ = E.createWithFixture({ play: [agnarrKingOfArendelle, queen], deck: 2 });
    expect(S(withQ, agnarrKingOfArendelle)).toBe(5);
  });

  // ---- rows 1,2
  for (const key of ["ALICEGROWINGGIRL|WHATDIDIDO", "ALICEGROWINGGIRL|WHATDIDIDO@2-213"]) {
    it(key + ": +4 L at 10+ S, none at 9 S", () => {
      const nine = E.createWithFixture({ play: [aliceGrowingGirl, strBuff("alice8", 8)] });
      expect(S(nine, aliceGrowingGirl)).toBe(9);
      expect(L(nine, aliceGrowingGirl)).toBe(1);
      const ten = E.createWithFixture({ play: [aliceGrowingGirl, strBuff("alice9", 9)] });
      expect(S(ten, aliceGrowingGirl)).toBe(10);
      expect(L(ten, aliceGrowingGirl)).toBe(5);
    });
  }

  // ---- row 7
  it("ARIELTREASURECOLLECTOR|THEGIRLWHOHASEVERYTHING: +2 L only with strictly more items than each opponent", () => {
    const more = E.createWithFixture({ play: [arielTreasureCollector, item("a1")] }, { play: [] });
    expect(L(more, arielTreasureCollector)).toBe(5);
    const tie = E.createWithFixture({ play: [arielTreasureCollector, item("a2")] }, { play: [item("b2")] });
    expect(L(tie, arielTreasureCollector)).toBe(3);
    const fewer = E.createWithFixture({ play: [arielTreasureCollector] }, { play: [item("b3")] });
    expect(L(fewer, arielTreasureCollector)).toBe(3);
  });

  // ---- row 8
  it("ARIELSGROTTOASECRETPLACE|TREASURETROVE: +2 L with 3+ items, not with 2", () => {
    const two = E.createWithFixture({ play: [arielsGrottoASecretPlaceEnchanted, item("g1"), item("g2")] });
    expect(two.asPlayerOne().getCard(arielsGrottoASecretPlaceEnchanted).lore).toBe(0);
    const three = E.createWithFixture({ play: [arielsGrottoASecretPlaceEnchanted, item("g1"), item("g2"), item("g3")] });
    expect(three.asPlayerOne().getCard(arielsGrottoASecretPlaceEnchanted).lore).toBe(2);
  });

  // ---- row 9
  it("BOOHUMANCHILD|MAKINGMEMORIES: +2 L with 5+ cards in inkwell, not 4", () => {
    const four = E.createWithFixture({ play: [booHumanChild], inkwell: 4, deck: 2 });
    expect(L(four, booHumanChild)).toBe(1);
    const five = E.createWithFixture({ play: [booHumanChild], inkwell: 5, deck: 2 });
    expect(L(five, booHumanChild)).toBe(3);
  });

  // ---- row 11
  it("CARDSOLDIERSROYALTROOPS|TAKEPOINT: +2 S while any damaged character is in play (either side)", () => {
    const none = E.createWithFixture({ play: [cardSoldiersRoyalTroops, filler("c0")] });
    expect(S(none, cardSoldiersRoyalTroops)).toBe(1);
    const mine = E.createWithFixture({ play: [cardSoldiersRoyalTroops, { card: filler("c1"), damage: 1 }] });
    expect(S(mine, cardSoldiersRoyalTroops)).toBe(3);
    const theirs = E.createWithFixture({ play: [cardSoldiersRoyalTroops] }, { play: [{ card: filler("c2"), damage: 1 }] });
    expect(S(theirs, cardSoldiersRoyalTroops)).toBe(3);
  });

  // ---- row 12
  it("COGSWORTHCLIMBINGCLOCK|STILLUSEFUL: +2 S with an item card in YOUR discard only", () => {
    const none = E.createWithFixture({ play: [cogsworthClimbingClock], discard: [filler("d0")] });
    expect(S(none, cogsworthClimbingClock)).toBe(3);
    const mine = E.createWithFixture({ play: [cogsworthClimbingClock], discard: [item("d1")] });
    expect(S(mine, cogsworthClimbingClock)).toBe(5);
    const theirs = E.createWithFixture({ play: [cogsworthClimbingClock] }, { discard: [item("d2")] });
    expect(S(theirs, cogsworthClimbingClock)).toBe(3);
  });

  // ---- row 13
  it("DANTESTRANGEANDENDEARING|DIGGINGINTHETRASH: +1 L with 10+ cards in your discard, not 9", () => {
    const nine = E.createWithFixture({ play: [danteStrangeAndEndearing], discard: 9, deck: 2 });
    expect(L(nine, danteStrangeAndEndearing)).toBe(1);
    const ten = E.createWithFixture({ play: [danteStrangeAndEndearing], discard: 10, deck: 2 });
    expect(L(ten, danteStrangeAndEndearing)).toBe(2);
  });

  // ---- row 14
  it("DONALDDUCKFIRSTMATE|CAPTAINONDECK: +2 L only with a Captain of yours in play", () => {
    const no = E.createWithFixture({ play: [donaldDuckFirstMate, filler("cap0", { classifications: ["Storyborn", "Pirate"] })] });
    expect(L(no, donaldDuckFirstMate)).toBe(1);
    const yes = E.createWithFixture({ play: [donaldDuckFirstMate, filler("cap1", { classifications: ["Storyborn", "Captain"] })] });
    expect(L(yes, donaldDuckFirstMate)).toBe(3);
  });

  // ---- row 15 (2026 promo printing has no engine card file; probes the Pie Slinger definition)
  it("DONALDDUCKPIESLINGERMAGICALPLACES2026|RAGINGDUCK: +6 S while an opponent has 10+ lore (not your own)", () => {
    const opp9 = E.createWithFixture({ play: [donaldDuckPieSlinger] }, { lore: 9 });
    expect(S(opp9, donaldDuckPieSlinger)).toBe(3);
    const opp10 = E.createWithFixture({ play: [donaldDuckPieSlinger] }, { lore: 10 });
    expect(S(opp10, donaldDuckPieSlinger)).toBe(9);
    const own10 = E.createWithFixture({ play: [donaldDuckPieSlinger], lore: 10 });
    expect(S(own10, donaldDuckPieSlinger)).toBe(3);
  });

  // ---- row 16
  it("ERNESTODELACRUZIDOLOFMILLIONS|TOPTHECHARTS: +1 L only with a SONG in an OPPONENT's discard", () => {
    const own = E.createWithFixture({ play: [ernestoDeLaCruzIdolOfMillions], discard: [song("e1")] });
    expect(L(own, ernestoDeLaCruzIdolOfMillions)).toBe(1);
    const nonSong = E.createWithFixture({ play: [ernestoDeLaCruzIdolOfMillions] }, { discard: [createMockAction({ id: "p37-e-act", name: "P37 act", cost: 1, text: "x" } as never)] });
    expect(L(nonSong, ernestoDeLaCruzIdolOfMillions)).toBe(1);
    const opp = E.createWithFixture({ play: [ernestoDeLaCruzIdolOfMillions] }, { discard: [song("e2")] });
    expect(L(opp, ernestoDeLaCruzIdolOfMillions)).toBe(2);
  });

  // ---- row 19
  it("MICKEYMOUSECOURAGEOUSSAILOR|SOLIDGROUND: +2 S only while at a location", () => {
    const l = loc("l19");
    const away = E.createWithFixture({ play: [mickeyMouseCourageousSailor, l] });
    expect(S(away, mickeyMouseCourageousSailor)).toBe(2);
    const here = E.createWithFixture({ play: [l, { card: mickeyMouseCourageousSailor, atLocation: l }] });
    expect(S(here, mickeyMouseCourageousSailor)).toBe(4);
  });

  // ---- rows 21,22
  for (const key of ["MIGUELRIVERASTREETMUSICIAN|SHARETHEMUSIC", "MIGUELRIVERASTREETMUSICIAN|SHARETHEMUSIC@14-224"]) {
    it(key + ": +1 L and Singer 3 with a song in your discard", () => {
      const none = E.createWithFixture({ play: [miguelRiveraStreetMusician], discard: [filler("m0")] });
      expect(L(none, miguelRiveraStreetMusician)).toBe(1);
      expect(none.asPlayerOne().hasKeyword(miguelRiveraStreetMusician, "Singer")).toBe(false);
      const yes = E.createWithFixture({ play: [miguelRiveraStreetMusician], discard: [song("m1")] });
      expect(L(yes, miguelRiveraStreetMusician)).toBe(2);
      expect(yes.asPlayerOne().getKeywordValue(miguelRiveraStreetMusician, "Singer")).toBe(3);
    });
  }

  // ---- row 24
  it("MILOTHATCHSPIRITEDSCHOLAR|IMYOURMAN: +2 S only while at a location", () => {
    const l = loc("l24");
    const away = E.createWithFixture({ play: [miloThatchSpiritedScholar, l] });
    expect(S(away, miloThatchSpiritedScholar)).toBe(2);
    const here = E.createWithFixture({ play: [l, { card: miloThatchSpiritedScholar, atLocation: l }] });
    expect(S(here, miloThatchSpiritedScholar)).toBe(4);
  });

  // ---- row 26
  it("PACHATREKMATE|FULLPACK: +2 L only with strictly more cards in hand than each opponent", () => {
    const more = E.createWithFixture({ play: [pachaTrekmate], hand: 3, deck: 2 }, { hand: 2 });
    expect(L(more, pachaTrekmate)).toBe(3);
    const tie = E.createWithFixture({ play: [pachaTrekmate], hand: 2, deck: 2 }, { hand: 2 });
    expect(L(tie, pachaTrekmate)).toBe(1);
    const fewer = E.createWithFixture({ play: [pachaTrekmate], hand: 1, deck: 2 }, { hand: 2 });
    expect(L(fewer, pachaTrekmate)).toBe(1);
  });

  // ---- row 27
  it("PAINUNDERWORLDIMP|COMINGYOURMOSTLUGUBRIOUSNESS: +2 L at 5+ S, none at 4", () => {
    const four = E.createWithFixture({ play: [painUnderworldImp, strBuff("pain3", 3)] });
    expect(S(four, painUnderworldImp)).toBe(4);
    expect(L(four, painUnderworldImp)).toBe(1);
    const five = E.createWithFixture({ play: [painUnderworldImp, strBuff("pain4", 4)] });
    expect(S(five, painUnderworldImp)).toBe(5);
    expect(L(five, painUnderworldImp)).toBe(3);
  });

  // ---- row 28
  it("PARADISEFALLSEXOTICDESTINATION|QUITEASIGHT: +3 L only with a character of yours here", () => {
    const v = filler("v28");
    const empty = E.createWithFixture({ play: [paradiseFallsExoticDestination, v] });
    expect(empty.asPlayerOne().getCard(paradiseFallsExoticDestination).lore).toBe(1);
    const here = E.createWithFixture({ play: [paradiseFallsExoticDestination, { card: v, atLocation: paradiseFallsExoticDestination }] });
    expect(here.asPlayerOne().getCard(paradiseFallsExoticDestination).lore).toBe(4);
  });

  // ---- rows 29,32 (S) 30,31 (L)
  for (const key of ["PEPITAIMELDASRIGHTHAND|ANCESTRALWISDOM", "PEPITAIMELDASRIGHTHAND|ANCESTRALWISDOM@14-233"]) {
    it(key + ": +2 S at 10+ cards in discard, none at 9", () => {
      const nine = E.createWithFixture({ play: [pepitaImeldasRightHand], discard: 9, deck: 2 });
      expect(S(nine, pepitaImeldasRightHand)).toBe(4);
      const ten = E.createWithFixture({ play: [pepitaImeldasRightHand], discard: 10, deck: 2 });
      expect(S(ten, pepitaImeldasRightHand)).toBe(6);
    });
  }
  for (const key of ["PEPITAIMELDASRIGHTHAND|ANCESTRALWISDOM#2", "PEPITAIMELDASRIGHTHAND|ANCESTRALWISDOM#2@14-233"]) {
    it(key + ": +2 L at 10+ cards in discard, none at 9", () => {
      const nine = E.createWithFixture({ play: [pepitaImeldasRightHand], discard: 9, deck: 2 });
      expect(L(nine, pepitaImeldasRightHand)).toBe(1);
      const ten = E.createWithFixture({ play: [pepitaImeldasRightHand], discard: 10, deck: 2 });
      expect(L(ten, pepitaImeldasRightHand)).toBe(3);
    });
  }

  // ---- row 33
  it("QUEENOFHEARTSHAUGHTYMONARCH|COUNTOFF: +3 L with 5+ damaged characters in play (both sides), not 4", () => {
    const d = (id: string) => ({ card: filler(id), damage: 1 });
    const four = E.createWithFixture({ play: [queenOfHeartsHaughtyMonarch, d("q1"), d("q2"), d("q3")] }, { play: [d("q4")] });
    expect(L(four, queenOfHeartsHaughtyMonarch)).toBe(3);
    const five = E.createWithFixture({ play: [queenOfHeartsHaughtyMonarch, d("q5"), d("q6"), d("q7")] }, { play: [d("q8"), d("q9")] });
    expect(L(five, queenOfHeartsHaughtyMonarch)).toBe(6);
  });

  // ---- row 34
  it("QUEENOFHEARTSLOSINGHERTEMPER|ROYALPAIN: +3 S only while she has damage", () => {
    const clean = E.createWithFixture({ play: [queenOfHeartsLosingHerTemper] });
    expect(S(clean, queenOfHeartsLosingHerTemper)).toBe(1);
    const dmg = E.createWithFixture({ play: [{ card: queenOfHeartsLosingHerTemper, damage: 1 }] });
    expect(S(dmg, queenOfHeartsLosingHerTemper)).toBe(4);
  });

  // ---- row 35
  it("RANDALLBOGGSENVIOUSCOWORKER|AFTERHOURSPROJECT: +2 L while every card in your inkwell is exerted; a ready card turns it off", () => {
    const ex = (id: string) => ({ card: filler(id, { inkable: true }), exerted: true });
    const allEx = E.createWithFixture({ play: [randallBoggsEnviousCoworker], inkwell: [ex("r1"), ex("r2")], deck: 2 });
    expect(L(allEx, randallBoggsEnviousCoworker)).toBe(2);
    const oneReady = E.createWithFixture({ play: [randallBoggsEnviousCoworker], inkwell: [ex("r3"), filler("r4", { inkable: true })], deck: 2 });
    expect(L(oneReady, randallBoggsEnviousCoworker)).toBe(0);
  });

  // ---- row 36
  it("RATIGANSPARTYSEEDYBACKROOM|MISFITSREVELRY: +2 L only with a DAMAGED character of yours here", () => {
    const c = filler("c36");
    const undamaged = E.createWithFixture({ play: [ratigansPartySeedyBackRoom, { card: c, atLocation: ratigansPartySeedyBackRoom }] });
    expect(undamaged.asPlayerOne().getCard(ratigansPartySeedyBackRoom).lore).toBe(0);
    const damagedAway = E.createWithFixture({ play: [ratigansPartySeedyBackRoom, { card: c, damage: 1 }] });
    expect(damagedAway.asPlayerOne().getCard(ratigansPartySeedyBackRoom).lore).toBe(0);
    const damagedHere = E.createWithFixture({ play: [ratigansPartySeedyBackRoom, { card: c, damage: 1, atLocation: ratigansPartySeedyBackRoom }] });
    expect(damagedHere.asPlayerOne().getCard(ratigansPartySeedyBackRoom).lore).toBe(2);
  });

  // ---- rows 37,38
  for (const key of ["ROXANNEPOWERLINEFAN|CONCERTLOVER", "ROXANNEPOWERLINEFAN|CONCERTLOVER#2"]) {
    it(key + ": +1 S and +1 L with a Singer character of yours in play", () => {
      const none = E.createWithFixture({ play: [roxannePowerlineFan, filler("x0")] });
      expect(S(none, roxannePowerlineFan)).toBe(2);
      expect(L(none, roxannePowerlineFan)).toBe(1);
      const yes = E.createWithFixture({ play: [roxannePowerlineFan, ernestoDeLaCruzIdolOfMillions] });
      expect(S(yes, roxannePowerlineFan)).toBe(3);
      expect(L(yes, roxannePowerlineFan)).toBe(2);
    });
  }

  // ---- row 40
  it("STARKEYHOOKSHENCHMAN|AYEAYECAPTAIN: +1 L only with a Captain of yours in play", () => {
    const no = E.createWithFixture({ play: [starkeyHooksHenchman, filler("s0")] });
    expect(L(no, starkeyHooksHenchman)).toBe(1);
    const yes = E.createWithFixture({ play: [starkeyHooksHenchman, filler("s1", { classifications: ["Storyborn", "Captain"] })] });
    expect(L(yes, starkeyHooksHenchman)).toBe(2);
  });

  // ---- row 41
  it("SULLEYSTRATEGICSCARER|JUMPSCARE: +2 S with 5+ cards in inkwell, not 4", () => {
    const four = E.createWithFixture({ play: [sulleyStrategicScarer], inkwell: 4, deck: 2 });
    expect(S(four, sulleyStrategicScarer)).toBe(4);
    const five = E.createWithFixture({ play: [sulleyStrategicScarer], inkwell: 5, deck: 2 });
    expect(S(five, sulleyStrategicScarer)).toBe(6);
  });

  // ---- row 42
  it("THEQUEENEVILRULER|UNEQUALEDCRUELTY: +2 S only while an OPPOSING character is damaged", () => {
    const own = E.createWithFixture({ play: [theQueenEvilRuler, { card: filler("u1"), damage: 1 }] }, { play: [filler("u2")] });
    expect(S(own, theQueenEvilRuler)).toBe(2);
    const opp = E.createWithFixture({ play: [theQueenEvilRuler] }, { play: [{ card: filler("u3"), damage: 1 }] });
    expect(S(opp, theQueenEvilRuler)).toBe(4);
  });

  // ---- row 43
  it("TINKERBELLSNOWFLAKECOLLECTOR|SPECTACULARFIND: +3 L with 7+ cards in hand, not 6", () => {
    const six = E.createWithFixture({ play: [tinkerBellSnowflakeCollectorP3Challenge], hand: 6, deck: 2 });
    expect(L(six, tinkerBellSnowflakeCollectorP3Challenge)).toBe(1);
    const seven = E.createWithFixture({ play: [tinkerBellSnowflakeCollectorP3Challenge], hand: 7, deck: 2 });
    expect(L(seven, tinkerBellSnowflakeCollectorP3Challenge)).toBe(4);
  });

  // ---- row 44
  it("URSULASGARDENFULLOFTHEUNFORTUNATE|ABANDONHOPE: opposing characters -1 L only with an exerted character of yours here", () => {
    const res = filler("res44");
    const opp = filler("opp44", { lore: 2 });
    const ready = E.createWithFixture({ play: [ursulasGardenFullOfTheUnfortunate, { card: res, atLocation: ursulasGardenFullOfTheUnfortunate }] }, { play: [opp] });
    expect(L(ready, opp)).toBe(2);
    const exerted = E.createWithFixture({ play: [ursulasGardenFullOfTheUnfortunate, { card: res, atLocation: ursulasGardenFullOfTheUnfortunate, exerted: true }] }, { play: [opp] });
    expect(L(exerted, opp)).toBe(1);
    const mine = filler("mine44", { lore: 2 });
    const ownUnaffected = E.createWithFixture({ play: [ursulasGardenFullOfTheUnfortunate, mine, { card: res, atLocation: ursulasGardenFullOfTheUnfortunate, exerted: true }] });
    expect(L(ownUnaffected, mine)).toBe(2);
  });

  // ---- row 45
  it("WASABICALLEDINTOBATTLE|BRINGTHEHEAT: +2 S only while you have an ink drop", () => {
    const none = E.createWithFixture({ play: [wasabiCalledIntoBattle] });
    expect(S(none, wasabiCalledIntoBattle)).toBe(4);
    const one = E.createWithFixture({ play: [wasabiCalledIntoBattle], inkDrops: 1 });
    expect(S(one, wasabiCalledIntoBattle)).toBe(6);
    const opponentsOnly = E.createWithFixture({ play: [wasabiCalledIntoBattle] }, { inkDrops: 1 });
    expect(S(opponentsOnly, wasabiCalledIntoBattle)).toBe(4);
  });
});
