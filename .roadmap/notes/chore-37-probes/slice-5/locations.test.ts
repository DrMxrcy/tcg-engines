import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { castleWyvernAboveTheClouds } from "../010/locations/204-castle-wyvern-above-the-clouds";
import { fangRiverCity } from "../003/locations/101-fang-river-city";
import { hiddenCoveTranquilHaven } from "../009/locations/102-hidden-cove-tranquil-haven";
import { hundredAcreWoodHunnyCampsite } from "../013/locations/175-hundred-acre-wood-hunny-campsite";
import { jollyRogerHooksShip } from "../003/locations/135-jolly-roger-hooks-ship";
import { prideLandsPrideRock } from "../003/locations/033-pride-lands-pride-rock";
import { rlsLegacySolarGalleon } from "../003/locations/136-rls-legacy-solar-galleon";
import { skullRockIsolatedFortress } from "../006/locations/136-skull-rock-isolated-fortress";
import { theSorcerersTowerWondrousWorkspace } from "../003/locations/068-the-sorcerers-tower-wondrous-workspace";

const mover = createMockCharacter({ id: "p5loc-mover", name: "Mover", cost: 1, strength: 2, willpower: 3, lore: 1 });
const bystander = createMockCharacter({ id: "p5loc-bystander", name: "Bystander", cost: 1, strength: 2, willpower: 3, lore: 1 });

type Loc = typeof castleWyvernAboveTheClouds;
function setup(loc: Loc) {
  const e = LorcanaMultiplayerTestEngine.createWithFixture({
    play: [loc, mover, bystander],
    inkwell: loc.moveCost ?? 0,
    deck: 3,
  });
  const p = e.asPlayerOne();
  return { e, p };
}
function move(loc: Loc) {
  const s = setup(loc);
  const before = {
    str: s.p.getDerivedStrengthForCard(mover),
    wp: s.p.getDerivedWillpowerForCard(mover),
    lore: s.p.getCardLore(mover),
  };
  expect(s.p.moveCharacterToLocation(mover, loc).success).toBe(true);
  return { ...s, before };
}

describe("slice-5 locations: 'while here' effects reach the character moved there (and not bystanders)", () => {
  it("Castle Wyvern PROTECT THIS CASTLE (Challenger +1)", () => {
    const { p } = move(castleWyvernAboveTheClouds);
    expect(p.getKeywordValue(mover, "Challenger")).toBe(1);
    expect(p.getKeywordValue(bystander, "Challenger") ?? 0).toBe(0);
  });
  it("Castle Wyvern PROTECT THIS CASTLE #2 (Resist +1)", () => {
    const { p } = move(castleWyvernAboveTheClouds);
    expect(p.getKeywordValue(mover, "Resist")).toBe(1);
    expect(p.getKeywordValue(bystander, "Resist") ?? 0).toBe(0);
  });
  it("Fang River City static#1 (Ward)", () => {
    const { p } = move(fangRiverCity);
    expect(p.hasKeyword(mover, "Ward")).toBe(true);
    expect(p.hasKeyword(bystander, "Ward")).toBe(false);
  });
  it("Fang River City static#2 (Evasive)", () => {
    const { p } = move(fangRiverCity);
    expect(p.hasKeyword(mover, "Evasive")).toBe(true);
    expect(p.hasKeyword(bystander, "Evasive")).toBe(false);
  });
  it("Hidden Cove REVITALIZING WATERS (+1 S)", () => {
    const { p, before } = move(hiddenCoveTranquilHaven);
    expect(p.getDerivedStrengthForCard(mover)).toBe(before.str + 1);
    expect(p.getDerivedStrengthForCard(bystander)).toBe(before.str);
  });
  it("Hidden Cove REVITALIZING WATERS #2 (+1 W)", () => {
    const { p, before } = move(hiddenCoveTranquilHaven);
    expect(p.getDerivedWillpowerForCard(mover)).toBe(before.wp + 1);
    expect(p.getDerivedWillpowerForCard(bystander)).toBe(before.wp);
  });
  it("Hundred Acre Wood HOME AWAY FROM HOME (+1 W)", () => {
    const { p, before } = move(hundredAcreWoodHunnyCampsite);
    expect(p.getDerivedWillpowerForCard(mover)).toBe(before.wp + 1);
    expect(p.getDerivedWillpowerForCard(bystander)).toBe(before.wp);
  });
  it("Jolly Roger LOOK ALIVE, YOU SWABS! (Rush)", () => {
    const { p } = move(jollyRogerHooksShip);
    expect(p.hasKeyword(mover, "Rush")).toBe(true);
    expect(p.hasKeyword(bystander, "Rush")).toBe(false);
  });
  it("Pride Lands WE ARE ALL CONNECTED (+2 W)", () => {
    const { p, before } = move(prideLandsPrideRock);
    expect(p.getDerivedWillpowerForCard(mover)).toBe(before.wp + 2);
    expect(p.getDerivedWillpowerForCard(bystander)).toBe(before.wp);
  });
  it("RLS Legacy THIS IS OUR SHIP (Evasive)", () => {
    const { p } = move(rlsLegacySolarGalleon);
    expect(p.hasKeyword(mover, "Evasive")).toBe(true);
    expect(p.hasKeyword(bystander, "Evasive")).toBe(false);
  });
  it("Skull Rock FAMILIAR GROUND (+1 S)", () => {
    const { p, before } = move(skullRockIsolatedFortress);
    expect(p.getDerivedStrengthForCard(mover)).toBe(before.str + 1);
    expect(p.getDerivedStrengthForCard(bystander)).toBe(before.str);
  });
  it("Sorcerer's Tower MAGICAL POWER (+1 L)", () => {
    const { p, before } = move(theSorcerersTowerWondrousWorkspace);
    expect(p.getCardLore(mover)).toBe(before.lore + 1);
    expect(p.getCardLore(bystander)).toBe(before.lore);
  });
});
