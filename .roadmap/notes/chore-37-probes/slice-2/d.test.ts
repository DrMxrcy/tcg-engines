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
import { chernabogEvildoerEnchanted } from "../003/characters/205-chernabog-evildoer-enchanted";
import { letsGetDangerous } from "../011/actions/198-lets-get-dangerous";
import { youreWelcomeEnchanted } from "../005/actions/213-youre-welcome-enchanted";
import { yzmaScaryBeyondAllReason } from "../002/characters/060-yzma-scary-beyond-all-reason";
import { bunchOfBalloons } from "../013/items/140-bunch-of-balloons";
import { fatCatCriminalBusinessman } from "../012/characters/187-fat-cat-criminal-businessman";
import { freezeTheVine } from "../011/actions/096-freeze-the-vine";
import { launchpadHideoutDefender } from "../011/characters/172-launchpad-hideout-defender";
import { imNeverNotByYourSide } from "../013/actions/033-im-never-not-by-your-side";
import { royalTantrum } from "../005/actions/161-royal-tantrum";
import { mulanResourcefulRecruit } from "../011/characters/069-mulan-resourceful-recruit";
import { fantasticalAndMagical } from "../008/actions/079-fantastical-and-magical";
import { donaldDuckFlusteredSorcerer } from "../007/characters/073-donald-duck-flustered-sorcerer";
import { trampStreetsmartDog } from "../007/characters/010-tramp-street-smart-dog";
import { theClaw } from "../012/items/099-the-claw";
import { laughCanister } from "../013/items/172-laugh-canister";
import { flashEfficientClerk } from "../014/characters/171-flash-efficient-clerk";
const mc = (id: string, name: string, cost = 2, extra: Record<string, unknown> = {}) => createMockCharacter({ id, name, cost, ...extra } as never);
const fill = mc("p37d-fill", "Filler", 1);
const drain = (e: LorcanaMultiplayerTestEngine, p: "asPlayerOne" | "asPlayerTwo" = "asPlayerOne") => e[p]().resolveAllBagEffects({ maxIterations: 15 });
const deckSize = (e: LorcanaMultiplayerTestEngine, p: string) => e.getCardInstanceIdsInZone("deck", p).length;

describe("Chernabog - Evildoer / SUMMON THE SPIRITS", () => {
  const dead1 = mc("p37d-dead1", "Dead One", 2);
  const dead2 = mc("p37d-dead2", "Dead Two", 2);
  const deadAct = createMockAction({ id: "p37d-deadact", name: "Dead Action", cost: 1, text: "", abilities: [] });
  it("probe: shuffles ALL character cards (not actions) from my discard into my deck", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [chernabogEvildoerEnchanted], discard: [dead1, dead2, deadAct], inkwell: 8, deck: 3 });
    const before = deckSize(e, "player_one");
    expect(e.asPlayerOne().playCard(chernabogEvildoerEnchanted)).toBeSuccessfulCommand();
    drain(e);
    expect(deckSize(e, "player_one")).toBe(before + 2);
    expect(e.asPlayerOne().getCardZone(dead1)).toBe("deck");
    expect(e.asPlayerOne().getCardZone(dead2)).toBe("deck");
    expect(e.asPlayerOne().getCardZone(deadAct)).toBe("discard");
  });
});

describe("Let's Get Dangerous", () => {
  const myChar = mc("p37d-lgd-mine", "My Reveal", 1);
  const theirChar = mc("p37d-lgd-theirs", "Their Reveal", 1);
  const theirAct = createMockAction({ id: "p37d-lgd-act", name: "Their Action", cost: 1, text: "", abilities: [] });
  it("probe: each player who reveals a character may play it free; a non-character is put on the bottom", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [letsGetDangerous], inkwell: 4, deck: [myChar] }, { deck: [theirAct] });
    expect(e.asPlayerOne().playCard(letsGetDangerous)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "play", cards: [myChar] }] })).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().resolveNextPending({ destinations: [] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(myChar)).toBe("play");
    expect(e.asPlayerTwo().getCardZone(theirAct)).toBe("deck");
  });
  it("probe: both reveal characters and both play them", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [letsGetDangerous], inkwell: 4, deck: [myChar] }, { deck: [theirChar] });
    expect(e.asPlayerOne().playCard(letsGetDangerous)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolveNextPending({ destinations: [{ zone: "play", cards: [myChar] }] })).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().resolveNextPending({ destinations: [{ zone: "play", cards: [theirChar] }] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(myChar)).toBe("play");
    expect(e.asPlayerTwo().getCardZone(theirChar)).toBe("play");
  });
});

describe("You're Welcome", () => {
  const victim = mc("p37d-yw-victim", "Victim", 2);
  const vItem = createMockItem({ id: "p37d-yw-item", name: "Victim Item", cost: 1 });
  it("probe: shuffles chosen opposing character into THEIR deck; that player draws 2", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [youreWelcomeEnchanted], inkwell: 4, deck: 3 }, { play: [victim], deck: 6 });
    const oppDeck = deckSize(e, "player_two");
    const oppHand = e.asPlayerTwo().getZonesCardCount().hand;
    expect(e.asPlayerOne().playCard(youreWelcomeEnchanted, { targets: [victim] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerTwo().getZonesCardCount().hand).toBe(oppHand + 2);
    expect(deckSize(e, "player_two")).toBe(oppDeck + 1 - 2);
    expect(e.asPlayerTwo().getZonesCardCount().play).toBe(0);
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(0);
  });
  it("probe: an opposing item is a legal choice too", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [youreWelcomeEnchanted], inkwell: 4, deck: 3 }, { play: [vItem], deck: 6 });
    expect(e.asPlayerOne().playCard(youreWelcomeEnchanted, { targets: [vItem] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerTwo().getZonesCardCount().play).toBe(0);
  });
});

describe("Yzma - Scary Beyond All Reason / CRUEL IRONY", () => {
  const victim = mc("p37d-yz-victim", "Victim", 2);
  it("probe: shuffles another chosen character into its player's deck; that player draws 2", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [yzmaScaryBeyondAllReason], inkwell: 6, deck: 3 }, { play: [victim], deck: 6 });
    const oppDeck = deckSize(e, "player_two");
    const oppHand = e.asPlayerTwo().getZonesCardCount().hand;
    expect(e.asPlayerOne().playCard(yzmaScaryBeyondAllReason)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(yzmaScaryBeyondAllReason, { targets: [victim] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerTwo().getZonesCardCount().play).toBe(0);
    expect(e.asPlayerTwo().getZonesCardCount().hand).toBe(oppHand + 2);
    expect(deckSize(e, "player_two")).toBe(oppDeck + 1 - 2);
    expect(e.asPlayerOne().getCardZone(yzmaScaryBeyondAllReason)).toBe("play");
  });
});

describe("Bunch of Balloons / FLOAT AWAY", () => {
  const loc = createMockLocation({ id: "p37d-balloon-loc", name: "Floaty Place", cost: 2 });
  const walker = mc("p37d-balloon-walker", "Walker", 2, { strength: 3 });
  it("probe: chosen location of mine gains Evasive while the item is in play; ordinary characters can't challenge it", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [bunchOfBalloons], play: [loc], inkwell: 1, deck: 3 }, { play: [{ card: walker, isDrying: false }], deck: 3 });
    expect(e.asPlayerOne().playCard(bunchOfBalloons)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(bunchOfBalloons, { targets: [loc] })).toBeSuccessfulCommand();
    expect(e.hasKeyword(loc, "Evasive")).toBe(true);
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(walker, loc)).not.toBeSuccessfulCommand();
  });
});

describe("Fat Cat - Criminal Businessman / WORTHY INVESTMENT & Launchpad - Hideout Defender / STAND GUARD", () => {
  const loc = createMockLocation({ id: "p37d-resist-loc", name: "Resist Place", cost: 2, willpower: 6 });
  const oppLoc = createMockLocation({ id: "p37d-resist-oppl", name: "Opp Place", cost: 2, willpower: 6 });
  const hitter = mc("p37d-resist-hitter", "Hitter", 2, { strength: 3 });
  for (const [label, card] of [["Fat Cat", fatCatCriminalBusinessman], ["Launchpad", launchpadHideoutDefender]] as const) {
    it("probe: " + label + " - my locations gain Resist +1 (opposing ones do not); challenge damage is reduced by 1", () => {
      const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [card, loc], deck: 3 }, { play: [{ card: hitter, isDrying: false }, oppLoc], deck: 3 });
      expect(e.getKeywordValue(loc, "Resist")).toBe(1);
      expect(e.hasKeyword(oppLoc, "Resist")).toBe(false);
      expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(e.asPlayerTwo().challenge(hitter, loc)).toBeSuccessfulCommand();
      expect(e.asPlayerTwo().getDamage(loc)).toBe(2);
    });
  }
});

describe("Freeze the Vine", () => {
  const myLoc = createMockLocation({ id: "p37d-ftv-mine", name: "My Place", cost: 2 });
  const theirLoc = createMockLocation({ id: "p37d-ftv-theirs", name: "Their Place", cost: 2 });
  const d1 = mc("p37d-ftv-d1", "Draw One", 1);
  const d2 = mc("p37d-ftv-d2", "Draw Two", 1);
  const dump = mc("p37d-ftv-dump", "Dump Me", 1);
  it("probe: banishes all locations (both players), draws 2, then choose-and-discard 1", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [freezeTheVine, dump], play: [myLoc], inkwell: 4, deck: [fill, d1, d2] }, { play: [theirLoc], deck: 3 });
    expect(e.asPlayerOne().playCard(freezeTheVine, { targets: [dump] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getCardZone(myLoc)).toBe("discard");
    expect(e.asPlayerTwo().getCardZone(theirLoc)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(dump)).toBe("discard");
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(2);
  });
});

describe("I'm Never Not by Your Side (Sing Together 5)", () => {
  const a = mc("p37d-inn-a", "A", 2, { willpower: 9 });
  const b = mc("p37d-inn-b", "B", 2, { willpower: 9 });
  it("probe: removes up to 4 damage total across my characters and gains 1 lore per damage removed", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [imNeverNotByYourSide], play: [{ card: a, damage: 3 }, { card: b, damage: 1 }], inkwell: 5, deck: 3 });
    expect(e.asPlayerOne().playCard(imNeverNotByYourSide, { targets: [a, b] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getDamage(a) + e.asPlayerOne().getDamage(b)).toBe(0);
    expect(e.getLore(PLAYER_ONE)).toBe(4);
  });
  it("probe: only 2 damage on the board -> gains 2 lore (not 4)", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [imNeverNotByYourSide], play: [{ card: a, damage: 2 }], inkwell: 5, deck: 3 });
    expect(e.asPlayerOne().playCard(imNeverNotByYourSide, { targets: [a] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.getLore(PLAYER_ONE)).toBe(2);
  });
});

describe("Royal Tantrum", () => {
  const i1 = createMockItem({ id: "p37d-rt-i1", name: "Item 1", cost: 1 });
  const i2 = createMockItem({ id: "p37d-rt-i2", name: "Item 2", cost: 1 });
  const i3 = createMockItem({ id: "p37d-rt-i3", name: "Item 3", cost: 1 });
  it("probe: banish any number of my items, draw a card for each banished", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [royalTantrum], play: [i1, i2, i3], inkwell: 4, deck: 6 });
    const before = e.asPlayerOne().getZonesCardCount().hand;
    expect(e.asPlayerOne().playCard(royalTantrum, { targets: [i1, i2] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getCardZone(i1)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(i2)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(i3)).toBe("play");
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(before - 1 + 2);
  });
});

describe("Mulan - Resourceful Recruit / RIGOROUS TRAINING", () => {
  const pump = createMockAction({
    id: "p37d-mulan-pump", name: "Pump", cost: 0, text: "",
    abilities: [{ type: "action", effect: { type: "modify-stat", stat: "strength", modifier: 8, duration: "this-turn", target: { selector: "chosen", count: 1, owner: "you", zones: ["play"], cardTypes: ["character"] } } } as never],
  });
  it("probe: gains lore equal to her S (S=1 -> +1; her own quest lore is 0)", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: mulanResourcefulRecruit, isDrying: false }], deck: 3 });
    expect(e.asPlayerOne().quest(mulanResourcefulRecruit)).toBeSuccessfulCommand();
    drain(e);
    expect(e.getLore(PLAYER_ONE)).toBe(1);
  });
  it("probe: maximum of 6 lore (S=9 -> +6)", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: mulanResourcefulRecruit, isDrying: false }], hand: [pump], deck: 3 });
    expect(e.asPlayerOne().playCard(pump, { targets: [mulanResourcefulRecruit] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getCardStrength(mulanResourcefulRecruit)).toBe(9);
    expect(e.asPlayerOne().quest(mulanResourcefulRecruit)).toBeSuccessfulCommand();
    drain(e);
    expect(e.getLore(PLAYER_ONE)).toBe(6);
  });
});

describe("Fantastical and Magical (Sing Together 9)", () => {
  const s1 = mc("p37d-fm-s1", "Singer 1", 3);
  const s2 = mc("p37d-fm-s2", "Singer 2", 3);
  const s3 = mc("p37d-fm-s3", "Singer 3", 3);
  it("probe: for each character that sang it, draw a card and gain 1 lore", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [fantasticalAndMagical], play: [{ card: s1, isDrying: false }, { card: s2, isDrying: false }, { card: s3, isDrying: false }], deck: 6 });
    expect(e.asPlayerOne().playSongTogether(fantasticalAndMagical, [s1, s2, s3])).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(3);
    expect(e.getLore(PLAYER_ONE)).toBe(3);
  });
});

describe("Donald Duck - Flustered Sorcerer / OBFUSCATE!", () => {
  const q = mc("p37d-dd-q", "Quester", 2, { lore: 5 });
  const q3 = mc("p37d-dd-q3", "Quester3", 2, { lore: 3 });
  it("probe: control - without Donald, an opponent at 18 lore who quests for 5 wins (threshold 20)", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 3 }, { play: [{ card: q, isDrying: false }], lore: 18, deck: 3 });
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().quest(q)).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().isGameOver()).toBe(true);
  });
  it("probe: with Donald in play, the opponent needs 25: 23 lore does not win", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [donaldDuckFlusteredSorcerer], deck: 3 }, { play: [{ card: q, isDrying: false }], lore: 18, deck: 3 });
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().quest(q)).toBeSuccessfulCommand();
    expect(e.getLore(PLAYER_TWO)).toBe(23);
    expect(e.asPlayerTwo().isGameOver()).toBe(false);
  });
  it("probe: Donald's controller still wins at 20", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [donaldDuckFlusteredSorcerer, { card: q3, isDrying: false }], lore: 18, deck: 3 }, { deck: 3 });
    expect(e.asPlayerOne().quest(q3)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().isGameOver()).toBe(true);
  });
});

describe("Tramp - Street-Smart Dog / HOW'S PICKINGS?", () => {
  const p1 = mc("p37d-tr-p1", "Pal 1", 1);
  const p2 = mc("p37d-tr-p2", "Pal 2", 1);
  const h1 = mc("p37d-tr-h1", "Hand 1", 1);
  const h2 = mc("p37d-tr-h2", "Hand 2", 1);
  it("probe: may draw a card per other character I have in play, then choose and discard that many", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [trampStreetsmartDog, h1, h2], play: [p1, p2], inkwell: 5, deck: 6 });
    expect(e.asPlayerOne().playCard(trampStreetsmartDog)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(trampStreetsmartDog, { resolveOptional: true })).toBeSuccessfulCommand();
    // 2 other characters => drew 2, now choose 2 to discard
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(4);
    expect(e.asPlayerOne().resolveNextPending({ targets: [h1, h2] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(2);
    expect(e.asPlayerOne().getZonesCardCount().discard).toBe(2);
  });
});

describe("The Claw / THE CLAW CHOOSES", () => {
  const mine = mc("p37d-claw-mine", "Mine", 2);
  const foe = mc("p37d-claw-foe", "Foe", 2);
  it("probe: {E}, 2 ink, banish one of my characters: return chosen opposing character to their hand", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [theClaw, mine], inkwell: 2, deck: 3 }, { play: [foe], deck: 3 });
    expect(e.asPlayerOne().activateAbility(theClaw, { ability: "THE CLAW CHOOSES", targets: [foe], costs: { banishCharacters: [mine] } })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getCardZone(mine)).toBe("discard");
    expect(e.asPlayerTwo().getCardZone(foe)).toBe("hand");
    expect(e.asPlayerOne().isExerted(theClaw)).toBe(true);
    expect(e.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
  });
  it("probe: refused when I have no character to banish", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [theClaw], inkwell: 2, deck: 3 }, { play: [foe], deck: 3 });
    expect(e.asPlayerOne().activateAbility(theClaw, { ability: "THE CLAW CHOOSES", targets: [foe] })).not.toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(foe)).toBe("play");
  });
});

describe("Laugh Canister / COPYCAT", () => {
  const top1 = mc("p37d-lc-top1", "My Top", 1);
  const top2 = mc("p37d-lc-top2", "Their Top", 1);
  it("probe: {E}: my top card to inkwell facedown+exerted; chosen opponent may do the same (accepting)", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [laughCanister], deck: [fill, top1] }, { deck: [fill, top2] });
    expect(e.asPlayerOne().activateAbility(laughCanister, { ability: "COPYCAT" })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(top1)).toBe("inkwell");
    expect(e.isExerted(top1)).toBe(true);
    expect(e.isCardFaceDown(top1, "inkwell")).toBe(true);
    e.asPlayerTwo().resolveAllBagEffects({ maxIterations: 10, resolveOptional: true });
    if (e.asPlayerTwo().getPendingEffects().length > 0) e.asPlayerTwo().resolveNextPending({ resolveOptional: true });
    expect(e.asPlayerTwo().getCardZone(top2)).toBe("inkwell");
  });
  it("probe: the opponent may decline", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [laughCanister], deck: [fill, top1] }, { deck: [fill, top2] });
    expect(e.asPlayerOne().activateAbility(laughCanister, { ability: "COPYCAT" })).toBeSuccessfulCommand();
    if (e.asPlayerTwo().getPendingEffects().length > 0) e.asPlayerTwo().resolveNextPending({ resolveOptional: false });
    expect(e.asPlayerTwo().getCardZone(top2)).toBe("deck");
  });
});

describe("Flash - Efficient Clerk / Take... Your... Time", () => {
  const rusher = mc("p37d-fl-rush", "Rusher", 2, { abilities: [{ type: "keyword", keyword: "Rush" }] });
  const giveRush = createMockAction({
    id: "p37d-fl-give", name: "Give Rush", cost: 0, text: "",
    abilities: [{ type: "action", effect: { type: "gain-keyword", keyword: "Rush", duration: "this-turn", target: { selector: "chosen", count: 1, owner: "you", zones: ["play"], cardTypes: ["character"] } } } as never],
  });
  const plain = mc("p37d-fl-plain", "Plain", 2);
  it("probe: all characters lose Rush while Flash is in play (control: Rush present without Flash)", () => {
    const ctl = LorcanaMultiplayerTestEngine.createWithFixture({ play: [rusher], deck: 3 });
    expect(ctl.hasKeyword(rusher, "Rush")).toBe(true);
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [flashEfficientClerk, rusher], deck: 3 });
    expect(e.hasKeyword(rusher, "Rush")).toBe(false);
  });
  it("probe: characters can't gain Rush while Flash is in play", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [flashEfficientClerk, plain], hand: [giveRush], deck: 3 });
    expect(e.asPlayerOne().playCard(giveRush, { targets: [plain] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.hasKeyword(plain, "Rush")).toBe(false);
  });
  it("probe: Flash keeps its own Resist +1", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [flashEfficientClerk], deck: 3 });
    expect(e.getKeywordValue(flashEfficientClerk, "Resist")).toBe(1);
  });
});
