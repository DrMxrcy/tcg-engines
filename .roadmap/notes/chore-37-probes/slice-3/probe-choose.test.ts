import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
  createMockItem,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { calhounBattletested } from "../007/characters/036-calhoun-battle-tested";
import { davidXanatosSteelClanLeader } from "../010/characters/184-david-xanatos-steel-clan-leader";
import { miloThatchGettingHisHandsDirty } from "../012/characters/082-milo-thatch-getting-his-hands-dirty";
import { rapunzelTowerDefender } from "../013/characters/080-rapunzel-tower-defender";
import { scroogeMcduckShushAgent } from "../010/characters/089-scrooge-mcduck-shush-agent";
import { todCleverFox } from "../013/characters/081-tod-clever-fox";
import { infrapinkUltraScanSpecs } from "../011/items/201-infra-pink-ultra-scan-specs";
import { lyleTiberiusRourkeCrystallizedCommander } from "../012/characters/103-lyle-tiberius-rourke-crystallized-commander";
import { woodyHelpingAFriend } from "../013/characters/001-woody-helping-a-friend";
import { woodyJungleGuide } from "../012/characters/015-woody-jungle-guide";
import { hiddenTrap } from "../011/items/170-hidden-trap";
import { megabot } from "../006/items/098-megabot";
import { hctorRiveraWorldwideSensation } from "../014/characters/106-hector-rivera-worldwide-sensation";

const ch = (id: string, extra: Partial<Parameters<typeof createMockCharacter>[0]> = {}) =>
  createMockCharacter({ id, name: id, cost: 2, strength: 2, willpower: 3, lore: 1, ...extra });

const fodder = ch("probe37c-fodder", { cost: 1 });
const target = ch("probe37c-target", { cost: 3, willpower: 4 });

describe("probe37 'may choose and discard a card to X' (optional discard sequence)", () => {
  it("Calhoun TACTICAL ADVANTAGE: discard + opposing character -3 S", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [calhounBattletested, fodder], inkwell: calhounBattletested.cost, deck: 2 },
      { play: [target], deck: 2 },
    );
    expect(e.asPlayerOne().playCard(calhounBattletested)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(calhounBattletested, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolveNextPending({ targets: [fodder] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolveNextPending({ targets: [target] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(fodder)).toBe("discard");
    expect(e.asPlayerTwo().getCardStrength(target)).toBe((target.strength ?? 0) - 3);
  });

  it("David Xanatos MINOR INCONVENIENCE: discard + 2 damage to chosen character", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [davidXanatosSteelClanLeader, fodder], inkwell: davidXanatosSteelClanLeader.cost, deck: 2 },
      { play: [target], deck: 2 },
    );
    expect(e.asPlayerOne().playCard(davidXanatosSteelClanLeader)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(davidXanatosSteelClanLeader, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolveNextPending({ targets: [fodder] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolveNextPending({ targets: [target] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(fodder)).toBe("discard");
    expect(e.asPlayerTwo().getDamage(target)).toBe(2);
  });

  it("Milo SCHOLAR'S GAMBIT: discard + return chosen character to hand", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [miloThatchGettingHisHandsDirty, fodder], inkwell: miloThatchGettingHisHandsDirty.cost, deck: 5 },
      { play: [target], deck: 5 },
    );
    expect(e.asPlayerOne().playCard(miloThatchGettingHisHandsDirty)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolvePendingByCard(miloThatchGettingHisHandsDirty, {
        resolveOptional: true,
        targets: [fodder, target],
      }),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(fodder)).toBe("discard");
    expect(e.asPlayerTwo().getCardZone(target)).toBe("hand");
  });

  it("Rapunzel THE FATES' DESIGN: discard, then return chosen character", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [rapunzelTowerDefender, fodder], inkwell: rapunzelTowerDefender.cost },
      { play: [target] },
    );
    expect(e.asPlayerOne().playCard(rapunzelTowerDefender)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolvePendingByCard(rapunzelTowerDefender, {
        resolveOptional: true,
        targets: [fodder, target],
      }),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(fodder)).toBe("discard");
    expect(e.asPlayerTwo().getCardZone(target)).toBe("hand");
  });

  it("Rapunzel THE FATES' DESIGN: no discard (decline) -> nothing returned (\"If you do\")", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [rapunzelTowerDefender, fodder], inkwell: rapunzelTowerDefender.cost },
      { play: [target] },
    );
    expect(e.asPlayerOne().playCard(rapunzelTowerDefender)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(rapunzelTowerDefender, { resolveOptional: false })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(fodder)).toBe("hand");
    expect(e.asPlayerTwo().getCardZone(target)).toBe("play");
  });

  it("Scrooge McDuck S.H.U.S.H. Agent BACKUP PLAN: draw a card, then choose and discard a card", () => {
    const drawn = ch("probe37c-drawn", { cost: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: scroogeMcduckShushAgent.cost,
      deck: [drawn],
      hand: [scroogeMcduckShushAgent, fodder],
    });
    expect(e.asPlayerOne().playCard(scroogeMcduckShushAgent)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(scroogeMcduckShushAgent, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolveNextPending({ targets: [fodder] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(drawn)).toBe("hand");
    expect(e.asPlayerOne().getCardZone(fodder)).toBe("discard");
  });

  it("Tod Clever Fox PROBLEM SOLVING: draw 2 cards, then choose and discard a card", () => {
    const d1 = ch("probe37c-tod-d1", { cost: 1 });
    const d2 = ch("probe37c-tod-d2", { cost: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: todCleverFox.cost,
      deck: [d1, d2],
      hand: [todCleverFox, fodder],
    });
    expect(e.asPlayerOne().playCard(todCleverFox)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(todCleverFox, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(d1)).toBe("hand");
    expect(e.asPlayerOne().getCardZone(d2)).toBe("hand");
    expect(e.asPlayerOne().resolveNextPending({ targets: [d1] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(d1)).toBe("discard");
    expect(e.asPlayerOne().getZonesCardCount(PLAYER_ONE).hand).toBe(2);
  });

  it("Infra-Pink Ultra Scan Specs DETECTING EVIDENCE: draw a card, then choose and discard a card", () => {
    const drawn = ch("probe37c-ip-draw", { cost: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [infrapinkUltraScanSpecs, fodder],
      deck: [drawn],
      inkwell: infrapinkUltraScanSpecs.cost,
    });
    expect(e.asPlayerOne().playCard(infrapinkUltraScanSpecs)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(infrapinkUltraScanSpecs)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(drawn)).toBe("hand");
    expect(e.asPlayerOne().resolveNextPending({ targets: [fodder] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(fodder)).toBe("discard");
  });

  it("Lyle PLAN'S CHANGED: mill 2, may return an action card cost <= 4 from discard", () => {
    const a4 = createMockAction({ id: "probe37c-lyle-a4", name: "A4", cost: 4 });
    const a5 = createMockAction({ id: "probe37c-lyle-a5", name: "A5", cost: 5 });
    const k1 = ch("probe37c-lyle-k1", { cost: 1 });
    const k2 = ch("probe37c-lyle-k2", { cost: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: lyleTiberiusRourkeCrystallizedCommander.cost,
      hand: [lyleTiberiusRourkeCrystallizedCommander],
      deck: [k1, k2],
      discard: [a4, a5],
    });
    expect(e.asPlayerOne().playCard(lyleTiberiusRourkeCrystallizedCommander)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolvePendingByCard(lyleTiberiusRourkeCrystallizedCommander, {
        resolveOptional: true,
        targets: [a4],
      }),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(k1)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(k2)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(a4)).toBe("hand");
    expect(e.asPlayerOne().getCardZone(a5)).toBe("discard");
  });

  it("Woody Helping a Friend HANG ON!: with another Toy in play, both modes (return from discard AND play for free)", () => {
    const toy = ch("probe37c-toy", { cost: 1, classifications: ["Storyborn", "Toy"] as never });
    const inDiscard = ch("probe37c-woody-discard", { cost: 2 });
    const inHand = ch("probe37c-woody-hand", { cost: 2 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [woodyHelpingAFriend, inHand],
      inkwell: woodyHelpingAFriend.cost,
      play: [toy],
      discard: [inDiscard],
    });
    expect(e.asPlayerOne().playCard(woodyHelpingAFriend)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolvePendingByCard(woodyHelpingAFriend, { resolveOptional: true, targets: [inDiscard] }),
    ).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolvePendingByCard(woodyHelpingAFriend, { resolveOptional: true, targets: [inHand] }),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(inDiscard)).toBe("hand");
    expect(e.asPlayerOne().getCardZone(inHand)).toBe("play");
  });

  it("Woody Helping a Friend HANG ON!: with no other Toy in play, only ONE mode (choose one)", () => {
    const inDiscard = ch("probe37c-woody-discard2", { cost: 2 });
    const inHand = ch("probe37c-woody-hand2", { cost: 2 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [woodyHelpingAFriend, inHand],
      inkwell: woodyHelpingAFriend.cost,
      discard: [inDiscard],
    });
    expect(e.asPlayerOne().playCard(woodyHelpingAFriend)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolvePendingByCard(woodyHelpingAFriend, {
        choiceIndex: 0,
        resolveOptional: true,
        targets: [inDiscard],
      }),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(inDiscard)).toBe("hand");
    expect(e.asPlayerOne().getCardZone(inHand)).toBe("hand");
    expect(e.asPlayerOne().getPendingEffects().length).toBe(0);
  });

  it("Woody Jungle Guide LET'S GET MOVIN': quest -> draw, then may play a cost<=2 character for free", () => {
    const cheap = ch("probe37c-jg-cheap", { cost: 2 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: woodyJungleGuide, isDrying: false }], hand: [cheap], inkwell: 0, deck: 10 },
      { deck: 5 },
    );
    expect(e.asPlayerOne().quest(woodyJungleGuide)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolvePendingByCard(woodyJungleGuide, { resolveOptional: true, targets: [cheap] }),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(cheap)).toBe("play");
  });
});

describe("probe37 SNAP! / DESTROY! mode choice", () => {
  const pawn = createMockItem({ id: "probe37c-item", name: "Opp Item", cost: 1 });
  const damaged = ch("probe37c-damaged", { strength: 3, willpower: 3 });

  it("Hidden Trap SNAP! mode 0: with an opposing item in play, 'Banish chosen item' can be chosen and banishes it", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hiddenTrap], deck: 2 }, { play: [pawn, target], deck: 2 });
    expect(e.asPlayerOne().activateAbility(hiddenTrap)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().respondWithChoice(0)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolveNextPending({ targets: [pawn] })).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(pawn)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(hiddenTrap)).toBe("discard");
  });

  it("MegaBot DESTROY! mode 0: with an opposing item AND a damaged character in play, 'Banish chosen item' can be chosen and banishes it", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [megabot], deck: 2 }, { play: [pawn, { card: damaged, damage: 1 }, target], deck: 2 });
    expect(e.asPlayerOne().activateAbility(megabot)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().respondWithChoice(0)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolveNextPending({ targets: [pawn] })).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(pawn)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(megabot)).toBe("discard");
  });

  it("Hidden Trap SNAP!: mode 0 is not offered when no item is in play (only the character mode is legal and is forced)", () => {
    const e2 = LorcanaMultiplayerTestEngine.createWithFixture({ play: [hiddenTrap], deck: 2 }, { play: [target], deck: 2 });
    expect(e2.asPlayerOne().activateAbility(hiddenTrap)).toBeSuccessfulCommand();
    // only the character branch is legal: the engine forces it (no mode prompt), target prompt is for opposing characters
    const ctx = e2.asPlayerOne().getPendingEffects()[0]?.selectionContext as { kind?: string; targetDsl?: { cardTypes?: string[] }[] };
    expect(ctx?.kind).toBe("target-selection");
    expect(ctx?.targetDsl?.[0]?.cardTypes).toEqual(["character"]);
    expect(e2.asPlayerOne().respondWithChoice(0).success).toBe(false);
  });

  it("MegaBot DESTROY!: mode 0 banishes chosen item; mode 1 banishes chosen DAMAGED character only", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [megabot], deck: 2 },
      { play: [pawn, { card: damaged, damage: 1 }, target], deck: 2 },
    );
    expect(e.asPlayerOne().activateAbility(megabot)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().respondWithChoice(1)).toBeSuccessfulCommand();
    const damagedId = e.findCardInstanceId(damaged, "play", "player_two");
    const tp = e.asPlayerOne().getPendingEffects()[0]?.selectionContext as { cardCandidateIds?: string[] };
    expect(tp?.cardCandidateIds).toEqual([damagedId]);
    expect(e.asPlayerOne().resolveNextPending({ targets: [damagedId] })).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(damaged)).toBe("discard");
    expect(e.asPlayerTwo().getCardZone(target)).toBe("play");
    expect(e.asPlayerOne().getCardZone(megabot)).toBe("discard");

    const e2 = LorcanaMultiplayerTestEngine.createWithFixture({ play: [megabot], deck: 2 }, { play: [target], deck: 2 });
    expect(e2.asPlayerOne().activateAbility(megabot)).toBeSuccessfulCommand();
    // no item and no damaged character anywhere: no mode can be chosen, nothing is offered, cost (banish self) is still paid
    expect(e2.asPlayerOne().getPendingEffects().length).toBe(0);
    expect(e2.asPlayerOne().getCardZone(megabot)).toBe("discard");
    expect(e2.asPlayerTwo().getCardZone(target)).toBe("play");
  });
});

describe("probe37 Hector Rivera Worldwide Sensation BIG HIT", () => {
  const song = createMockSong({ id: "probe37c-h-song", name: "Cheap Song", cost: 2, text: "x" });
  const topSong = createMockSong({ id: "probe37c-h-topsong", name: "Top Song", cost: 2, text: "y" });
  const junk1 = ch("probe37c-h-j1", { cost: 1 });
  const junk2 = ch("probe37c-h-j2", { cost: 1 });

  it("first sing each turn: look at top 3, may reveal a song to hand, rest to discard", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: hctorRiveraWorldwideSensation, isDrying: false }],
      hand: [song],
      inkwell: 2,
      deck: [junk1, topSong, junk2],
    });
    expect(e.asPlayerOne().singSong(song, hctorRiveraWorldwideSensation)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolvePendingByCard(hctorRiveraWorldwideSensation, {
        destinations: [
          { zone: "hand", cards: [topSong] },
          { zone: "discard", cards: [junk2, junk1] },
        ],
      }),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(topSong)).toBe("hand");
    expect(e.asPlayerOne().getCardZone(junk1)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(junk2)).toBe("discard");
  });

  it("quest: look at top 3, may reveal a song to hand", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: hctorRiveraWorldwideSensation, isDrying: false }],
      deck: [junk1, topSong, junk2],
    });
    expect(e.asPlayerOne().quest(hctorRiveraWorldwideSensation)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolvePendingByCard(hctorRiveraWorldwideSensation, {
        destinations: [
          { zone: "hand", cards: [topSong] },
          { zone: "discard", cards: [junk2, junk1] },
        ],
      }),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(topSong)).toBe("hand");
  });
});
