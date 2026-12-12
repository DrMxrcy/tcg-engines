import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockAction, createMockCharacter, createMockLocation, createMockSong } from "@tcg/lorcana-engine/testing";
import { allFunnedOut } from "../005/actions/164-all-funned-out";
import { allIsFound } from "../007/actions/178-all-is-found";
import { letItGo } from "../001/actions/163-let-it-go";
import { chichaDedicatedMotherP2Challenge } from "../005/characters/p2-005-chicha-dedicated-mother-challenge";
import { jafarPowerhungryVizier } from "../006/characters/193-jafar-power-hungry-vizier";
import { rayaGuidanceSeeker } from "../007/characters/186-raya-guidance-seeker";
import { rayaKumandranRiderEnchanted } from "../006/characters/214-raya-kumandran-rider-enchanted";
import { moanaCuriousExplorerIconic } from "../011/characters/242-moana-curious-explorer-iconic";
import { goofySetForAdventureEpic } from "../009/characters/211-goofy-set-for-adventure-epic";
import { heiheiAccidentalExplorer } from "../003/characters/107-heihei-accidental-explorer";
import { _4townHottestBandOfTheYear } from "../013/characters/017-4town-hottest-band-of-the-year";
import { underTheSea } from "../009/actions/097-under-the-sea";
import { nickWildeToyDriveOfficer } from "../014/characters/014-nick-wilde-toy-drive-officer";
import { merlinsCottageTheWizardsHome } from "../005/locations/170-merlins-cottage-the-wizards-home";
import { rozAlwaysWatching } from "../013/characters/145-roz-always-watching";
import { omnidroidUltimateIteration } from "../013/characters/196-omnidroid-ultimate-iteration";
import { auroraDelightfulMusician } from "../014/characters/019-aurora-delightful-musician";
import { owlIslandSecludedEntrance } from "../006/locations/102-owl-island-secluded-entrance";
import { winnieThePoohHunnyPirate } from "../006/characters/003-winnie-the-pooh-hunny-pirate";
import { hueySavvyNephew } from "../009/characters/138-huey-savvy-nephew";
import { rapunzelFlynnRiderUnlikelyPair } from "../013/characters/100-rapunzel-flynn-rider-unlikely-pair";
import { donaldDuckPieSlinger } from "../005/characters/107-donald-duck-pie-slinger";
import { donaldDuckBoisterousFowl } from "../001/characters/108-donald-duck-boisterous-fowl";

const ch = (id: string, extra: Partial<Parameters<typeof createMockCharacter>[0]> = {}) =>
  createMockCharacter({ id: "p6-" + id, name: extra.name ?? "P6 " + id, cost: 2, strength: 1, willpower: 3, lore: 1, ...extra });

// resolve everything waiting for player one; targets/optional apply where accepted
function settle(e: LorcanaMultiplayerTestEngine, opts: Record<string, unknown> = { resolveOptional: true }, rounds = 10) {
  const { targets: _t, ...noTargets } = opts as { targets?: unknown };
  for (let i = 0; i < rounds; i++) {
    const p1 = e.asPlayerOne();
    if (p1.getPendingEffects().length === 0 && p1.getBagCount() === 0) return;
    if (p1.getPendingEffects().length > 0) {
      if (p1.resolveNextPending(opts).success || p1.resolveNextPending(noTargets).success) continue;
    }
    let progressed = false;
    for (const bag of p1.getBagEffects()) {
      if (p1.resolveBag(bag.id, opts).success || p1.resolveBag(bag.id, noTargets).success) {
        progressed = true;
        break;
      }
    }
    if (!progressed) return;
  }
}
const handSize = (e: LorcanaMultiplayerTestEngine, who: "player_one" | "player_two" = "player_one") =>
  e.getCardInstanceIdsInZone("hand", who).length;

describe("Chicha - Dedicated Mother (P2 challenge) / ONE ON THE WAY: your turn, when you put a card into your inkwell, if it's the second this turn, you may draw", () => {
  it("first card inked: no draw", () => {
    const i1 = ch("i1");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [i1], play: [chichaDedicatedMotherP2Challenge], deck: 6 });
    const before = handSize(e);
    expect(e.asPlayerOne().ink(i1)).toBeSuccessfulCommand();
    settle(e);
    expect(handSize(e)).toBe(before - 1);
  });
  it("second card put into the inkwell from the DISCARD by an effect (ink move, then All Is Found): may draw 1 (control)", () => {
    const i1 = ch("i2b"), d1 = ch("d1b");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [i1, allIsFound], discard: [d1], play: [chichaDedicatedMotherP2Challenge], inkwell: allIsFound.cost, deck: 6,
    });
    expect(e.asPlayerOne().ink(i1)).toBeSuccessfulCommand();
    settle(e);
    const before = handSize(e);
    expect(e.asPlayerOne().playCard(allIsFound)).toBeSuccessfulCommand();
    settle(e, { resolveOptional: true, targets: [d1] });
    expect(e.asPlayerOne().getCardZone(d1)).toBe("inkwell");
    expect(handSize(e)).toBe(before - 1 + 1);
  });
  it("second card put into the inkwell FROM PLAY by an effect (ink move, then All Funned Out): may draw 1", () => {
    const i1 = ch("i2"), sac = ch("sac");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [i1, allFunnedOut], play: [chichaDedicatedMotherP2Challenge, sac], inkwell: allFunnedOut.cost, deck: 6,
    });
    expect(e.asPlayerOne().ink(i1)).toBeSuccessfulCommand();
    settle(e);
    const before = handSize(e); // [allFunnedOut]
    expect(e.asPlayerOne().playCard(allFunnedOut)).toBeSuccessfulCommand();
    settle(e, { resolveOptional: true, targets: [sac] });
    expect(e.asPlayerOne().getCardZone(sac)).toBe("inkwell");
    // all funned out left the hand (-1), chicha draw +1
    expect(handSize(e)).toBe(before - 1 + 1);
  });
});

describe("Jafar - Power-Hungry Vizier / YOU WILL BE PAID WHEN THE TIME COMES: during your turn, whenever a card is put into your inkwell, deal 1 damage to chosen character", () => {
  it("inking a card on my turn deals 1 damage to the chosen character", () => {
    const i1 = ch("i3"), victim = ch("victim", { willpower: 4 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [i1], play: [jafarPowerhungryVizier], deck: 6 },
      { play: [victim], deck: 6 },
    );
    expect(e.asPlayerOne().ink(i1)).toBeSuccessfulCommand();
    settle(e, { resolveOptional: true, targets: [victim] });
    expect(e.asPlayerTwo().getDamage(victim)).toBe(1);
  });
  it("a card put into my inkwell by an effect (All Funned Out) also deals 1 damage", () => {
    const sac = ch("sac2"), victim = ch("victim2", { willpower: 4 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [allFunnedOut], play: [jafarPowerhungryVizier, sac], inkwell: allFunnedOut.cost, deck: 6 },
      { play: [victim], deck: 6 },
    );
    expect(e.asPlayerOne().playCard(allFunnedOut)).toBeSuccessfulCommand();
    settle(e, { resolveOptional: true, targets: [sac] });
    expect(e.asPlayerOne().getCardZone(sac)).toBe("inkwell");
    settle(e, { resolveOptional: true, targets: [victim] });
    expect(e.asPlayerTwo().getDamage(victim)).toBe(1);
  });
  it("a card put into my inkwell during the OPPONENT's turn does not trigger it", () => {
    const mineChar = ch("mine"), victim = ch("victim3", { willpower: 4 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [jafarPowerhungryVizier, mineChar], deck: 6 },
      { hand: [letItGo], play: [victim], inkwell: letItGo.cost, deck: 6 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().playCard(letItGo)).toBeSuccessfulCommand();
    e.asPlayerTwo().resolvePendingByCard(letItGo, { targets: [mineChar] });
    settle(e, { resolveOptional: true, targets: [victim] });
    expect(e.asPlayerOne().getCardZone(mineChar)).toBe("inkwell");
    expect(e.asPlayerTwo().getDamage(victim)).toBe(0);
  });
});

describe("Raya - Guidance Seeker / A GREATER PURPOSE: during your turn, whenever a card is put into your inkwell, gains Resist +1 until the start of your next turn", () => {
  it("inking gives Resist +1; it is still there on the opponent's turn", () => {
    const i1 = ch("i4");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [i1], play: [rayaGuidanceSeeker], deck: 6 }, { deck: 6 });
    expect(e.asPlayerOne().hasKeyword(rayaGuidanceSeeker, "Resist")).toBe(false);
    expect(e.asPlayerOne().ink(i1)).toBeSuccessfulCommand();
    settle(e);
    expect(e.asPlayerOne().getKeywordValue(rayaGuidanceSeeker, "Resist")).toBe(1);
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getKeywordValue(rayaGuidanceSeeker, "Resist")).toBe(1);
  });
});

describe("Raya - Kumandran Rider (Enchanted) / COME ON, LET'S DO THIS: once during your turn, whenever a card is put into your inkwell, you may ready another chosen character of yours; they can't quest this turn", () => {
  it("ink -> ready another exerted character, which can't quest this turn", () => {
    const i1 = ch("i5"), ally = ch("ally", { lore: 2 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [i1], play: [rayaKumandranRiderEnchanted, { card: ally, exerted: true, isDrying: false }], deck: 6,
    });
    expect(e.asPlayerOne().ink(i1)).toBeSuccessfulCommand();
    settle(e, { resolveOptional: true, targets: [ally] });
    expect(e.isExerted(ally)).toBe(false);
    expect(e.hasRestriction(ally, "cant-quest")).toBe(true);
    expect(e.asPlayerOne().quest(ally)).not.toBeSuccessfulCommand();
  });
  it("only once per turn: a second card put into the inkwell does not trigger again", () => {
    const i1 = ch("i6"), ally = ch("ally2"), ally2 = ch("ally3"), sac = ch("sac3");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [i1, allFunnedOut], play: [rayaKumandranRiderEnchanted, { card: ally, exerted: true, isDrying: false }, { card: ally2, exerted: true, isDrying: false }, sac],
      inkwell: allFunnedOut.cost, deck: 6,
    });
    expect(e.asPlayerOne().ink(i1)).toBeSuccessfulCommand();
    settle(e, { resolveOptional: true, targets: [ally] });
    expect(e.asPlayerOne().playCard(allFunnedOut)).toBeSuccessfulCommand();
    settle(e, { resolveOptional: true, targets: [sac] });
    settle(e, { resolveOptional: true, targets: [ally2] });
    expect(e.isExerted(ally2)).toBe(true);
  });
});

describe("Moana - Curious Explorer (Iconic) / ANCESTRAL LEGACY: you can ink cards from your discard", () => {
  it("with Moana in play, an inkable card in the discard can be put into the inkwell", () => {
    const d = ch("disc");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ discard: [d], play: [moanaCuriousExplorerIconic], deck: 4 });
    expect(e.asPlayerOne().ink(d)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(d)).toBe("inkwell");
  });
  it("without Moana, a card in the discard cannot be inked", () => {
    const d = ch("disc2");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ discard: [d], deck: 4 });
    expect(e.asPlayerOne().ink(d)).not.toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(d)).toBe("discard");
  });
});

describe("Goofy - Set for Adventure (Epic) / FAMILY VACATION: once during your turn, whenever this character moves to a location, you may move one of your other characters there for free; if you do, draw a card", () => {
  const loc = createMockLocation({ id: "p6-locg", name: "P6 Loc G", cost: 1, moveCost: 1, willpower: 5, lore: 0 });
  const loc2 = createMockLocation({ id: "p6-locg2", name: "P6 Loc G2", cost: 1, moveCost: 1, willpower: 5, lore: 0 });
  it("Goofy moves -> friend moves to the same location for free and I draw", () => {
    const friend = ch("friend");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [loc, { card: goofySetForAdventureEpic, isDrying: false }, { card: friend, isDrying: false }], inkwell: 1, deck: 6,
    });
    const before = handSize(e);
    expect(e.asPlayerOne().moveCharacterToLocation(goofySetForAdventureEpic, loc)).toBeSuccessfulCommand();
    settle(e, { resolveOptional: true, targets: [friend] });
    expect(e.asPlayerOne().getCardLocationId(friend)).toBe(e.findCardInstanceId(loc, "play", "player_one"));
    expect(e.asPlayerOne().getAvailableInk("player_one")).toBe(0);
    expect(handSize(e)).toBe(before + 1);
  });
  it("only once per turn: Goofy's second move this turn does not trigger", () => {
    const friend = ch("friend2"), friend2 = ch("friend3");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [loc, loc2, { card: goofySetForAdventureEpic, isDrying: false }, { card: friend, isDrying: false }, { card: friend2, isDrying: false }], inkwell: 2, deck: 6,
    });
    expect(e.asPlayerOne().moveCharacterToLocation(goofySetForAdventureEpic, loc)).toBeSuccessfulCommand();
    settle(e, { resolveOptional: true, targets: [friend] });
    expect(e.asPlayerOne().moveCharacterToLocation(goofySetForAdventureEpic, loc2)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(0);
  });
});

describe("HeiHei - Accidental Explorer / MINDLESS WANDERING: once per turn, when this character moves to a location, each opponent loses 1 lore", () => {
  const loc = createMockLocation({ id: "p6-loch", name: "P6 Loc H", cost: 1, moveCost: 1, willpower: 5, lore: 0 });
  const loc2 = createMockLocation({ id: "p6-loch2", name: "P6 Loc H2", cost: 1, moveCost: 1, willpower: 5, lore: 0 });
  it("moving to a location -> opponent loses 1 lore; second move the same turn -> no further loss", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [loc, loc2, { card: heiheiAccidentalExplorer, isDrying: false }], inkwell: 2, deck: 6 },
      { lore: 3, deck: 6 },
    );
    expect(e.asPlayerOne().moveCharacterToLocation(heiheiAccidentalExplorer, loc)).toBeSuccessfulCommand();
    settle(e);
    expect(e.getLore("player_two")).toBe(2);
    expect(e.asPlayerOne().moveCharacterToLocation(heiheiAccidentalExplorer, loc2)).toBeSuccessfulCommand();
    settle(e);
    expect(e.getLore("player_two")).toBe(2);
  });
});

describe("4*Town - Hottest Band of the Year / STAR PERFORMANCE: whenever this character sings a song with Sing Together, draw a card", () => {
  it("sings Under the Sea (Sing Together 8) together with another character -> draw 1", () => {
    const helper = ch("helper", { cost: 3 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [underTheSea], play: [{ card: _4townHottestBandOfTheYear, isDrying: false }, { card: helper, isDrying: false }], deck: 6,
    });
    expect(e.asPlayerOne().playSongTogether(underTheSea, [_4townHottestBandOfTheYear, helper])).toBeSuccessfulCommand();
    settle(e);
    expect(handSize(e)).toBe(1);
  });
  it("sings an ordinary song alone -> no draw", () => {
    const song = createMockSong({ id: "p6-song", name: "P6 Song", cost: 1, text: "Nothing." });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [song], play: [{ card: _4townHottestBandOfTheYear, isDrying: false }], deck: 6,
    });
    expect(e.asPlayerOne().singSong(song, _4townHottestBandOfTheYear)).toBeSuccessfulCommand();
    settle(e);
    expect(handSize(e)).toBe(0);
  });
});

describe("Nick Wilde - Toy Drive Officer / Community Outreach: at the end of your turn, if you played 2 or more characters this turn, draw a card", () => {
  it("played 2 characters -> draws 1 at the end of the turn", () => {
    const c1 = ch("n1", { cost: 1 }), c2 = ch("n2", { cost: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [c1, c2], play: [nickWildeToyDriveOfficer], inkwell: 2, deck: 6 }, { deck: 6 });
    expect(e.asPlayerOne().playCard(c1)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().playCard(c2)).toBeSuccessfulCommand();
    const before = handSize(e);
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    settle(e);
    expect(handSize(e)).toBe(before + 1);
  });
  it("played only 1 character -> no draw", () => {
    const c1 = ch("n3", { cost: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [c1], play: [nickWildeToyDriveOfficer], inkwell: 1, deck: 6 }, { deck: 6 });
    expect(e.asPlayerOne().playCard(c1)).toBeSuccessfulCommand();
    const before = handSize(e);
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    settle(e);
    expect(handSize(e)).toBe(before);
  });
});

describe("Merlin's Cottage - The Wizard's Home / KNOWLEDGE IS POWER: each player plays with the top card of their deck face up", () => {
  it("both players' top deck cards are visible to both players; not so without the location", () => {
    const base = { deck: 6 };
    const without = LorcanaMultiplayerTestEngine.createWithFixture(base, { deck: 6 });
    const topP2Without = without.getCardInstanceIdsInZone("deck", "player_two").at(-1)!;
    expect(without.isCardVisible(topP2Without, "playerOne")).toBe(false);

    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [merlinsCottageTheWizardsHome], deck: 6 }, { deck: 6 });
    const topP1 = e.getCardInstanceIdsInZone("deck", "player_one").at(-1)!;
    const topP2 = e.getCardInstanceIdsInZone("deck", "player_two").at(-1)!;
    expect(e.isCardVisible(topP1, "playerTwo")).toBe(true);
    expect(e.isCardVisible(topP2, "playerOne")).toBe(true);
  });
});

describe("Roz - Always Watching / ALWAYS: each opponent plays with the top card of their deck faceup", () => {
  it("the opponent's top deck card is visible to me; my own top card is not revealed to them", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [rozAlwaysWatching], deck: 6 }, { deck: 6 });
    const topP1 = e.getCardInstanceIdsInZone("deck", "player_one").at(-1)!;
    const topP2 = e.getCardInstanceIdsInZone("deck", "player_two").at(-1)!;
    expect(e.isCardVisible(topP2, "playerOne")).toBe(true);
    expect(e.isCardVisible(topP1, "playerTwo")).toBe(false);
  });
});

describe("Omnidroid - Ultimate Iteration / RETURN ON INVESTMENT: when you shift this character, you may return all cards under it to your hand", () => {
  it("shift onto a stack: all cards under return to hand on accept", () => {
    // Shift needs a base with the same name
    const base = ch("base", { cost: 2, name: "Omnidroid", version: "Prototype" }), under = ch("under", { cost: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [omnidroidUltimateIteration, under], play: [base], inkwell: omnidroidUltimateIteration.cost, deck: 6,
    });
    e.putCardUnder(base, under); // fixture: move the hand card under the base character
    expect(e.asPlayerOne().getCardsUnderCount(base)).toBe(1);
    const shiftTarget = e.findCardInstanceId(base, "play", "player_one");
    expect(e.asPlayerOne().playCard(omnidroidUltimateIteration, { cost: { cost: "shift", shiftTarget } })).toBeSuccessfulCommand();
    settle(e, { resolveOptional: true });
    expect(e.asPlayerOne().getCardZone(under)).toBe("hand");
    expect(e.asPlayerOne().getCardZone(base)).toBe("hand");
    expect(e.asPlayerOne().getCardsUnderCount(omnidroidUltimateIteration)).toBe(0);
  });
  it("played from hand without Shift: no trigger", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [omnidroidUltimateIteration], inkwell: omnidroidUltimateIteration.cost, deck: 6,
    });
    expect(e.asPlayerOne().playCard(omnidroidUltimateIteration)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(0);
  });
});

describe("Aurora - Delightful Musician / JOYOUS RECEPTION: at the end of your turn, if you played a song this turn, gain 1 lore", () => {
  const song = createMockSong({ id: "p6-song-a", name: "P6 Song A", cost: 0, text: "Nothing." });
  it("played a song -> +1 lore at end of turn", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [song], play: [auroraDelightfulMusician], deck: 6 }, { deck: 6 });
    expect(e.asPlayerOne().playCard(song)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    settle(e);
    expect(e.getLore("player_one")).toBe(1);
  });
  it("no song played -> no lore", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [auroraDelightfulMusician], deck: 6 }, { deck: 6 });
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    settle(e);
    expect(e.getLore("player_one")).toBe(0);
  });
});

describe("Owl Island - Secluded Entrance / LOTS TO LEARN: whenever you play a second action in a turn, gain 3 lore", () => {
  const a1 = createMockAction({ id: "p6-act1", name: "P6 Act 1", cost: 0, text: "Nothing." });
  const a2 = createMockAction({ id: "p6-act2", name: "P6 Act 2", cost: 0, text: "Nothing." });
  const a3 = createMockAction({ id: "p6-act3", name: "P6 Act 3", cost: 0, text: "Nothing." });
  it("1st action: no lore; 2nd: +3; 3rd: no more", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [a1, a2, a3], play: [owlIslandSecludedEntrance], deck: 6 });
    expect(e.asPlayerOne().playCard(a1)).toBeSuccessfulCommand();
    settle(e);
    expect(e.getLore("player_one")).toBe(0);
    expect(e.asPlayerOne().playCard(a2)).toBeSuccessfulCommand();
    settle(e);
    expect(e.getLore("player_one")).toBe(3);
    expect(e.asPlayerOne().playCard(a3)).toBeSuccessfulCommand();
    settle(e);
    expect(e.getLore("player_one")).toBe(3);
  });
});

describe("Winnie the Pooh - Hunny Pirate / WE'RE PIRATES, YOU SEE: whenever this character quests, you pay 1 less for the next Pirate character you play this turn", () => {
  const pirate = (id: string) => ch(id, { cost: 3, classifications: ["Storyborn", "Pirate"] as never });
  it("quest -> next Pirate costs 1 less, the one after costs full", () => {
    const p1 = pirate("pir1"), p2 = pirate("pir2");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [p1, p2], play: [{ card: winnieThePoohHunnyPirate, isDrying: false }], inkwell: 5, deck: 6,
    });
    expect(e.asPlayerOne().quest(winnieThePoohHunnyPirate)).toBeSuccessfulCommand();
    settle(e);
    expect(e.asPlayerOne().playCard(p1)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getAvailableInk("player_one")).toBe(3);
    expect(e.asPlayerOne().playCard(p2)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getAvailableInk("player_one")).toBe(0);
  });
  it("a non-Pirate is not discounted", () => {
    const plain = ch("plainpir", { cost: 3 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [plain], play: [{ card: winnieThePoohHunnyPirate, isDrying: false }], inkwell: 2, deck: 6,
    });
    expect(e.asPlayerOne().quest(winnieThePoohHunnyPirate)).toBeSuccessfulCommand();
    settle(e);
    expect(e.asPlayerOne().playCard(plain)).not.toBeSuccessfulCommand();
  });
});

describe("Huey - Savvy Nephew", () => {
  const dewey = ch("dewey", { name: "Dewey", strength: 1 });
  const louie = ch("louie", { name: "Louie", strength: 1 });
  it("keyword Support: when he quests, add his strength to another chosen character this turn", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: hueySavvyNephew, isDrying: false }, dewey], deck: 6 });
    const before = e.asPlayerOne().getCardStrength(dewey);
    expect(e.asPlayerOne().quest(hueySavvyNephew)).toBeSuccessfulCommand();
    settle(e, { resolveOptional: true, targets: [dewey] });
    expect(e.asPlayerOne().getCardStrength(dewey)).toBe(before + hueySavvyNephew.strength);
  });
  it("THREE NEPHEWS: quests with Dewey and Louie in play -> may draw 3", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: hueySavvyNephew, isDrying: false }, dewey, louie], deck: 8 });
    const before = handSize(e);
    expect(e.asPlayerOne().quest(hueySavvyNephew)).toBeSuccessfulCommand();
    settle(e, { resolveOptional: true, targets: [dewey] });
    expect(handSize(e)).toBe(before + 3);
  });
  it("THREE NEPHEWS: Louie missing -> no draw", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: hueySavvyNephew, isDrying: false }, dewey], deck: 8 });
    const before = handSize(e);
    expect(e.asPlayerOne().quest(hueySavvyNephew)).toBeSuccessfulCommand();
    settle(e, { resolveOptional: true, targets: [dewey] });
    expect(handSize(e)).toBe(before);
  });
});

describe("Rapunzel & Flynn Rider - Unlikely Pair / CLEVER SWAP: whenever this character quests, you may draw a card, then choose and discard a card", () => {
  it("accept: draw 1, then discard the chosen card", () => {
    const h1 = ch("rh1"), h2 = ch("rh2");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [h1, h2], play: [{ card: rapunzelFlynnRiderUnlikelyPair, isDrying: false }], deck: 6 });
    expect(e.asPlayerOne().quest(rapunzelFlynnRiderUnlikelyPair)).toBeSuccessfulCommand();
    settle(e, { resolveOptional: true, targets: [h1] });
    expect(e.asPlayerOne().getCardZone(h1)).toBe("discard");
    expect(handSize(e)).toBe(2); // 2 + 1 drawn - 1 discarded
  });
  it("decline: nothing drawn, nothing discarded", () => {
    const h1 = ch("rh3");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [h1], play: [{ card: rapunzelFlynnRiderUnlikelyPair, isDrying: false }], deck: 6 });
    expect(e.asPlayerOne().quest(rapunzelFlynnRiderUnlikelyPair)).toBeSuccessfulCommand();
    settle(e, { resolveOptional: false });
    expect(handSize(e)).toBe(1);
    expect(e.asPlayerOne().getCardZone(h1)).toBe("hand");
  });
});

describe("Donald Duck - Pie Slinger / HUMBLE PIE (base 5-107; the Magical Places 2026 printing MP-2026-2 has no engine card)", () => {
  it("shifted in: each opponent loses 2 lore", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [donaldDuckPieSlinger], play: [donaldDuckBoisterousFowl], inkwell: donaldDuckPieSlinger.cost, deck: 4 },
      { lore: 5, deck: 4 },
    );
    const shiftTarget = e.findCardInstanceId(donaldDuckBoisterousFowl, "play", "player_one");
    expect(e.asPlayerOne().playCard(donaldDuckPieSlinger, { cost: { cost: "shift", shiftTarget } })).toBeSuccessfulCommand();
    settle(e);
    expect(e.getLore("player_two")).toBe(3);
  });
});
