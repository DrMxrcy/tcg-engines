
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockLocation, createMockItem } from "@tcg/lorcana-engine/testing";
import { rayaGuardianOfTheDragonGem } from "../../004/characters/122-raya-guardian-of-the-dragon-gem";
import { honeyLemonChemicalGenius } from "../../006/characters/074-honey-lemon-chemical-genius";
import { mauiWhale } from "../../003/characters/114-maui-whale";
import { obscurosphere } from "../../005/items/099-obscurosphere";
import { cobraBubblesFormerCia } from "../../006/characters/188-cobra-bubbles-former-cia";
import { elsaFierceProtector } from "../../008/characters/060-elsa-fierce-protector";

const loc = createMockLocation({ id: "k2-loc", name: "Loc", cost: 1 });
const atLoc = createMockCharacter({ id: "k2-at", name: "AtLoc", cost: 1 });
const offLoc = createMockCharacter({ id: "k2-off", name: "OffLoc", cost: 1 });
const oppEx = createMockCharacter({ id: "k2-opp", name: "OppEx", cost: 1 });
const filler = createMockCharacter({ id: "fill-1", name: "Filler1", cost: 1 });
const filler2 = createMockCharacter({ id: "fill-2", name: "Filler2", cost: 1 });
const ally = createMockCharacter({ id: "ally-1", name: "Ally1", cost: 1 });

function rayaGame() {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [rayaGuardianOfTheDragonGem], inkwell: 4, deck: 3,
      play: [loc, { card: atLoc, exerted: true, atLocation: loc }, { card: offLoc, exerted: true }] },
    { play: [{ card: oppEx, exerted: true }], deck: 3 },
  );
}

describe("K2 probe", () => {
  it("probe default", () => {
    const g = rayaGame();
    expect(g.asPlayerOne().playCard(rayaGuardianOfTheDragonGem)).toBeSuccessfulCommand();
    console.log("K2P default exerted at/off/opp", g.isExerted(atLoc), g.isExerted(offLoc), g.isExerted(oppEx), "bag", g.asPlayerOne().getBagCount(), "pending", g.asPlayerOne().getPendingEffects().length, "cq raya/at/off/opp", g.hasRestriction(rayaGuardianOfTheDragonGem,"cant-quest"), g.hasRestriction(atLoc,"cant-quest"), g.hasRestriction(offLoc,"cant-quest"), g.hasRestriction(oppEx,"cant-quest"));
  });
  it("probe prevent auto", () => {
    const g = rayaGame();
    expect(g.asPlayerOne().playCard(rayaGuardianOfTheDragonGem, { preventAutoResolveTriggeredEffects: true })).toBeSuccessfulCommand();
    console.log("K2P prevent bag", JSON.stringify(g.asPlayerOne().getBagEffects()).slice(0,1500), "pending", g.asPlayerOne().getPendingEffects().length);
  });
});
describe("K2 raya", () => {
  const idOf = (g: any, c: any, p = "player_one") => g.findCardInstanceId(c, "play", p);
  it("K2-control: setup places atLoc at location", () => {
    const g = rayaGame();
    expect(g.asPlayerOne().getCard(atLoc).atLocationId).toBe(g.asPlayerOne().getCard(loc).id);
    expect(g.asPlayerOne().getCard(offLoc).atLocationId).toBeFalsy();
    expect(g.isExerted(atLoc)).toBe(true);
  });
  it("K2a: candidates are only own characters at a location", () => {
    const g = rayaGame();
    expect(g.asPlayerOne().playCard(rayaGuardianOfTheDragonGem)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(rayaGuardianOfTheDragonGem)).toBe("play");
    const bag = g.asPlayerOne().getBagEffects();
    expect(bag.length).toBe(1);
    const info: any = g.asPlayerOne().getEffectTargetInfo(bag[0]!.id);
    console.log("K2a target info", JSON.stringify(info).slice(0, 1200));
    console.log("K2a ids atLoc", idOf(g, atLoc), "off", idOf(g, offLoc), "opp", idOf(g, oppEx, "player_two"), "raya", idOf(g, rayaGuardianOfTheDragonGem));
    const cands: string[] = info?.cardCandidates ?? [];
    expect([...cands].map((c: any) => c.id ?? c).sort()).toEqual([idOf(g, atLoc)]);
  });
  it("K2b: off-location own char rejected", () => {
    const g = rayaGame();
    expect(g.asPlayerOne().playCard(rayaGuardianOfTheDragonGem)).toBeSuccessfulCommand();
    const r1 = g.asPlayerOne().resolveNextBag({ targets: [offLoc] });
    console.log("K2b result", JSON.stringify(r1), "offExerted", g.isExerted(offLoc));
    expect(g.isExerted(offLoc)).toBe(true);
  });
  it("K2c: opposing character is not readied", () => {
    const g = rayaGame();
    expect(g.asPlayerOne().playCard(rayaGuardianOfTheDragonGem)).toBeSuccessfulCommand();
    const r1 = g.asPlayerOne().resolveNextBag({ targets: [oppEx] });
    console.log("K2c result", JSON.stringify(r1), "oppExerted", g.isExerted(oppEx));
    expect(g.isExerted(oppEx)).toBe(true);
  });
  it("K2d: chosen at-location char readied + cant-quest, Raya not restricted", () => {
    const g = rayaGame();
    expect(g.asPlayerOne().playCard(rayaGuardianOfTheDragonGem)).toBeSuccessfulCommand();
    const r1 = g.asPlayerOne().resolveNextBag({ targets: [atLoc] });
    console.log("K2d result", JSON.stringify(r1), "atLocExerted", g.isExerted(atLoc));
    expect(g.isExerted(atLoc)).toBe(false); // control: ready worked
    console.log("K2d cant-quest raya", g.hasRestriction(rayaGuardianOfTheDragonGem, "cant-quest"), "atLoc", g.hasRestriction(atLoc, "cant-quest"));
    expect(g.hasRestriction(atLoc, "cant-quest")).toBe(true);
    expect(g.hasRestriction(rayaGuardianOfTheDragonGem, "cant-quest")).toBe(false);
  });
});

describe("K3b honey lemon with exactly card-cost ink", () => {
  it("cannot pay 2 ink: opponent must not be made to discard", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [honeyLemonChemicalGenius], inkwell: 2, deck: 3 },
      { hand: [filler, filler2], deck: 3 },
    );
    expect(g.asPlayerOne().playCard(honeyLemonChemicalGenius)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(honeyLemonChemicalGenius)).toBe("play");
    expect(g.asPlayerOne().getAvailableInk("player_one")).toBe(0);
    const r = g.asPlayerOne().resolvePendingByCard(honeyLemonChemicalGenius, { resolveOptional: true });
    console.log("K3b accept with 0 ink", JSON.stringify(r), "P2 pending", g.asPlayerTwo().getPendingEffects().length);
    expect(g.asPlayerTwo().getPendingEffects().length).toBe(0);
  });
});

describe("K4 activated ink costs", () => {
  it("Maui: costs 2 ink", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: mauiWhale, exerted: true }], inkwell: 2, deck: 2 });
    const r = g.asPlayerOne().activateAbility(mauiWhale, { ability: "I GOT YOUR BACK 2" });
    expect(r).toBeSuccessfulCommand();
    expect(g.isExerted(mauiWhale)).toBe(false); // control
    const after = g.asPlayerOne().getAvailableInk("player_one");
    console.log("K4 maui ink after", after);
    expect(after).toBe(0);
  });
  it("Maui: not activatable with only 1 ink", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: mauiWhale, exerted: true }], inkwell: 1, deck: 2 });
    const r = g.asPlayerOne().activateAbility(mauiWhale, { ability: "I GOT YOUR BACK 2" });
    console.log("K4 maui 1 ink", JSON.stringify(r));
    expect(r.success).toBe(false);
  });
  it("Obscurosphere: costs 2 ink and banishes itself", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [obscurosphere, ally], inkwell: 2, deck: 2 });
    const r = g.asPlayerOne().activateAbility(obscurosphere, { ability: "EXTRACT OF EMERALD 2" });
    console.log("K4 obscuro result", JSON.stringify(r));
    expect(r).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(obscurosphere)).toBe("discard"); // control: banish paid
    expect(g.hasKeyword(ally, "Ward")).toBe(true); // control: effect
    const after = g.asPlayerOne().getAvailableInk("player_one");
    console.log("K4 obscuro ink after", after);
    expect(after).toBe(0);
  });
  it("Obscurosphere: not activatable with only 1 ink", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [obscurosphere, ally], inkwell: 1, deck: 2 });
    const r = g.asPlayerOne().activateAbility(obscurosphere, { ability: "EXTRACT OF EMERALD 2" });
    console.log("K4 obscuro 1 ink", JSON.stringify(r));
    expect(r.success).toBe(false);
  });
  it("Cobra Bubbles: costs 2 ink, does not exert; fails with 0 ink", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [cobraBubblesFormerCia], inkwell: 0, deck: 3 });
    const r = g.asPlayerOne().activateAbility(cobraBubblesFormerCia, { ability: "THINK ABOUT WHAT'S BEST 2" });
    console.log("K4 cobra 0 ink", JSON.stringify(r), "exerted", g.isExerted(cobraBubblesFormerCia));
    expect(r.success).toBe(false);
  });
  it("Cobra Bubbles: with 2 ink, spends 2 ink and stays ready", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [cobraBubblesFormerCia], inkwell: 2, deck: 3 });
    const r = g.asPlayerOne().activateAbility(cobraBubblesFormerCia, { ability: "THINK ABOUT WHAT'S BEST 2" });
    console.log("K4 cobra 2 ink", JSON.stringify(r), "exerted", g.isExerted(cobraBubblesFormerCia), "ink", g.asPlayerOne().getAvailableInk("player_one"));
    expect(r).toBeSuccessfulCommand(); // control
    expect(g.asPlayerOne().getAvailableInk("player_one")).toBe(0);
    expect(g.isExerted(cobraBubblesFormerCia)).toBe(false);
  });
  it("Elsa: costs 1 ink + discard, does NOT exert Elsa", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [elsaFierceProtector], hand: [filler], inkwell: 1, deck: 3 },
      { play: [oppEx], deck: 3 },
    );
    const r = g.asPlayerOne().activateAbility(elsaFierceProtector, { ability: "ICE OVER", targets: [oppEx], costs: { discardCards: [filler] } });
    console.log("K4 elsa result", JSON.stringify(r), "pending", JSON.stringify(g.asPlayerOne().getPendingEffects().map((p:any)=>p.type)));
    const res = g.asPlayerOne().getPendingEffects().length ? g.asPlayerOne().respondWith(filler) : null;
    console.log("K4 elsa respond", JSON.stringify(res), "oppExerted", g.isExerted(oppEx), "elsaExerted", g.isExerted(elsaFierceProtector), "ink", g.asPlayerOne().getAvailableInk("player_one"), "filler zone", g.asPlayerOne().getCardZone(filler));
    expect(r).toBeSuccessfulCommand();
    expect(g.isExerted(oppEx)).toBe(true); // control
    expect(g.asPlayerOne().getAvailableInk("player_one")).toBe(0); // control: 1 ink paid
    expect(g.isExerted(elsaFierceProtector)).toBe(false);
  });
});
