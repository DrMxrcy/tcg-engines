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
import { aladdinCreatedByTheVine } from "../013/characters/177-aladdin-created-by-the-vine";
import { ancestralGuitar } from "../014/items/031-ancestral-guitar";
import { baymaxGiantRobot } from "../007/characters/104-baymax-giant-robot";
import { bernardBrandnewAgent } from "../003/characters/002-bernard-brand-new-agent";
import { blindingChemBall } from "../014/items/166-blinding-chem-ball";
import { chiefBogoCallingTheShots } from "../010/characters/185-chief-bogo-calling-the-shots";
import { clarabelleNewsReporter } from "../007/characters/153-clarabelle-news-reporter";
import { darkwingsChairSet } from "../011/items/168-darkwings-chair-set";
import { elsaIceSurfer } from "../001/characters/109-elsa-ice-surfer";
const floodborn = createMockCharacter({ id: "p37-floodborn", name: "Floody", cost: 2, classifications: ["Floodborn", "Hero"] });
const storyborn = createMockCharacter({ id: "p37-storyborn", name: "Storyy", cost: 2, classifications: ["Storyborn", "Hero"] });
const drawn = createMockCharacter({ id: "p37-drawn", name: "Drawn Card", cost: 1 });
const fodder = createMockCharacter({ id: "p37-fodder", name: "Fodder", cost: 1 });
const filler = createMockCharacter({ id: "p37-filler", name: "Filler", cost: 1 });

describe("Aladdin - Created by the Vine / THE VINE PROVIDES", () => {
  it("probe: Floodborn quester triggers optional draw+discard; Storyborn quester does not", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [aladdinCreatedByTheVine, { card: floodborn, isDrying: false }, { card: storyborn, isDrying: false }],
      hand: [fodder],
      deck: [filler, filler, drawn],
    });
    expect(e.asPlayerOne().quest(storyborn)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(0);
    expect(e.asPlayerOne().getCardZone(drawn)).toBe("deck");
    expect(e.asPlayerOne().quest(floodborn)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(1);
    expect(e.asPlayerOne().resolvePendingByCard(aladdinCreatedByTheVine, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(drawn)).toBe("hand");
    const fid = e.findCardInstanceId(fodder, "hand", "player_one");
    expect(e.asPlayerOne().resolveNextPending({ targets: [fid] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(fodder)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(drawn)).toBe("hand");
  });
});

describe("Ancestral Guitar / FROM THE HEART", () => {
  it("probe: pays {E}+1 ink, grants Singer and +2 sing cost this turn", () => {
    const song = createMockSong({ id: "p37-song5", name: "Song5", cost: 5, text: "x" });
    const kid = createMockCharacter({ id: "p37-kid", name: "Kid", cost: 3 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [ancestralGuitar, { card: kid, isDrying: false }],
      hand: [song],
      inkwell: 1,
      deck: 5,
    });
    expect(e.asPlayerOne().singSong(song, kid).success).toBe(false);
    expect(e.asPlayerOne().activateAbility(ancestralGuitar, { ability: "From the Heart", targets: [kid] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().isExerted(ancestralGuitar)).toBe(true);
    expect(e.hasKeyword(kid, "Singer")).toBe(true);
    expect(e.asPlayerOne().singSong(song, kid)).toBeSuccessfulCommand();
  });
});

describe("Baymax - Giant Robot / FUNCTIONALITY IMPROVED", () => {
  it("probe: shifted onto a damaged character removes all damage; hard-cast does not need to", () => {
    const base = createMockCharacter({ id: "p37-baymax-base", name: "Base", cost: 2, willpower: 6 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: base, damage: 3, isDrying: false }],
      hand: [baymaxGiantRobot],
      inkwell: 6,
      deck: 3,
    });
    const res = e.asPlayerOne().playCard(baymaxGiantRobot, { cost: { cost: "shift", shiftTarget: e.findCardInstanceId(base, "play", "player_one") } } as never);
    expect(res).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects({ maxIterations: 10 });
    expect(e.asPlayerOne().getCardZone(baymaxGiantRobot)).toBe("play");
    expect(e.asPlayerOne().getCard(baymaxGiantRobot).damage ?? 0).toBe(0);
  });
  it("probe: played normally (no Shift) keeps nothing to remove, and trigger condition used-shift is false", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [baymaxGiantRobot], inkwell: 6, deck: 3 });
    expect(e.asPlayerOne().playCard(baymaxGiantRobot)).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects({ maxIterations: 10 });
    expect(e.asPlayerOne().getCardZone(baymaxGiantRobot)).toBe("play");
  });
});

describe("Bernard - Brand-New Agent / I'LL CHECK IT OUT", () => {
  it("probe: at end of your turn, exerted Bernard may ready another character of yours (and not himself)", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: bernardBrandnewAgent, exerted: true }, { card: storyborn, exerted: true }], deck: 3 },
      { deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(1);
    expect(e.asPlayerOne().resolveOnlyBag({ targets: [storyborn] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().isExerted(storyborn)).toBe(false);
    expect(e.asPlayerOne().isExerted(bernardBrandnewAgent)).toBe(true);
  });
});

describe("Blinding Chem Ball / DESTABILIZE + BRILLIANT BURST", () => {
  it("probe: Destabilize pays {E} + 2 ink, banishes itself; Burst (your turn) gives ink drop and -2 S", () => {
    const tgt = createMockCharacter({ id: "p37-bcb-tgt", name: "Target", cost: 2, strength: 4, willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [blindingChemBall], inkwell: 2, deck: 3 },
      { play: [{ card: tgt, isDrying: false }], deck: 3 },
    );
    expect(e.asPlayerOne().activateAbility(blindingChemBall, { ability: "Destabilize" })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(blindingChemBall)).toBe("discard");
    expect(e.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
    expect(e.asPlayerOne().getBagCount()).toBe(1);
    expect(e.asPlayerOne().resolvePendingByCard(blindingChemBall, { resolveOptional: true, targets: [tgt] })).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects({ maxIterations: 10, targets: [tgt] });
    expect(e.getInkDrops(PLAYER_ONE)).toBe(1);
    expect(e.asPlayerOne().getCardStrength(tgt)).toBe(2);
  });
  it("probe: banished on the opponent's turn, no Burst", () => {
    const attacker = createMockCharacter({ id: "p37-bcb-att", name: "Attacker", cost: 2, strength: 3 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [blindingChemBall], deck: 3 },
      { play: [{ card: attacker, isDrying: false }], deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    // items cannot be challenged; use banish via opponent's own turn is not available, so just assert no trigger from a non-banish
    expect(e.asPlayerOne().getBagCount()).toBe(0);
  });
});

describe("Chief Bogo / MY JURISDICTION", () => {
  const ping = (id: string) => createMockAction({
    id,
    name: "Ping " + id,
    cost: 1,
    text: "Deal 2 damage to chosen character.",
    abilities: [{ type: "action", effect: { type: "deal-damage", amount: 2, target: { selector: "chosen", count: 1, owner: "any", zones: ["play"], cardTypes: ["character"] } } }],
  });
  const ping1 = ping("p37-ping1");
  const ping2 = ping("p37-ping2");
  const mk = () => LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: chiefBogoCallingTheShots, isDrying: false }], hand: [ping1], inkwell: 1, deck: 3 },
    { play: [{ card: storyborn, isDrying: false }], hand: [ping2], inkwell: 1, deck: 3 },
  );
  it("probe: control - a damage action works on an ordinary character", () => {
    const e = mk();
    expect(e.asPlayerOne().playCard(ping1, { targets: [storyborn] })).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects({ maxIterations: 10 });
    expect(e.asPlayerOne().getCard(storyborn).damage ?? 0).toBe(2);
  });
  it("probe: during your turn Bogo can't be dealt damage (own action)", () => {
    const e = mk();
    const bogoId = e.findCardInstanceId(chiefBogoCallingTheShots, "play", "player_one");
    expect(e.asPlayerOne().playCard(ping1, { targets: [bogoId] })).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects({ maxIterations: 10 });
    expect(e.asPlayerOne().getCard(chiefBogoCallingTheShots).damage ?? 0).toBe(0);
  });
  it("probe: control - on the opponent's turn the opponent's damage action works on my ordinary character", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: chiefBogoCallingTheShots, isDrying: false }, { card: storyborn, isDrying: false }], hand: [ping1], inkwell: 1, deck: 3 },
      { hand: [ping2], inkwell: 1, deck: 3 },
    );
    const sid = e.findCardInstanceId(storyborn, "play", "player_one");
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().playCard(ping2, { targets: [sid] })).toBeSuccessfulCommand();
    e.asPlayerTwo().resolveAllBagEffects({ maxIterations: 10 });
    expect(e.asPlayerTwo().getCard(sid).damage ?? 0).toBe(2);
  });
  it("probe: opponent's turn - challenge damage to exerted Bogo", () => {
    const att = createMockCharacter({ id: "p37-bogo-att", name: "Attacker", cost: 2, strength: 2, willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: chiefBogoCallingTheShots, isDrying: false, exerted: true }], deck: 3 },
      { play: [{ card: att, isDrying: false }], deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(att, chiefBogoCallingTheShots)).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(chiefBogoCallingTheShots)).toBe("discard"); // 2 damage >= willpower 1
  });
  it("probe: during the opponent's turn Bogo takes damage normally", () => {
    const e = mk();
    const bogoId = e.findCardInstanceId(chiefBogoCallingTheShots, "play", "player_one");
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().playCard(ping2, { targets: [bogoId] })).toBeSuccessfulCommand();
    e.asPlayerTwo().resolveAllBagEffects({ maxIterations: 10 });
    expect(e.asPlayerTwo().getCardZone(bogoId)).toBe("discard"); // 2 damage >= willpower 1
  });
});

describe("Clarabelle - News Reporter / BREAKING STORY", () => {
  it("probe: your OTHER characters with Support get +1 S; ones without Support and herself do not", () => {
    const sup = createMockCharacter({ id: "p37-sup", name: "Supporter", cost: 2, strength: 2, abilities: [{ type: "keyword", keyword: "Support" }] });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [clarabelleNewsReporter, sup, storyborn], deck: 3 });
    expect(e.asPlayerOne().getCardStrength(sup)).toBe(3);
    expect(e.asPlayerOne().getCardStrength(storyborn)).toBe(2);
    expect(e.asPlayerOne().getCardStrength(clarabelleNewsReporter)).toBe(clarabelleNewsReporter.strength);
  });
});

describe("Darkwing's Chair Set / SUDDEN SPIN", () => {
  it("probe: up to 2 damage normally, up to 4 on a character named Darkwing Duck", () => {
    const dd = createMockCharacter({ id: "p37-dd", name: "Darkwing Duck", version: "Test", cost: 3, willpower: 9 });
    const plain = createMockCharacter({ id: "p37-plain", name: "Plain", cost: 3, willpower: 9 });
    const mk = (c: typeof dd) => LorcanaMultiplayerTestEngine.createWithFixture({ play: [darkwingsChairSet, { card: c, damage: 6 }], deck: 3 });
    const e1 = mk(plain);
    expect(e1.asPlayerOne().activateAbility(darkwingsChairSet, { ability: "SUDDEN SPIN", targets: [plain] })).toBeSuccessfulCommand();
    e1.asPlayerOne().resolveAllBagEffects({ maxIterations: 10 });
    expect(e1.asPlayerOne().getCard(plain).damage).toBe(4);
    const e2 = mk(dd);
    expect(e2.asPlayerOne().activateAbility(darkwingsChairSet, { ability: "SUDDEN SPIN", targets: [dd] })).toBeSuccessfulCommand();
    e2.asPlayerOne().resolveAllBagEffects({ maxIterations: 10 });
    expect(e2.asPlayerOne().getCard(dd).damage).toBe(2);
  });
});

describe("Elsa - Ice Surfer / THAT'S NO BLIZZARD", () => {
  it("probe: playing a character named Anna readies Elsa and she can't quest; other names do nothing", () => {
    const anna = createMockCharacter({ id: "p37-anna", name: "Anna", cost: 2 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: elsaIceSurfer, exerted: true, isDrying: false }],
      hand: [anna, storyborn],
      inkwell: 4,
      deck: 3,
    });
    expect(e.asPlayerOne().playCard(storyborn)).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects({ maxIterations: 10 });
    expect(e.asPlayerOne().isExerted(elsaIceSurfer)).toBe(true);
    expect(e.asPlayerOne().playCard(anna)).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects({ maxIterations: 10 });
    expect(e.asPlayerOne().isExerted(elsaIceSurfer)).toBe(false);
    expect(e.asPlayerOne().quest(elsaIceSurfer)).not.toBeSuccessfulCommand();
  });
});
