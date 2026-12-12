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
import { fireflySwarm } from "../012/actions/130-firefly-swarm";
import { gantuExperiencedEnforcer } from "../007/characters/199-gantu-experienced-enforcer";
import { glean } from "../004/actions/163-glean";
import { hamishHubertHarrisMakingMischief } from "../012/characters/050-hamish-hubert-harris-making-mischief";
import { heiheiNotsotrickyChicken } from "../006/characters/146-heihei-not-so-tricky-chicken";
import { judyHoppsResourcefulRabbit } from "../006/characters/015-judy-hopps-resourceful-rabbit";
import { ladyTremaineScornfulSnob } from "../014/characters/126-lady-tremaine-scornful-snob";
import { luciferCunningCat } from "../002/characters/085-lucifer-cunning-cat";
import { madamMimPurpleDragon } from "../002/characters/047-madam-mim-purple-dragon";
import { maximusTeamChampion } from "../005/characters/105-maximus-team-champion";
import { meekoSkittishScrounger } from "../011/characters/046-meeko-skittish-scrounger";
import { megaraCaptivatingCynic } from "../004/characters/079-megara-captivating-cynic";
import { meilinLeeLeadVocalist } from "../013/characters/007-meilin-lee-lead-vocalist";
import { mickeyMouseMinnieMouseAdventuringDuo } from "../013/characters/099-mickey-mouse-minnie-mouse-adventuring-duo";
import { mrLitwakArcadeOwner } from "../006/characters/024-mr-litwak-arcade-owner";
import { imNeverNotByYourSide } from "../013/actions/033-im-never-not-by-your-side";
const mc = (id: string, name: string, cost = 2, extra: Record<string, unknown> = {}) => createMockCharacter({ id, name, cost, ...extra } as never);
const fill = mc("p37b-fill", "Filler", 1);
const drain = (e: LorcanaMultiplayerTestEngine, p: "asPlayerOne" | "asPlayerTwo" = "asPlayerOne") => e[p]().resolveAllBagEffects({ maxIterations: 15 });

describe("Firefly Swarm (choose one)", () => {
  const weak = mc("p37b-weak", "Weak", 2, { strength: 2 });
  const strong = mc("p37b-strong", "Strong", 2, { strength: 4 });
  const filler1 = createMockAction({ id: "p37b-act1", name: "Act1", cost: 0, text: "", abilities: [] });
  const filler2 = createMockAction({ id: "p37b-act2", name: "Act2", cost: 0, text: "", abilities: [] });
  it("probe: option 1 banishes chosen character with 2 S or less; a 4-S character is not a legal choice", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [fireflySwarm], inkwell: 3, deck: 3 },
      { play: [weak, strong], deck: 3 },
    );
    expect(e.asPlayerOne().playCard(fireflySwarm, { choiceIndex: 0, targets: [strong] })).not.toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(strong)).toBe("play");
    expect(e.asPlayerOne().playCard(fireflySwarm, { choiceIndex: 0, targets: [weak] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getCardZone(weak)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(strong)).toBe("play");
  });
  it("probe: option 2 banishes ANY chosen character only when 2+ OTHER cards entered my discard this turn", () => {
    const mk = (extra: boolean) => LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: extra ? [fireflySwarm, filler1, filler2] : [fireflySwarm, filler1], inkwell: 3, deck: 3 },
      { play: [strong], deck: 3 },
    );
    const few = mk(false);
    expect(few.asPlayerOne().playCard(filler1)).toBeSuccessfulCommand();
    drain(few);
    // only 1 other card in discard: option 2 is not a legal choice (engine refuses it)
    const refused = few.asPlayerOne().playCard(fireflySwarm, { choiceIndex: 1, targets: [strong] });
    expect(refused).not.toBeSuccessfulCommand();
    expect(few.asPlayerOne().getCardZone(strong)).toBe("play");
    expect(few.asPlayerOne().getCardZone(fireflySwarm)).toBe("hand");
    const many = mk(true);
    expect(many.asPlayerOne().playCard(filler1)).toBeSuccessfulCommand();
    expect(many.asPlayerOne().playCard(filler2)).toBeSuccessfulCommand();
    drain(many);
    expect(many.asPlayerOne().playCard(fireflySwarm, { choiceIndex: 1, targets: [strong] })).toBeSuccessfulCommand();
    drain(many);
    expect(many.asPlayerOne().getCardZone(strong)).toBe("discard");
  });
});

describe("Gantu - Experienced Enforcer", () => {
  const cheapAction = createMockAction({ id: "p37b-cheap", name: "Cheap", cost: 1, text: "", abilities: [] });
  const cheapSong = createMockSong({ id: "p37b-song1", name: "Cheap Song", cost: 1, text: "x" });
  const singerC = mc("p37b-singer", "Singer C", 2);
  it("probe: DON'T GET ANY IDEAS - each player pays 2 more for actions/items", () => {
    const cheapItem = createMockItem({ id: "p37b-item", name: "Cheap Item", cost: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [gantuExperiencedEnforcer], hand: [cheapAction, cheapItem], inkwell: 2, deck: 3 },
      { hand: [cheapAction], inkwell: 2, deck: 3 },
    );
    expect(e.asPlayerOne().playCard(cheapAction)).not.toBeSuccessfulCommand();
    expect(e.asPlayerOne().playCard(cheapItem)).not.toBeSuccessfulCommand();
    const e2 = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [gantuExperiencedEnforcer], hand: [cheapAction], inkwell: 3, deck: 3 },
      { hand: [cheapAction], inkwell: 2, deck: 3 },
    );
    expect(e2.asPlayerOne().playCard(cheapAction)).toBeSuccessfulCommand();
    expect(e2.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
    expect(e2.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e2.asPlayerTwo().playCard(cheapAction)).not.toBeSuccessfulCommand();
  });
  it("probe: singing a song is exempt from the +2 (free song stays free)", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [gantuExperiencedEnforcer, { card: singerC, isDrying: false }], hand: [cheapSong], inkwell: 0, deck: 3,
    });
    expect(e.asPlayerOne().singSong(cheapSong, singerC)).toBeSuccessfulCommand();
  });
  it("probe: CLOSE ALL CHANNELS - after Gantu is played nobody can exert to sing until the start of my next turn", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [gantuExperiencedEnforcer, cheapSong], play: [{ card: singerC, isDrying: false }], inkwell: 4, deck: 4 },
      { deck: 4 },
    );
    expect(e.asPlayerOne().playCard(gantuExperiencedEnforcer)).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().singSong(cheapSong, singerC)).not.toBeSuccessfulCommand();
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerOne().singSong(cheapSong, singerC)).toBeSuccessfulCommand();
  });
});

describe("Glean (banish chosen item, its OWNER gains 2 lore)", () => {
  const oppItem = createMockItem({ id: "p37b-oppitem", name: "Opp Item", cost: 1 });
  const myItem = createMockItem({ id: "p37b-myitem", name: "My Item", cost: 1 });
  it("probe: opposing item - opponent gains 2 lore, I gain none", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [glean], inkwell: 1, deck: 3 }, { play: [oppItem], deck: 3 });
    expect(e.asPlayerOne().playCard(glean, { targets: [oppItem] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.getLore(PLAYER_ONE)).toBe(0);
    expect(e.getLore(PLAYER_TWO)).toBe(2);
    expect(e.asPlayerOne().getCardZone(oppItem)).toBe("discard");
  });
  it("probe: own item - I gain 2 lore", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [glean], play: [myItem], inkwell: 1, deck: 3 }, { deck: 3 });
    expect(e.asPlayerOne().playCard(glean, { targets: [myItem] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.getLore(PLAYER_ONE)).toBe(2);
    expect(e.getLore(PLAYER_TWO)).toBe(0);
  });
});

describe("Hamish, Hubert & Harris - CLEVER TRAP", () => {
  const victim = mc("p37b-victim", "Victim", 2);
  it("probe: at end of my turn, if exerted, chosen opposing character can't ready at the start of their next turn", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: hamishHubertHarrisMakingMischief, exerted: true, isDrying: false }], deck: 3 },
      { play: [{ card: victim, exerted: true, isDrying: false }], deck: 3 },
    );
    const vid = e.findCardInstanceId(victim, "play", "player_two");
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    if (e.asPlayerOne().getBagCount() > 0) expect(e.asPlayerOne().resolveOnlyBag({ targets: [vid] })).toBeSuccessfulCommand();
    expect(e.getActivePlayer()).toBe(PLAYER_TWO);
    expect(e.asPlayerTwo().isExerted(victim)).toBe(true);
    expect(e.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    // the turn after that the restriction is gone: ready again at the start of their turn
    expect(e.asPlayerTwo().isExerted(victim)).toBe(false);
  });
  it("probe: not exerted at end of turn - no effect", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: hamishHubertHarrisMakingMischief, isDrying: false }], deck: 3 },
      { play: [{ card: victim, exerted: true, isDrying: false }], deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(0);
    expect(e.asPlayerTwo().isExerted(victim)).toBe(false);
  });
});

describe("HeiHei - Not-So-Tricky Chicken / EAT ANYTHING", () => {
  const oppItem = createMockItem({ id: "p37b-hh-item", name: "Opp Item", cost: 1 });
  it("probe: exerts chosen opposing item and it can't ready at the start of its next turn", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [heiheiNotsotrickyChicken], inkwell: 2, deck: 3 },
      { play: [oppItem], deck: 3 },
    );
    expect(e.asPlayerOne().playCard(heiheiNotsotrickyChicken)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(heiheiNotsotrickyChicken, { targets: [oppItem] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().isExerted(oppItem)).toBe(true);
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().isExerted(oppItem)).toBe(true);
  });
});

describe("Judy Hopps - NEED SOME HELP?", () => {
  const other = mc("p37b-judy-other", "Other", 2);
  it("probe: at end of my turn I may ready another chosen character of mine (not Judy)", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: judyHoppsResourcefulRabbit, exerted: true }, { card: other, exerted: true }], deck: 3 },
      { deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(1);
    expect(e.asPlayerOne().resolveOnlyBag({ targets: [other] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().isExerted(other)).toBe(false);
    expect(e.asPlayerOne().isExerted(judyHoppsResourcefulRabbit)).toBe(true);
  });
});

describe("Lady Tremaine - Scornful Snob", () => {
  const singerOpp = mc("p37b-lt-singer", "Opp Singer", 1, { abilities: [{ type: "keyword", keyword: "Singer", value: 3 }] });
  const plainOpp = mc("p37b-lt-plain", "Opp Plain", 1);
  const songA = createMockSong({ id: "p37b-lt-songA", name: "Song A", cost: 0, text: "x" });
  const songB = createMockSong({ id: "p37b-lt-songB", name: "Song B", cost: 0, text: "x" });
  it("probe: HARSH CRITIQUE - opposing characters with Singer enter play with 1 damage, others do not", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [ladyTremaineScornfulSnob], deck: 3 },
      { hand: [singerOpp, plainOpp], inkwell: 2, deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().playCard(singerOpp)).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().playCard(plainOpp)).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCard(singerOpp).damage ?? 0).toBe(1);
    expect(e.asPlayerTwo().getCard(plainOpp).damage ?? 0).toBe(0);
  });
  it("probe: DELICATE SENSIBILITIES - once per turn, on playing a song, may deal 1 damage to herself; if so draw a card", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [ladyTremaineScornfulSnob], hand: [songA, songB], deck: [fill, fill, fill], inkwell: 0,
    });
    const handBefore = e.asPlayerOne().getZonesCardCount().hand;
    expect(e.asPlayerOne().playCard(songA)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(1);
    expect(e.asPlayerOne().resolvePendingByCard(ladyTremaineScornfulSnob, { resolveOptional: true })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getCard(ladyTremaineScornfulSnob).damage ?? 0).toBe(1);
    expect(e.asPlayerOne().getZonesCardCount().hand).toBe(handBefore - 1 + 1);
    expect(e.asPlayerOne().playCard(songB)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(0);
    expect(e.asPlayerOne().getCard(ladyTremaineScornfulSnob).damage ?? 0).toBe(1);
  });
});

describe("Lucifer - Cunning Cat / MOUSE CATCHER", () => {
  const act = createMockAction({ id: "p37b-luc-act", name: "Act", cost: 1, text: "", abilities: [] });
  const c1 = mc("p37b-luc-c1", "C1", 1);
  const c2 = mc("p37b-luc-c2", "C2", 1);
  it("probe: opponent chooses 2 cards", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [luciferCunningCat], inkwell: 5, deck: 3 },
      { hand: [act, c1, c2], deck: 3 },
    );
    expect(e.asPlayerOne().playCard(luciferCunningCat)).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().resolveNextPending({ targets: [c1, c2] })).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(c1)).toBe("discard");
    expect(e.asPlayerTwo().getCardZone(c2)).toBe("discard");
    expect(e.asPlayerTwo().getCardZone(act)).toBe("hand");
  });
  it("probe: opponent chooses 1 action card", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [luciferCunningCat], inkwell: 5, deck: 3 },
      { hand: [act, c1], deck: 3 },
    );
    expect(e.asPlayerOne().playCard(luciferCunningCat)).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().resolveNextPending({ choiceIndex: 1 })).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().resolveNextPending({ targets: [act] })).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(act)).toBe("discard");
    expect(e.asPlayerTwo().getCardZone(c1)).toBe("hand");
  });
});

describe("Madam Mim - Purple Dragon / I WIN, I WIN!", () => {
  const a = mc("p37b-mim-a", "A", 1);
  const b = mc("p37b-mim-b", "B", 1);
  const mk = () => LorcanaMultiplayerTestEngine.createWithFixture({ hand: [madamMimPurpleDragon], play: [a, b], inkwell: 7, deck: 3 });
  it("probe: choose banish her", () => {
    const e = mk();
    expect(e.asPlayerOne().playCard(madamMimPurpleDragon)).toBeSuccessfulCommand();
    e.asPlayerOne().resolvePendingByCard(madamMimPurpleDragon);
    expect(e.asPlayerOne().resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getCardZone(madamMimPurpleDragon)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(a)).toBe("play");
  });
  it("probe: choose return another 2 chosen characters of mine to hand", () => {
    const e = mk();
    expect(e.asPlayerOne().playCard(madamMimPurpleDragon)).toBeSuccessfulCommand();
    e.asPlayerOne().resolvePendingByCard(madamMimPurpleDragon);
    expect(e.asPlayerOne().resolveNextPending({ choiceIndex: 1 })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolveNextPending({ targets: [a, b] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(madamMimPurpleDragon)).toBe("play");
    expect(e.asPlayerOne().getCardZone(a)).toBe("hand");
    expect(e.asPlayerOne().getCardZone(b)).toBe("hand");
  });
});

describe("Maximus - Team Champion / ROYALLY BIG REWARDS", () => {
  const five = mc("p37b-max-five", "Five", 2, { strength: 5 });
  const ten = mc("p37b-max-ten", "Ten", 2, { strength: 10 });
  const run = (extra: unknown[]) => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [maximusTeamChampion, ...(extra as never[])], deck: 3 }, { deck: 3 });
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    drain(e);
    return e.getLore(PLAYER_ONE);
  };
  it("probe: none with 5+ S -> 0 lore", () => expect(run([])).toBe(0));
  it("probe: a 5-S character -> 2 lore", () => expect(run([five])).toBe(2));
  it("probe: a 10-S character -> 5 lore instead", () => expect(run([five, ten])).toBe(5));
});

describe("Meeko - Skittish Scrounger / BOTTOMLESS PIT", () => {
  it("probe: exerted at end of turn -> choose and discard a card (Meeko stays)", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: meekoSkittishScrounger, exerted: true }], hand: [fill], deck: 3 }, { deck: 3 });
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(meekoSkittishScrounger, { choiceIndex: 0, targets: [fill] })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getCardZone(fill)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(meekoSkittishScrounger)).toBe("play");
  });
  it("probe: exerted at end of turn -> choose banish him", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: meekoSkittishScrounger, exerted: true }], hand: [fill], deck: 3 }, { deck: 3 });
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(meekoSkittishScrounger, { choiceIndex: 1 })).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getCardZone(meekoSkittishScrounger)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(fill)).toBe("hand");
  });
});

describe("Megara - Captivating Cynic / SHADY DEAL", () => {
  it("probe: discard a card, Megara stays", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [megaraCaptivatingCynic, fill], inkwell: 3, deck: 3 });
    expect(e.asPlayerOne().playCard(megaraCaptivatingCynic)).toBeSuccessfulCommand();
    e.asPlayerOne().resolvePendingByCard(megaraCaptivatingCynic);
    expect(e.asPlayerOne().resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolveNextPending({ targets: [fill] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(fill)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(megaraCaptivatingCynic)).toBe("play");
  });
  it("probe: banish this character", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [megaraCaptivatingCynic, fill], inkwell: 3, deck: 3 });
    expect(e.asPlayerOne().playCard(megaraCaptivatingCynic)).toBeSuccessfulCommand();
    e.asPlayerOne().resolvePendingByCard(megaraCaptivatingCynic);
    expect(e.asPlayerOne().resolveNextPending({ choiceIndex: 1 })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(megaraCaptivatingCynic)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(fill)).toBe("hand");
  });
});

describe("Meilin Lee - Lead Vocalist / can't sing without Sing Together", () => {
  const plainSong = createMockSong({ id: "p37b-ml-plain", name: "Plain Song", cost: 3, text: "x" });
  const stSong = createMockSong({ id: "p37b-ml-st", name: "ST Song", cost: 5, text: "x", abilities: [{ type: "keyword", keyword: "SingTogether", value: 5 }] });
  const helper = mc("p37b-ml-helper", "Helper", 2);
  it("probe: Singer 3 alone cannot sing a plain song (cost 3), though Singer 3 would otherwise suffice", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: meilinLeeLeadVocalist, isDrying: false }], hand: [plainSong], deck: 3 });
    expect(e.asPlayerOne().singSong(plainSong, meilinLeeLeadVocalist)).not.toBeSuccessfulCommand();
  });
  it("probe: she can contribute (as cost 3 from Singer) to a Sing Together song", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: meilinLeeLeadVocalist, isDrying: false }, { card: helper, isDrying: false }], hand: [stSong], deck: 3 });
    expect(e.asPlayerOne().playSongTogether(stSong, [meilinLeeLeadVocalist, helper])).toBeSuccessfulCommand();
  });
});

describe("Mickey Mouse & Minnie Mouse - Adventuring Duo / Duo Shift 0", () => {
  const mickey = mc("p37b-mickey", "Mickey Mouse", 2);
  const minnie = mc("p37b-minnie", "Minnie Mouse", 2);
  it("probe: shifts onto one Mickey Mouse AND one Minnie Mouse for 0 ink", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [mickeyMouseMinnieMouseAdventuringDuo], play: [mickey, minnie], inkwell: 0, deck: 3 });
    const m = e.findCardInstanceId(mickey, "play", "player_one");
    const n = e.findCardInstanceId(minnie, "play", "player_one");
    expect(e.asPlayerOne().playCard(mickeyMouseMinnieMouseAdventuringDuo, { cost: { cost: "shift", shiftTarget: m, additionalShiftTargets: [n] } } as never)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(mickeyMouseMinnieMouseAdventuringDuo)).toBe("play");
    expect(e.getCardsUnder(mickeyMouseMinnieMouseAdventuringDuo)).toHaveLength(2);
  });
  it("probe: refused with only a Mickey (no Minnie) in play", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [mickeyMouseMinnieMouseAdventuringDuo], play: [mickey], inkwell: 0, deck: 3 });
    const m = e.findCardInstanceId(mickey, "play", "player_one");
    expect(e.asPlayerOne().playCard(mickeyMouseMinnieMouseAdventuringDuo, { cost: { cost: "shift", shiftTarget: m } } as never)).not.toBeSuccessfulCommand();
  });
});

describe("Mr. Litwak - Arcade Owner / THE GANG'S ALL HERE", () => {
  const o1 = mc("p37b-lit-o1", "O1", 1);
  const o2 = mc("p37b-lit-o2", "O2", 1);
  it("probe: another character played -> may ready him; he then can't quest or challenge; only once per turn", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: mrLitwakArcadeOwner, exerted: true, isDrying: false }], hand: [o1, o2], inkwell: 2, deck: 3 },
      { deck: 3 },
    );
    expect(e.asPlayerOne().playCard(o1)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(mrLitwakArcadeOwner, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().isExerted(mrLitwakArcadeOwner)).toBe(false);
    expect(e.asPlayerOne().quest(mrLitwakArcadeOwner)).not.toBeSuccessfulCommand();
    e.asServer().manualExertCard(mrLitwakArcadeOwner);
    expect(e.asPlayerOne().playCard(o2)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getBagCount()).toBe(0);
    expect(e.asPlayerOne().isExerted(mrLitwakArcadeOwner)).toBe(true);
  });
});
