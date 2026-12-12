import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
  createMockItem,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { aladdinDoingHisPart } from "../013/characters/085-aladdin-doing-his-part";
import { goGoTomagoDartingDynamo } from "../006/characters/073-go-go-tomago-darting-dynamo";
import { grumpySkepticalKnight } from "../005/characters/186-grumpy-skeptical-knight";
import { happyLivelyKnight } from "../005/characters/191-happy-lively-knight";
import { russellSeniorWildernessExplorer } from "../013/characters/079-russell-senior-wilderness-explorer";
import { sapphireChromicon } from "../005/items/168-sapphire-chromicon";
import { healingDecanter } from "../005/items/030-healing-decanter";
import { chiefBogoCallingTheShots } from "../010/characters/185-chief-bogo-calling-the-shots";
import { fixitFelixJrNicelandSteward } from "../005/characters/012-fix-it-felix-jr-niceland-steward";

const ch = (id: string, extra: Partial<Parameters<typeof createMockCharacter>[0]> = {}) =>
  createMockCharacter({ id, name: id, cost: 2, strength: 2, willpower: 3, lore: 1, ...extra });

describe("probe37 misc", () => {
  it("Aladdin CLEAR IT OUT: may pay 1 ink to banish chosen item (ink is spent); declining keeps the item", () => {
    const item = createMockItem({ id: "probe37g-aladdin-item", name: "Victim Item", cost: 1 });
    const mk = () =>
      LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [aladdinDoingHisPart], inkwell: aladdinDoingHisPart.cost + 1, deck: 2 },
        { play: [item], deck: 2 },
      );
    const e = mk();
    expect(e.asPlayerOne().playCard(aladdinDoingHisPart)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolvePendingByCard(aladdinDoingHisPart, { resolveOptional: true, targets: [item] }),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(item)).toBe("discard");
    expect(e.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);

    const d = mk();
    expect(d.asPlayerOne().playCard(aladdinDoingHisPart)).toBeSuccessfulCommand();
    expect(d.asPlayerOne().resolvePendingByCard(aladdinDoingHisPart, { resolveOptional: false })).toBeSuccessfulCommand();
    expect(d.asPlayerTwo().getCardZone(item)).toBe("play");
    expect(d.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(1);
  });

  it("Go Go Tomago STOP WHINING, WOMAN UP: pay 2 ink -> lore equal to damage on chosen opposing character; cannot pay -> no trigger", () => {
    const opp = ch("probe37g-gogo-opp", { willpower: 5, cost: 3 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [goGoTomagoDartingDynamo], inkwell: goGoTomagoDartingDynamo.cost + 2, deck: 3 },
      { play: [{ card: opp, damage: 3 }], deck: 3 },
    );
    expect(e.asPlayerOne().playCard(goGoTomagoDartingDynamo)).toBeSuccessfulCommand();
    expect(
      e.asPlayerOne().resolvePendingByCard(goGoTomagoDartingDynamo, { resolveOptional: true, targets: [opp] }),
    ).toBeSuccessfulCommand();
    expect(e.getLore(PLAYER_ONE)).toBe(3);
    expect(e.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);

    const broke = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [goGoTomagoDartingDynamo], inkwell: goGoTomagoDartingDynamo.cost, deck: 3 },
      { play: [{ card: opp, damage: 3 }], deck: 3 },
    );
    expect(broke.asPlayerOne().playCard(goGoTomagoDartingDynamo)).toBeSuccessfulCommand();
    expect(broke.asPlayerOne().getBagCount()).toBe(0);
    expect(broke.getLore(PLAYER_ONE)).toBe(0);
  });

  it("Grumpy BOON OF RESILIENCE: your Knight at a location gains Resist +2; Knight not at a location does not", () => {
    const loc = createMockLocation({ id: "probe37g-grumpy-loc", name: "Loc", cost: 2, moveCost: 1, willpower: 8, lore: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: grumpySkepticalKnight, isDrying: false }, { card: happyLivelyKnight, atLocation: loc, exerted: true }, loc],
        inkwell: 1,
        deck: 1,
      },
      { deck: 1 },
    );
    expect(e.asPlayerOne().getKeywordValue(happyLivelyKnight, "Resist")).toBe(2);
    expect(e.asPlayerOne().hasKeyword(grumpySkepticalKnight, "Resist")).toBe(false);
  });

  it("Russell BASE CAMP: your characters at locations get +1 S (not those elsewhere)", () => {
    const loc = createMockLocation({ id: "probe37g-russell-loc", name: "Camp", cost: 2, moveCost: 1, lore: 1 });
    const at = ch("probe37g-russell-at", { strength: 2 });
    const away = ch("probe37g-russell-away", { strength: 2 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [russellSeniorWildernessExplorer, loc, { card: at, atLocation: loc }, away],
    });
    expect(e.asPlayerOne().getCardStrength(at)).toBe(3);
    expect(e.asPlayerOne().getCardStrength(away)).toBe(2);
  });

  it("Sapphire Chromicon SAPPHIRE LIGHT: exert, 2 ink, banish one of your items -> gain 2 lore", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ deck: [], inkwell: 2, play: [sapphireChromicon, healingDecanter] });
    expect(
      e.asPlayerOne().activateAbility(sapphireChromicon, { costs: { banishItems: [healingDecanter] } }),
    ).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(healingDecanter)).toBe("discard");
    expect(e.asPlayerOne().isExerted(sapphireChromicon)).toBe(true);
    expect(e.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
    expect(e.getLore(PLAYER_ONE)).toBe(2);
    // only 1 ink: cannot pay
    const poor = LorcanaMultiplayerTestEngine.createWithFixture({ deck: [], inkwell: 1, play: [sapphireChromicon, healingDecanter] });
    expect(
      poor.asPlayerOne().activateAbility(sapphireChromicon, { costs: { banishItems: [healingDecanter] } }).success,
    ).toBe(false);
    expect(poor.asPlayerOne().getCardZone(healingDecanter)).toBe("play");
  });

  it("Chief Bogo DEPUTIZE: your OTHER characters gain the Detective classification", () => {
    const other = ch("probe37g-bogo-other", { classifications: ["Storyborn", "Hero"] as never });
    const enemy = ch("probe37g-bogo-enemy", { classifications: ["Storyborn", "Hero"] as never });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [chiefBogoCallingTheShots, other] }, { play: [enemy] });
    const cls = (c: Parameters<typeof e.getCard>[0]) => (e.getCard(c) as unknown as { classifications?: string[] }).classifications ?? [];
    expect(cls(other)).toContain("Detective");
    expect(cls(chiefBogoCallingTheShots)).not.toContain("Detective");
    expect(cls(enemy)).not.toContain("Detective");
  });

  it("Fix-It Felix BUILDING TOGETHER: your locations get +2 W (opponent's do not)", () => {
    const mine = createMockLocation({ id: "probe37g-felix-mine", name: "Mine", cost: 2, moveCost: 1, willpower: 3, lore: 1 });
    const theirs = createMockLocation({ id: "probe37g-felix-theirs", name: "Theirs", cost: 2, moveCost: 1, willpower: 3, lore: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [fixitFelixJrNicelandSteward, mine] }, { play: [theirs] });
    expect(e.getCard(mine).willpower).toBe(5);
    expect(e.getCard(theirs).willpower).toBe(3);
    const none = LorcanaMultiplayerTestEngine.createWithFixture({ play: [mine] });
    expect(none.getCard(mine).willpower).toBe(3);
  });
});
