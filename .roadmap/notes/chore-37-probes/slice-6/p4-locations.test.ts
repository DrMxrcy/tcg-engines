import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { andysRoomHomeBase } from "../012/locations/034-andys-room-home-base";
import { carlFredricksenRussellIntrepidExplorers } from "../013/characters/098-carl-fredricksen-russell-intrepid-explorers";
import { hundredAcreWoodHunnyCampsite } from "../013/locations/175-hundred-acre-wood-hunny-campsite";
import { instituteOfTechnologyPrestigiousUniversity } from "../006/locations/170-institute-of-technology-prestigious-university";
import { theGreatIlluminaryRadiantBallroom } from "../005/locations/169-the-great-illuminary-radiant-ballroom";
import { ursulasLairEyeOfTheStorm } from "../004/locations/068-ursulas-lair-eye-of-the-storm";
import { casaMadrigalCasita } from "../009/locations/068-casa-madrigal-casita";
import { winnieThePoohHunnyPirate } from "../006/characters/003-winnie-the-pooh-hunny-pirate";

const ch = (id: string, extra: Partial<Parameters<typeof createMockCharacter>[0]> = {}) =>
  createMockCharacter({ id: "p4-" + id, name: extra.name ?? "P4 " + id, cost: 2, strength: 1, willpower: 3, lore: 1, ...extra });

describe("Andy's Room - Home Base / ANDY'S FAVORITE: while you have only 1 character here, they get +2 W and +1 L", () => {
  it("exactly 1 character here: +2 willpower, +1 lore", () => {
    const a = ch("a");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [andysRoomHomeBase, { card: a, atLocation: andysRoomHomeBase }], deck: 3 });
    expect(e.asPlayerOne().getDerivedWillpowerForCard(a)).toBe(a.willpower + 2);
    expect(e.asPlayerOne().getCardLore(a)).toBe((a.lore ?? 0) + 1);
  });
  it("2 characters here: no bonus", () => {
    const a = ch("a"), b = ch("b");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [andysRoomHomeBase, { card: a, atLocation: andysRoomHomeBase }, { card: b, atLocation: andysRoomHomeBase }],
      deck: 3,
    });
    expect(e.asPlayerOne().getDerivedWillpowerForCard(a)).toBe(a.willpower);
    expect(e.asPlayerOne().getCardLore(a)).toBe(a.lore ?? 0);
  });
  it("a character elsewhere gets nothing", () => {
    const a = ch("a"), b = ch("b");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [andysRoomHomeBase, { card: a, atLocation: andysRoomHomeBase }, b], deck: 3 });
    expect(e.asPlayerOne().getDerivedWillpowerForCard(b)).toBe(b.willpower);
    expect(e.asPlayerOne().getCardLore(b)).toBe(b.lore ?? 0);
  });
});

describe("Carl Fredricksen & Russell / OUTDOOR SKILLS: while at a location, all characters at that location get +1 L and gain Evasive", () => {
  it("at a location: Carl and a friend there get +1 lore and Evasive; one elsewhere does not", () => {
    const friend = ch("friend"), away = ch("away");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [andysRoomHomeBase, { card: carlFredricksenRussellIntrepidExplorers, atLocation: andysRoomHomeBase }, { card: friend, atLocation: andysRoomHomeBase }, away],
      deck: 3,
    });
    const p = e.asPlayerOne();
    expect(p.getCardLore(friend)).toBe((friend.lore ?? 0) + 1);
    expect(p.hasKeyword(friend, "Evasive")).toBe(true);
    expect(p.getCardLore(carlFredricksenRussellIntrepidExplorers)).toBe((carlFredricksenRussellIntrepidExplorers.lore ?? 0) + 1);
    expect(p.hasKeyword(carlFredricksenRussellIntrepidExplorers, "Evasive")).toBe(true);
    expect(p.getCardLore(away)).toBe(away.lore ?? 0);
    expect(p.hasKeyword(away, "Evasive")).toBe(false);
  });
  it("not at a location: nobody gets the bonus", () => {
    const other = ch("other");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [carlFredricksenRussellIntrepidExplorers, other], deck: 3 });
    expect(e.asPlayerOne().getCardLore(other)).toBe(other.lore ?? 0);
    expect(e.asPlayerOne().hasKeyword(other, "Evasive")).toBe(false);
  });
});

describe("Hundred Acre Wood - Hunny Campsite / HUNNY QUEST: Hunny characters get +1 L while here", () => {
  it("Hunny character here +1 lore; non-Hunny here and Hunny elsewhere do not", () => {
    const hunnyHere = ch("hunny", { classifications: ["Storyborn", "Hunny"] });
    const hunnyAway = ch("hunnyaway", { classifications: ["Storyborn", "Hunny"] });
    const plain = ch("plain");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [hundredAcreWoodHunnyCampsite, { card: hunnyHere, atLocation: hundredAcreWoodHunnyCampsite }, { card: plain, atLocation: hundredAcreWoodHunnyCampsite }, hunnyAway],
      deck: 3,
    });
    const p = e.asPlayerOne();
    expect(p.getCardLore(hunnyHere)).toBe((hunnyHere.lore ?? 0) + 1);
    expect(p.getCardLore(plain)).toBe(plain.lore ?? 0);
    expect(p.getCardLore(hunnyAway)).toBe(hunnyAway.lore ?? 0);
  });
});

describe("Institute of Technology - Prestigious University", () => {
  it("WELCOME TO THE LAB: Inventor characters get +1 W while here", () => {
    const inv = ch("inv", { classifications: ["Storyborn", "Inventor"] });
    const non = ch("non");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [instituteOfTechnologyPrestigiousUniversity, { card: inv, atLocation: instituteOfTechnologyPrestigiousUniversity }, { card: non, atLocation: instituteOfTechnologyPrestigiousUniversity }],
      deck: 3,
    });
    expect(e.asPlayerOne().getDerivedWillpowerForCard(inv)).toBe(inv.willpower + 1);
    expect(e.asPlayerOne().getDerivedWillpowerForCard(non)).toBe(non.willpower);
  });
  it("PUSH THE BOUNDARIES: at the start of your turn, with a character here, gain 1 lore", () => {
    const inv = ch("inv2");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [instituteOfTechnologyPrestigiousUniversity, { card: inv, atLocation: instituteOfTechnologyPrestigiousUniversity }], deck: 6 },
      { deck: 6 },
    );
    expect(e.getLore("player_one")).toBe(0);
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects();
    expect(e.getLore("player_one")).toBe(1);
  });
  it("PUSH THE BOUNDARIES: no character here -> no lore", () => {
    const inv = ch("inv3");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [instituteOfTechnologyPrestigiousUniversity, inv], deck: 6 },
      { deck: 6 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects();
    expect(e.getLore("player_one")).toBe(0);
  });
});

describe("The Great Illuminary - Radiant Ballroom / WARM WELCOME: characters with Support get +1 L and +2 W while here", () => {
  it("Support character here gets +1 lore and +2 willpower; non-Support here and Support elsewhere do not", () => {
    const plain = ch("plain");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        theGreatIlluminaryRadiantBallroom,
        { card: winnieThePoohHunnyPirate, atLocation: theGreatIlluminaryRadiantBallroom },
        { card: plain, atLocation: theGreatIlluminaryRadiantBallroom },
      ],
      deck: 3,
    });
    const p = e.asPlayerOne();
    expect(p.getCardLore(winnieThePoohHunnyPirate)).toBe((winnieThePoohHunnyPirate.lore ?? 0) + 1);
    expect(p.getDerivedWillpowerForCard(winnieThePoohHunnyPirate)).toBe(winnieThePoohHunnyPirate.willpower + 2);
    expect(p.getCardLore(plain)).toBe(plain.lore ?? 0);
    expect(p.getDerivedWillpowerForCard(plain)).toBe(plain.willpower);
  });
  it("Support character elsewhere gets nothing", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [theGreatIlluminaryRadiantBallroom, winnieThePoohHunnyPirate], deck: 3 });
    expect(e.asPlayerOne().getCardLore(winnieThePoohHunnyPirate)).toBe(winnieThePoohHunnyPirate.lore ?? 0);
    expect(e.asPlayerOne().getDerivedWillpowerForCard(winnieThePoohHunnyPirate)).toBe(winnieThePoohHunnyPirate.willpower);
  });
});

describe("Ursula's Lair - Eye of the Storm / SEAT OF POWER: characters named Ursula get +1 L while here", () => {
  it("character named Ursula here +1 lore; other name here and Ursula elsewhere do not", () => {
    const ursula = ch("ursula", { name: "Ursula" });
    const ursulaAway = ch("ursula2", { name: "Ursula" });
    const other = ch("other");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [ursulasLairEyeOfTheStorm, { card: ursula, atLocation: ursulasLairEyeOfTheStorm }, { card: other, atLocation: ursulasLairEyeOfTheStorm }, ursulaAway],
      deck: 3,
    });
    const p = e.asPlayerOne();
    expect(p.getCardLore(ursula)).toBe((ursula.lore ?? 0) + 1);
    expect(p.getCardLore(other)).toBe(other.lore ?? 0);
    expect(p.getCardLore(ursulaAway)).toBe(ursulaAway.lore ?? 0);
  });
});

describe("Casa Madrigal - Casita / OUR HOME: at the start of your turn, if you have a character here, gain 1 lore", () => {
  it("character here -> +1 lore at the start of my next turn", () => {
    const c = ch("c");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [casaMadrigalCasita, { card: c, atLocation: casaMadrigalCasita }], deck: 6 },
      { deck: 6 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects();
    expect(e.getLore("player_one")).toBe(1);
  });
  it("no character here -> no lore", () => {
    const c = ch("c2");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [casaMadrigalCasita, c], deck: 6 }, { deck: 6 });
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects();
    expect(e.getLore("player_one")).toBe(0);
  });
});
