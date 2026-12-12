import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
  createMockItem,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { billTheLizardChimneySweep } from "../008/characters/090-bill-the-lizard-chimney-sweep";
import { gopherHunnyCook } from "../013/characters/078-gopher-hunny-cook";
import { lumiereNimbleCandelabra } from "../008/characters/128-lumiere-nimble-candelabra";
import { miguelRiveraStreetMusician } from "../014/characters/021-miguel-rivera-street-musician";
import { sulleyProtectiveMonster } from "../013/characters/128-sulley-protective-monster";
import { flynnRiderHisOwnBiggestFan } from "../002/characters/082-flynn-rider-his-own-biggest-fan";
import { jafarKeeperOfSecrets } from "../009/characters/038-jafar-keeper-of-secrets";
import { marshmallowTerrifyingSnowman } from "../004/characters/051-marshmallow-terrifying-snowman";
import { sisuEmboldenedWarrior } from "../009/characters/118-sisu-emboldened-warrior";
import { marieCaughtInTheAct } from "../014/characters/187-marie-caught-in-the-act";
import { merlinInkDropTinkerer } from "../014/characters/052-merlin-ink-drop-tinkerer";
import { arielCollectorOfOddities } from "../014/characters/156-ariel-collector-of-oddities";
import { winnieThePoohPigletHunnyMages } from "../013/characters/062-winnie-the-pooh-piglet-hunny-mages";

const ch = (id: string, extra: Partial<Parameters<typeof createMockCharacter>[0]> = {}) =>
  createMockCharacter({ id, name: id, cost: 2, strength: 2, willpower: 3, lore: 1, ...extra });

describe("probe37 conditional keyword grants (condition met and not met)", () => {
  it("Bill the Lizard NOTHING TO IT: Evasive only while ANOTHER character in play has damage", () => {
    const other = ch("probe37f-bill-other");
    const no = LorcanaMultiplayerTestEngine.createWithFixture({ play: [billTheLizardChimneySweep, other] });
    expect(no.hasKeyword(billTheLizardChimneySweep, "Evasive")).toBe(false);
    const yes = LorcanaMultiplayerTestEngine.createWithFixture({ play: [billTheLizardChimneySweep, { card: other, damage: 1 }] });
    expect(yes.hasKeyword(billTheLizardChimneySweep, "Evasive")).toBe(true);
    // his own damage does not count ("another character")
    const self = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: billTheLizardChimneySweep, damage: 0 }] });
    expect(self.hasKeyword(billTheLizardChimneySweep, "Evasive")).toBe(false);
  });

  it("Gopher FORTIFYING MEAL: other Hunny characters get Resist +1 only during an opponent's turn while Gopher is exerted", () => {
    const hunny = ch("probe37f-hunny", { classifications: ["Storyborn", "Ally", "Hunny"] as never });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: gopherHunnyCook, exerted: true }, hunny] });
    expect(e.asPlayerOne().getKeywordValue(hunny, "Resist")).toBe(null); // my turn
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getKeywordValue(hunny, "Resist")).toBe(1); // opponent's turn, exerted
    const ready = LorcanaMultiplayerTestEngine.createWithFixture({ play: [gopherHunnyCook, hunny] });
    expect(ready.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(ready.asPlayerOne().getKeywordValue(hunny, "Resist")).toBe(null); // Gopher ready
  });

  it("Lumiere QUICK-STEP: Evasive only while you have an item card in your discard", () => {
    const item = createMockItem({ id: "probe37f-lum-item", name: "Item", cost: 1 });
    const none = LorcanaMultiplayerTestEngine.createWithFixture({ play: [lumiereNimbleCandelabra], deck: 1 });
    expect(none.hasKeyword(lumiereNimbleCandelabra, "Evasive")).toBe(false);
    const has = LorcanaMultiplayerTestEngine.createWithFixture({ play: [lumiereNimbleCandelabra], discard: [item], deck: 1 });
    expect(has.hasKeyword(lumiereNimbleCandelabra, "Evasive")).toBe(true);
  });

  it("Miguel Rivera SHARE THE MUSIC (#2): +1 L and Singer 3 only while you have a song card in your discard", () => {
    const song = createMockSong({ id: "probe37f-mig-song", name: "S", cost: 2, text: "x" });
    const act = createMockAction({ id: "probe37f-mig-act", name: "A", cost: 2 });
    const yes = LorcanaMultiplayerTestEngine.createWithFixture({ play: [miguelRiveraStreetMusician], discard: [song], deck: 3 });
    expect(yes.asPlayerOne().getCardLore(miguelRiveraStreetMusician)).toBe((miguelRiveraStreetMusician.lore ?? 0) + 1);
    expect(yes.hasKeyword(miguelRiveraStreetMusician, "Singer")).toBe(true);
    const no = LorcanaMultiplayerTestEngine.createWithFixture({ play: [miguelRiveraStreetMusician], discard: [act], deck: 3 });
    expect(no.asPlayerOne().getCardLore(miguelRiveraStreetMusician)).toBe(miguelRiveraStreetMusician.lore ?? 0);
    expect(no.hasKeyword(miguelRiveraStreetMusician, "Singer")).toBe(false);
  });

  it("Sulley RILED UP: Rush only while ALL cards in your inkwell are exerted", () => {
    const ink = ch("probe37f-sul-ink", { cost: 1 });
    const allExerted = LorcanaMultiplayerTestEngine.createWithFixture({ play: [sulleyProtectiveMonster], inkwell: [{ card: ink, exerted: true }, { card: ink, exerted: true }] });
    expect(allExerted.hasKeyword(sulleyProtectiveMonster, "Rush")).toBe(true);
    const mixed = LorcanaMultiplayerTestEngine.createWithFixture({ play: [sulleyProtectiveMonster], inkwell: [{ card: ink, exerted: true }, ink] });
    expect(mixed.hasKeyword(sulleyProtectiveMonster, "Rush")).toBe(false);
    const ready = LorcanaMultiplayerTestEngine.createWithFixture({ play: [sulleyProtectiveMonster], inkwell: 2 });
    expect(ready.hasKeyword(sulleyProtectiveMonster, "Rush")).toBe(false);
  });
});

describe("probe37 cards-in-hand modifiers", () => {
  const handCards = (n: number, tag: string) => Array.from({ length: n }, (_, i) => ch("probe37f-" + tag + "-" + i, { cost: 1 }));

  it("Flynn Rider ONE LAST, BIG SCORE: -1 L per card in opponents' hands", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [flynnRiderHisOwnBiggestFan] }, { hand: handCards(2, "fl"), deck: 1 });
    expect(e.asPlayerOne().getCardLore(flynnRiderHisOwnBiggestFan)).toBe((flynnRiderHisOwnBiggestFan.lore ?? 0) - 2);
    const e0 = LorcanaMultiplayerTestEngine.createWithFixture({ play: [flynnRiderHisOwnBiggestFan] }, { hand: [], deck: 1 });
    expect(e0.asPlayerOne().getCardLore(flynnRiderHisOwnBiggestFan)).toBe(flynnRiderHisOwnBiggestFan.lore ?? 0);
  });

  it("Jafar HIDDEN WONDERS: +1 S per card in YOUR hand", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [jafarKeeperOfSecrets], hand: handCards(3, "jf") }, { hand: handCards(5, "jfo"), deck: 1 });
    expect(e.asPlayerOne().getCard(jafarKeeperOfSecrets).strength).toBe((jafarKeeperOfSecrets.strength ?? 0) + 3);
  });

  it("Marshmallow BEHEMOTH: +1 S per card in YOUR hand", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [marshmallowTerrifyingSnowman], hand: handCards(2, "mm") }, { hand: handCards(4, "mmo"), deck: 1 });
    expect(e.asPlayerOne().getCard(marshmallowTerrifyingSnowman).strength).toBe((marshmallowTerrifyingSnowman.strength ?? 0) + 2);
  });

  it("Sisu SURGE OF POWER: +1 S per card in OPPONENTS' hands", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [sisuEmboldenedWarrior], hand: handCards(4, "ss") }, { hand: handCards(3, "sso"), deck: 1 });
    expect(e.asPlayerOne().getCard(sisuEmboldenedWarrior).strength).toBe((sisuEmboldenedWarrior.strength ?? 0) + 3);
  });
});

describe("probe37 ink drops", () => {
  it("Marie A LITTLE TREAT: quest + opposing character damaged this turn -> 1 ink drop; no damage -> none", () => {
    const victim = ch("probe37f-marie-victim", { strength: 1, willpower: 9 });
    const att = ch("probe37f-marie-att", { strength: 2, willpower: 3 });
    const yes = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: marieCaughtInTheAct, isDrying: false }, { card: att, isDrying: false }], deck: 3 },
      { play: [{ card: victim, exerted: true }], deck: 3 },
    );
    expect(yes.asPlayerOne().challenge(att, victim)).toBeSuccessfulCommand();
    expect(yes.asPlayerOne().quest(marieCaughtInTheAct)).toBeSuccessfulCommand();
    if (yes.asPlayerOne().getBagCount() > 0) expect(yes.asPlayerOne().resolvePendingByCard(marieCaughtInTheAct)).toBeSuccessfulCommand();
    expect(yes.getInkDrops(PLAYER_ONE)).toBe(1);

    const no = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: marieCaughtInTheAct, isDrying: false }], deck: 3 },
      { play: [{ card: victim, exerted: true }], deck: 3 },
    );
    expect(no.asPlayerOne().quest(marieCaughtInTheAct)).toBeSuccessfulCommand();
    expect(no.getInkDrops(PLAYER_ONE)).toBe(0);
  });

  it("Merlin WHAT A DISCOVERY! (#2): plain play -> 1 ink drop; Shift -> 2 ink drops", () => {
    const older = ch("probe37f-merlin-older", { name: "Merlin", cost: 3 });
    const plain = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [merlinInkDropTinkerer], inkwell: merlinInkDropTinkerer.cost, deck: 2 });
    expect(plain.asPlayerOne().playCard(merlinInkDropTinkerer)).toBeSuccessfulCommand();
    expect(plain.getInkDrops(PLAYER_ONE)).toBe(1);
    const shifted = LorcanaMultiplayerTestEngine.createWithFixture({ play: [older], hand: [merlinInkDropTinkerer], inkwell: 5, deck: 2 });
    const shiftTarget = shifted.findCardInstanceId(older, "play", PLAYER_ONE);
    expect(shifted.asPlayerOne().playCard(merlinInkDropTinkerer, { cost: { cost: "shift", shiftTarget } })).toBeSuccessfulCommand();
    expect(shifted.getInkDrops(PLAYER_ONE)).toBe(2);
  });
});

describe("probe37 count-based lore", () => {
  it("Ariel PERSONAL COLLECTION: +1 L per item with a different name you have in play (same-name copies count once)", () => {
    const a1 = createMockItem({ id: "probe37f-ar-a1", name: "Gadget A", cost: 1 });
    const a2 = createMockItem({ id: "probe37f-ar-a2", name: "Gadget A", cost: 1 });
    const b = createMockItem({ id: "probe37f-ar-b", name: "Gadget B", cost: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [arielCollectorOfOddities, a1, a2, b] });
    expect(e.asPlayerOne().getCardLore(arielCollectorOfOddities)).toBe((arielCollectorOfOddities.lore ?? 0) + 2);
    const e0 = LorcanaMultiplayerTestEngine.createWithFixture({ play: [arielCollectorOfOddities] });
    expect(e0.asPlayerOne().getCardLore(arielCollectorOfOddities)).toBe(arielCollectorOfOddities.lore ?? 0);
  });

  it("Winnie & Piglet MAGICAL MIX: +1 L per different ink type among characters you have in play", () => {
    const ruby = ch("probe37f-wp-ruby", { inkType: ["ruby"] });
    const steel = ch("probe37f-wp-steel", { inkType: ["steel"] });
    const amethyst = ch("probe37f-wp-amethyst", { inkType: ["amethyst"] });
    const base = LorcanaMultiplayerTestEngine.createWithFixture({ play: [winnieThePoohPigletHunnyMages] });
    const own = winnieThePoohPigletHunnyMages.inkType.length; // amethyst + sapphire
    expect(base.asPlayerOne().getCardLore(winnieThePoohPigletHunnyMages)).toBe((winnieThePoohPigletHunnyMages.lore ?? 0) + own);
    const more = LorcanaMultiplayerTestEngine.createWithFixture({ play: [winnieThePoohPigletHunnyMages, ruby, steel, amethyst] });
    expect(more.asPlayerOne().getCardLore(winnieThePoohPigletHunnyMages)).toBe((winnieThePoohPigletHunnyMages.lore ?? 0) + own + 2);
  });
});
