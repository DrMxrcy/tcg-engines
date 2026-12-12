import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { desperatePlanEnchanted } from "../008/actions/222-desperate-plan-enchanted";
import { evilComesPrepared } from "../005/actions/128-evil-comes-prepared";
import { hanasInkcaster } from "../013/items/171-hanas-inkcaster";
import { i2i } from "../009/actions/130-i2i";
import { oneLastHope } from "../009/actions/197-one-last-hope";
import { superRelocationProgram } from "../012/actions/063-super-relocation-program";
import { timeToGo } from "../010/actions/131-time-to-go";
import { attackOfTheVine } from "../013/actions/202-attack-of-the-vine";
import { cinderellaStouthearted } from "../002/characters/177-cinderella-stouthearted";
import { medallionWeights } from "../009/items/134-medallion-weights";
import { mulanMartialArtsMaster } from "../014/characters/127-mulan-martial-arts-master";
import { nothingWeWontDo } from "../008/actions/147-nothing-we-wont-do";
import { theReturnOfHercules } from "../007/actions/118-the-return-of-hercules";
import { vinePod } from "../013/items/107-vine-pod";
import { woodyBuzzLightyearBestBuddies } from "../013/characters/028-woody-buzz-lightyear-best-buddies";
import { sproutExperiment509 } from "../013/characters/179-sprout-experiment-509";
import { weDontTalkAboutBrunoEnchanted } from "../004/actions/213-we-dont-talk-about-bruno-enchanted";

const char = (id: string, o: Record<string, unknown> = {}) =>
  createMockCharacter({ id, name: id, cost: 1, strength: 2, willpower: 3, lore: 1, ...o });

describe("28/29 Desperate Plan", () => {
  it("no cards in hand after playing it: draw until 3 cards in hand", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [desperatePlanEnchanted],
      inkwell: desperatePlanEnchanted.cost,
      deck: 6,
    });
    const p = e.asPlayerOne();
    expect(p.playCard(desperatePlanEnchanted)).toBeSuccessfulCommand();
    expect(p.getZonesCardCount().hand).toBe(3);
  });
  it("cards in hand: choose and discard any number, then draw that many", () => {
    const a = char("p5-dp-a");
    const b = char("p5-dp-b");
    const c = char("p5-dp-c");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [desperatePlanEnchanted, a, b, c],
      inkwell: desperatePlanEnchanted.cost,
      deck: 6,
    });
    const p = e.asPlayerOne();
    expect(p.playCard(desperatePlanEnchanted)).toBeSuccessfulCommand();
    expect(p.respondWith(a, b)).toBeSuccessfulCommand();
    expect(p.getCardZone(a)).toBe("discard");
    expect(p.getCardZone(b)).toBe("discard");
    expect(p.getCardZone(c)).toBe("hand");
    expect(p.getZonesCardCount().hand).toBe(3); // c + 2 drawn
    expect(p.getZonesCardCount().deck).toBe(4);
  });
});

describe("30 Evil Comes Prepared", () => {
  it("readies chosen character, it can't quest; Villain chosen: gain 1 lore", () => {
    const villain = char("p5-ecp-villain", { classifications: ["Storyborn", "Villain"] });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [evilComesPrepared],
      play: [{ card: villain, exerted: true }],
      inkwell: evilComesPrepared.cost,
      deck: 3,
    });
    const p = e.asPlayerOne();
    expect(p.playCard(evilComesPrepared, { targets: [villain] })).toBeSuccessfulCommand();
    expect(p.isExerted(villain)).toBe(false);
    expect(p.quest(villain)).not.toBeSuccessfulCommand();
    expect(e.getLore(PLAYER_ONE)).toBe(1);
  });
  it("non-Villain chosen: readied, can't quest, no lore", () => {
    const hero = char("p5-ecp-hero", { classifications: ["Storyborn", "Hero"] });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [evilComesPrepared],
      play: [{ card: hero, exerted: true }],
      inkwell: evilComesPrepared.cost,
      deck: 3,
    });
    const p = e.asPlayerOne();
    expect(p.playCard(evilComesPrepared, { targets: [hero] })).toBeSuccessfulCommand();
    expect(p.isExerted(hero)).toBe(false);
    expect(p.quest(hero)).not.toBeSuccessfulCommand();
    expect(e.getLore(PLAYER_ONE)).toBe(0);
  });
});

describe("31 Hana's Inkcaster - REJUVENATING FLOURISH", () => {
  it("removes up to 2 damage; a card under the target grants Resist +1", () => {
    const under = char("p5-hana-under");
    const t = char("p5-hana-target", { willpower: 6 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [hanasInkcaster, { card: t, damage: 3, cardsUnder: [under] }],
      deck: 3,
    });
    const p = e.asPlayerOne();
    expect(p.activateAbility(hanasInkcaster, { ability: "REJUVENATING FLOURISH", targets: [t] })).toBeSuccessfulCommand();
    expect(p.getDamage(t)).toBe(1);
    expect(p.getKeywordValue(t, "Resist")).toBe(1);
  });
  it("no card under the target: damage removed, no Resist", () => {
    const t = char("p5-hana-target2", { willpower: 6 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [hanasInkcaster, { card: t, damage: 3 }],
      deck: 3,
    });
    const p = e.asPlayerOne();
    expect(p.activateAbility(hanasInkcaster, { ability: "REJUVENATING FLOURISH", targets: [t] })).toBeSuccessfulCommand();
    expect(p.getDamage(t)).toBe(1);
    expect(p.getKeywordValue(t, "Resist") ?? 0).toBe(0);
  });
});

describe("32/33 I2I", () => {
  const big1 = char("p5-i2i-s1", { cost: 5 });
  const big2 = char("p5-i2i-s2", { cost: 4 });
  const solo = char("p5-i2i-solo", { cost: 9 });
  it("sung together by 2 characters: each player draws 2, gains 2 lore; both singers ready and can't quest", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [i2i], play: [big1, big2], deck: 4 },
      { deck: 4 },
    );
    const p = e.asPlayerOne();
    expect(p.playSongTogether(i2i, [big1, big2])).toBeSuccessfulCommand();
    expect(p.getZonesCardCount().hand).toBe(2);
    expect(e.asPlayerTwo().getZonesCardCount().hand).toBe(2);
    expect(e.getLore(PLAYER_ONE)).toBe(2);
    expect(e.getLore(PLAYER_TWO)).toBe(2);
    expect(p.isExerted(big1)).toBe(false);
    expect(p.isExerted(big2)).toBe(false);
    expect(p.quest(big1)).not.toBeSuccessfulCommand();
    expect(p.quest(big2)).not.toBeSuccessfulCommand();
  });
  it("sung by only 1 character: that singer is not readied", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [i2i], play: [solo], deck: 4 },
      { deck: 4 },
    );
    const p = e.asPlayerOne();
    expect(p.playSongTogether(i2i, [solo])).toBeSuccessfulCommand();
    expect(p.isExerted(solo)).toBe(true);
    expect(e.getLore(PLAYER_ONE)).toBe(2);
  });
});

describe("34/35/36 One Last Hope", () => {
  it("Hero chosen: Resist +2 and can challenge ready characters", () => {
    const hero = char("p5-olh-hero", { classifications: ["Storyborn", "Hero"] });
    const readyFoe = char("p5-olh-foe");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [oneLastHope], play: [hero], inkwell: oneLastHope.cost, deck: 3 },
      { play: [readyFoe], deck: 3 },
    );
    const p = e.asPlayerOne();
    expect(p.challenge(hero, readyFoe)).not.toBeSuccessfulCommand();
    expect(p.playCard(oneLastHope, { targets: [hero] })).toBeSuccessfulCommand();
    expect(p.getKeywordValue(hero, "Resist")).toBe(2);
    expect(p.challenge(hero, readyFoe)).toBeSuccessfulCommand();
  });
  it("non-Hero chosen: Resist +2 only, still cannot challenge ready characters", () => {
    const villain = char("p5-olh-villain", { classifications: ["Storyborn", "Villain"] });
    const readyFoe = char("p5-olh-foe2");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [oneLastHope], play: [villain], inkwell: oneLastHope.cost, deck: 3 },
      { play: [readyFoe], deck: 3 },
    );
    const p = e.asPlayerOne();
    expect(p.playCard(oneLastHope, { targets: [villain] })).toBeSuccessfulCommand();
    expect(p.getKeywordValue(villain, "Resist")).toBe(2);
    expect(p.challenge(villain, readyFoe)).not.toBeSuccessfulCommand();
  });
});

describe("37 Super Relocation Program", () => {
  it("returned Hero: draw 2 cards", () => {
    const hero = char("p5-srp-hero", { classifications: ["Storyborn", "Hero"] });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [superRelocationProgram],
      play: [hero],
      inkwell: superRelocationProgram.cost,
      deck: 5,
    });
    const p = e.asPlayerOne();
    expect(p.playCard(superRelocationProgram, { targets: [hero] })).toBeSuccessfulCommand();
    expect(p.getCardZone(hero)).toBe("hand");
    expect(p.getZonesCardCount().hand).toBe(3); // hero + 2 drawn
  });
  it("returned non-Hero: no draw", () => {
    const villain = char("p5-srp-villain", { classifications: ["Storyborn", "Villain"] });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [superRelocationProgram],
      play: [villain],
      inkwell: superRelocationProgram.cost,
      deck: 5,
    });
    const p = e.asPlayerOne();
    expect(p.playCard(superRelocationProgram, { targets: [villain] })).toBeSuccessfulCommand();
    expect(p.getCardZone(villain)).toBe("hand");
    expect(p.getZonesCardCount().hand).toBe(1);
  });
});

describe("38 Time to Go!", () => {
  it("character with a card under it: banished, draw 3", () => {
    const under = char("p5-ttg-under");
    const t = char("p5-ttg-target");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [timeToGo],
      play: [{ card: t, cardsUnder: [under] }],
      inkwell: timeToGo.cost,
      deck: 6,
    });
    const p = e.asPlayerOne();
    expect(p.playCardTo(timeToGo, t)).toBeSuccessfulCommand();
    expect(p.getCardZone(t)).toBe("discard");
    expect(p.getZonesCardCount().hand).toBe(3);
  });
  it("character with nothing under it: banished, draw 2", () => {
    const t = char("p5-ttg-target2");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [timeToGo],
      play: [t],
      inkwell: timeToGo.cost,
      deck: 6,
    });
    const p = e.asPlayerOne();
    expect(p.playCardTo(timeToGo, t)).toBeSuccessfulCommand();
    expect(p.getCardZone(t)).toBe("discard");
    expect(p.getZonesCardCount().hand).toBe(2);
  });
});

describe("39 Attack of the Vine!", () => {
  it("your Floodborn gain Resist +2 and can challenge ready characters; non-Floodborn do not", () => {
    const fb = char("p5-aotv-fb", { classifications: ["Floodborn"] });
    const plain = char("p5-aotv-plain");
    const foe = char("p5-aotv-foe");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [attackOfTheVine], play: [fb, plain], inkwell: attackOfTheVine.cost, deck: 3 },
      { play: [foe], deck: 3 },
    );
    const p = e.asPlayerOne();
    expect(p.playCard(attackOfTheVine)).toBeSuccessfulCommand();
    expect(p.getKeywordValue(fb, "Resist")).toBe(2);
    expect(p.getKeywordValue(plain, "Resist") ?? 0).toBe(0);
    expect(p.challenge(plain, foe)).not.toBeSuccessfulCommand();
    expect(p.challenge(fb, foe)).toBeSuccessfulCommand();
  });
});

describe("40/41 Cinderella - Stouthearted - THE SINGING SWORD", () => {
  it("playing a song lets Cinderella challenge ready characters this turn (not before)", () => {
    const song = createMockSong({ id: "p5-cinder-song", name: "Song", cost: 1, text: "A song." });
    const foe = char("p5-cinder-foe");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [song], play: [cinderellaStouthearted], inkwell: 1, deck: 3 },
      { play: [foe], deck: 3 },
    );
    const p = e.asPlayerOne();
    expect(p.challenge(cinderellaStouthearted, foe)).not.toBeSuccessfulCommand();
    expect(p.playCard(song)).toBeSuccessfulCommand();
    p.resolveAllBagEffects();
    expect(p.challenge(cinderellaStouthearted, foe)).toBeSuccessfulCommand();
  });
});

describe("42/43 Medallion Weights - DISCIPLINE AND STRENGTH", () => {
  it("chosen character +2 S this turn; when it challenges another character you may draw a card", () => {
    const t = char("p5-mw-target", { strength: 2, willpower: 5 });
    const foe = char("p5-mw-foe", { willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [medallionWeights, t], inkwell: 2, deck: 4 },
      { play: [{ card: foe, exerted: true }], deck: 3 },
    );
    const p = e.asPlayerOne();
    const s0 = p.getDerivedStrengthForCard(t);
    expect(p.activateAbility(medallionWeights, { ability: "DISCIPLINE AND STRENGTH", targets: [t] })).toBeSuccessfulCommand();
    expect(p.getDerivedStrengthForCard(t)).toBe(s0 + 2);
    const h0 = p.getZonesCardCount().hand;
    expect(p.challenge(t, foe)).toBeSuccessfulCommand();
    p.resolveAllBagEffects();
    if (p.getPendingEffects().length > 0) p.resolveNextPending({ resolveOptional: true });
    expect(p.getZonesCardCount().hand).toBe(h0 + 1);
  });
});

describe("44/45 Mulan - Martial Arts Master - Way of the Hero", () => {
  it("chosen character gets +2 S and draws a card whenever it challenges another character this turn", () => {
    const t = char("p5-mam-target", { strength: 2, willpower: 5 });
    const foe = char("p5-mam-foe", { willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [mulanMartialArtsMaster], play: [t], inkwell: mulanMartialArtsMaster.cost, deck: 5 },
      { play: [{ card: foe, exerted: true }], deck: 3 },
    );
    const p = e.asPlayerOne();
    const s0 = p.getDerivedStrengthForCard(t);
    expect(p.playCard(mulanMartialArtsMaster)).toBeSuccessfulCommand();
    expect(p.resolvePendingByCard(mulanMartialArtsMaster, { targets: [t] })).toBeSuccessfulCommand();
    expect(p.getDerivedStrengthForCard(t)).toBe(s0 + 2);
    const h0 = p.getZonesCardCount().hand;
    expect(p.challenge(t, foe)).toBeSuccessfulCommand();
    p.resolveAllBagEffects();
    expect(p.getZonesCardCount().hand).toBe(h0 + 1);
  });
});

describe("46 Nothing We Won't Do", () => {
  it("readies all your characters; they can't quest and take no damage from challenges this turn", () => {
    const a = char("p5-nwwd-a", { strength: 1, willpower: 2 });
    const b = char("p5-nwwd-b");
    const foe = char("p5-nwwd-foe", { strength: 5, willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [nothingWeWontDo], play: [{ card: a, exerted: true }, { card: b, exerted: true }], inkwell: nothingWeWontDo.cost, deck: 3 },
      { play: [{ card: foe, exerted: true }], deck: 3 },
    );
    const p = e.asPlayerOne();
    expect(p.playCard(nothingWeWontDo)).toBeSuccessfulCommand();
    expect(p.isExerted(a)).toBe(false);
    expect(p.isExerted(b)).toBe(false);
    expect(p.quest(a)).not.toBeSuccessfulCommand();
    expect(p.quest(b)).not.toBeSuccessfulCommand();
    expect(p.challenge(a, foe)).toBeSuccessfulCommand();
    expect(p.getDamage(a)).toBe(0);
    expect(p.getCardZone(a)).toBe("play");
  });
});

describe("52/53 The Return of Hercules", () => {
  it("each player may play a character from hand for free", () => {
    const mine = char("p5-trh-mine", { cost: 4 });
    const theirs = char("p5-trh-theirs", { cost: 4 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [theReturnOfHercules, mine], inkwell: theReturnOfHercules.cost, deck: 3 },
      { hand: [theirs], deck: 3 },
    );
    const mineId = e.findCardInstanceId(mine, "hand", "p1");
    const theirsId = e.findCardInstanceId(theirs, "hand", "p2");
    expect(e.asPlayerOne().playCard(theReturnOfHercules)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolveNextPending({ resolveOptional: true, targets: [mineId] })).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().resolveNextPending({ resolveOptional: true, targets: [theirsId] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(mine)).toBe("play");
    expect(e.asPlayerTwo().getCardZone(theirs)).toBe("play");
    expect(e.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);
  });
});

describe("54 Vine Pod - REGENERATE", () => {
  it("banish chosen character of yours, then may play a same-named character from hand for free", () => {
    const orig = createMockCharacter({ id: "p5-pod-orig", name: "Pod Twin", version: "A", cost: 3, strength: 2, willpower: 3 });
    const twin = createMockCharacter({ id: "p5-pod-twin", name: "Pod Twin", version: "B", cost: 3, strength: 2, willpower: 3 });
    const other = char("p5-pod-other", { cost: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [vinePod, orig],
      hand: [twin, other],
      inkwell: 1,
      deck: 3,
    });
    const p = e.asPlayerOne();
    expect(p.activateAbility(vinePod, { ability: "REGENERATE", targets: [orig] })).toBeSuccessfulCommand();
    expect(p.getCardZone(orig)).toBe("discard");
    const r = p.resolveNextPending({ resolveOptional: true, targets: [twin] });
    expect(r).toBeSuccessfulCommand();
    expect(p.getCardZone(twin)).toBe("play");
    expect(p.getCardZone(other)).toBe("hand");
    expect(p.getAvailableInk(PLAYER_ONE)).toBe(0);
  });
});

describe("55/56 Woody & Buzz Lightyear - AND BEYOND!", () => {
  it("quest: may play a card with cost 2 or less for free", () => {
    const cheap = char("p5-wb-cheap", { cost: 2 });
    const dear = char("p5-wb-dear", { cost: 3 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [woodyBuzzLightyearBestBuddies],
      hand: [cheap, dear],
      deck: 3,
    });
    const p = e.asPlayerOne();
    expect(p.quest(woodyBuzzLightyearBestBuddies)).toBeSuccessfulCommand();
    const cheapId = e.findCardInstanceId(cheap, "hand", "p1");
    expect(
      p.resolvePendingByCard(woodyBuzzLightyearBestBuddies, { resolveOptional: true, targets: [cheapId] }),
    ).toBeSuccessfulCommand();
    expect(p.getCardZone(cheap)).toBe("play");
    expect(p.getCardZone(dear)).toBe("hand");
    expect(p.getAvailableInk(PLAYER_ONE)).toBe(0);
  });
  it("quest: a cost 3 card in hand is never played for free", () => {
    const dear = char("p5-wb-dear2", { cost: 3 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [woodyBuzzLightyearBestBuddies],
      hand: [dear],
      deck: 3,
    });
    const p = e.asPlayerOne();
    expect(p.quest(woodyBuzzLightyearBestBuddies)).toBeSuccessfulCommand();
    const dearId = e.findCardInstanceId(dear, "hand", "p1");
    p.resolvePendingByCard(woodyBuzzLightyearBestBuddies, { resolveOptional: true, targets: [dearId] });
    expect(p.getCardZone(dear)).toBe("hand");
  });
});

describe("57 Sprout - Experiment 509 - Botanical Evil", () => {
  it("discarding an Alien character from hand deals 2 damage to chosen character", () => {
    const alien = char("p5-sprout-alien", { classifications: ["Storyborn", "Alien"] });
    const victim = char("p5-sprout-victim", { willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [sproutExperiment509, alien], inkwell: sproutExperiment509.cost, deck: 3 },
      { play: [victim], deck: 3 },
    );
    const p = e.asPlayerOne();
    expect(p.playCard(sproutExperiment509)).toBeSuccessfulCommand();
    expect(p.resolvePendingByCard(sproutExperiment509, { resolveOptional: true })).toBeSuccessfulCommand();
    p.getPendingEffects().length && p.respondWith(alien);
    p.getPendingEffects().length && p.resolveNextPending({ targets: [victim] });
    expect(p.getCardZone(alien)).toBe("discard");
    expect(e.asPlayerTwo().getDamage(victim)).toBe(2);
  });
  it("a hand with no Alien character or location offers nothing to discard: no damage", () => {
    const plain = char("p5-sprout-plain");
    const victim = char("p5-sprout-victim2", { willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [sproutExperiment509, plain], inkwell: sproutExperiment509.cost, deck: 3 },
      { play: [victim], deck: 3 },
    );
    const p = e.asPlayerOne();
    expect(p.playCard(sproutExperiment509)).toBeSuccessfulCommand();
    p.resolveAllBagEffects();
    expect(p.getCardZone(plain)).toBe("hand");
    expect(e.asPlayerTwo().getDamage(victim)).toBe(0);
  });
});

describe("58/59 We Don't Talk About Bruno", () => {
  it("returns chosen character to its player's hand, then that player discards a card at random", () => {
    const victim = char("p5-bruno-victim");
    const held = char("p5-bruno-held");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [weDontTalkAboutBrunoEnchanted], inkwell: weDontTalkAboutBrunoEnchanted.cost, deck: 3 },
      { play: [victim], hand: [held], deck: 3 },
    );
    const p = e.asPlayerOne();
    expect(p.playCard(weDontTalkAboutBrunoEnchanted, { targets: [victim] })).toBeSuccessfulCommand();
    p.resolveAllBagEffects();
    const p2 = e.asPlayerTwo();
    expect(p2.getZonesCardCount().hand).toBe(1);
    expect(p2.getZonesCardCount().discard).toBe(1);
    expect(p2.getCardZone(victim) === "hand" || p2.getCardZone(victim) === "discard").toBe(true);
    expect(p2.getCardZone(held) === "hand" || p2.getCardZone(held) === "discard").toBe(true);
    expect(e.asPlayerOne().getZonesCardCount().discard).toBe(1); // the action itself only
  });
});
