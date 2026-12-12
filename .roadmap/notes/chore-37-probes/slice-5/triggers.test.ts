import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import type { LocationCard } from "@tcg/lorcana-types";
import { shift } from "../../helpers/abilities/shift";
import { alphaPackLeader } from "../013/characters/151-alpha-pack-leader";
import { arielCollectorOfOddities } from "../014/characters/156-ariel-collector-of-oddities";
import { charlesMuntzObsessiveExplorer } from "../013/characters/162-charles-muntz-obsessive-explorer";
import { daisyDuckParanormalInvestigatorP3Challenge } from "../010/characters/p3-023-daisy-duck-paranormal-investigator-challenge";
import { grandmaWuWiseGrandmother } from "../013/characters/053-grandma-wu-wise-grandmother";
import { graveyardOfChristmasFutureLonelyRestingPlace } from "../011/locations/135-graveyard-of-christmas-future-lonely-resting-place";
import { heraCreatedByTheVine } from "../013/characters/055-hera-created-by-the-vine";
import { ingeniousDevice } from "../010/items/201-ingenious-device";
import { leviathansLairDangerousGround } from "../012/locations/136-leviathans-lair-dangerous-ground";
import { mulanCreatedByTheVine } from "../013/characters/192-mulan-created-by-the-vine";
import { russellSeniorWildernessExplorer } from "../013/characters/079-russell-senior-wilderness-explorer";
import { sugarRushSpeedwayFinishLine } from "../006/locations/035-sugar-rush-speedway-finish-line";
import { theVineToweringStalk } from "../013/characters/197-the-vine-towering-stalk";
import { vineEntranceOminousPassageway } from "../013/locations/207-vine-entrance-ominous-passageway";
import { stitchRockStar } from "../001/characters/023-stitch-rock-star";

const item = (id: string, name = id, cost = 1) => createMockItem({ id, name, cost });
const char = (id: string, o: Record<string, unknown> = {}) =>
  createMockCharacter({ id, name: id, cost: 1, strength: 2, willpower: 3, lore: 1, ...o });
const floodborn = (id: string, o: Record<string, unknown> = {}) =>
  char(id, { classifications: ["Floodborn"], ...o });

describe("0 Alpha - WHO WANTS A TREAT?", () => {
  it("playing an item gives chosen character +1 S and Resist +1 this turn; playing a character does not", () => {
    const gadget = item("p5-alpha-gadget");
    const ally = char("p5-alpha-ally");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [alphaPackLeader, ally],
      hand: [gadget],
      inkwell: 1,
      deck: 3,
    });
    const p = e.asPlayerOne();
    const s0 = p.getDerivedStrengthForCard(ally);
    expect(p.playCard(gadget)).toBeSuccessfulCommand();
    expect(p.resolvePendingByCard(alphaPackLeader, { targets: [ally] })).toBeSuccessfulCommand();
    expect(p.getDerivedStrengthForCard(ally)).toBe(s0 + 1);
    expect(p.getKeywordValue(ally, "Resist")).toBe(1);
  });
  it("no trigger when a character (not an item) is played", () => {
    const filler = char("p5-alpha-filler");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [alphaPackLeader],
      hand: [filler],
      inkwell: 1,
      deck: 3,
    });
    expect(e.asPlayerOne().playCard(filler)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(e.asPlayerOne().getBagCount()).toBe(0);
  });
});

describe("1 Ariel - One of a Kind", () => {
  it("draws for a new item name, not for a duplicate name", () => {
    const a = item("p5-ariel-a", "Gadget A");
    const a2 = item("p5-ariel-a2", "Gadget A");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [arielCollectorOfOddities],
      hand: [a, a2],
      inkwell: 2,
      deck: 5,
    });
    const p = e.asPlayerOne();
    const h0 = p.getZonesCardCount().hand;
    expect(p.playCard(a)).toBeSuccessfulCommand();
    expect(p.getZonesCardCount().hand).toBe(h0); // -1 played +1 drawn
    expect(p.playCard(a2)).toBeSuccessfulCommand();
    expect(p.getZonesCardCount().hand).toBe(h0 - 1); // duplicate name: no draw
  });
});

describe("2 Charles Muntz - USEFUL GEAR", () => {
  it("playing an item looks at top card; may put it on the bottom", () => {
    const gadget = item("p5-muntz-gadget");
    const top = char("p5-muntz-top");
    const below = char("p5-muntz-below");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [charlesMuntzObsessiveExplorer],
      hand: [gadget],
      inkwell: 1,
      deck: [below, top],
    });
    const p = e.asPlayerOne();
    expect(p.playCard(gadget)).toBeSuccessfulCommand();
    expect(
      p.resolvePendingByCard(charlesMuntzObsessiveExplorer, {
        destinations: [
          { zone: "deck-top", cards: [] },
          { zone: "deck-bottom", cards: [top] },
        ],
      }),
    ).toBeSuccessfulCommand();
    expect(e.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([top.id, below.id]);
  });
});

describe("3 Daisy Duck (Challenge) - STRANGE HAPPENINGS", () => {
  const inkable = char("p5-daisy-inkable");
  it("while Daisy is exerted a card entering the opponent's inkwell enters exerted", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: daisyDuckParanormalInvestigatorP3Challenge, exerted: true }], deck: 3 },
      { hand: [inkable], deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().ink(inkable)).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects(); // Daisy's controller resolves her trigger
    expect(e.asPlayerTwo().getCardZone(inkable)).toBe("inkwell");
    expect(e.asPlayerTwo().isExerted(inkable)).toBe(true);
  });
  it("while Daisy is ready the card enters the inkwell ready", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [daisyDuckParanormalInvestigatorP3Challenge], deck: 3 },
      { hand: [inkable], deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().ink(inkable)).toBeSuccessfulCommand();
    e.asPlayerTwo().resolveAllBagEffects();
    expect(e.asPlayerTwo().getCardZone(inkable)).toBe("inkwell");
    expect(e.asPlayerTwo().isExerted(inkable)).toBe(false);
  });
});

describe("3b Daisy Duck (Challenge) - ink entering exerted cannot be spent before it resolves", () => {
  it("opponent cannot immediately spend the card that just entered their inkwell", () => {
    const inkable = char("p5-daisy2-inkable");
    const cheap = char("p5-daisy2-cheap");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: daisyDuckParanormalInvestigatorP3Challenge, exerted: true }], deck: 3 },
      { hand: [inkable, cheap], deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().ink(inkable)).toBeSuccessfulCommand();
    const spend = e.asPlayerTwo().playCard(cheap);
    // either refused until Daisy's trigger resolves, or the ink was already exerted
    expect(spend.success).toBe(false);
  });
});

describe("4 Grandma Wu - ANCESTRAL UNDERSTANDING", () => {
  const wuShifter = createMockCharacter({
    id: "p5-wu-shifter",
    name: "Grandma Wu",
    version: "Shifter",
    cost: 3,
    strength: 2,
    willpower: 3,
    classifications: ["Floodborn"],
    abilities: [shift(2)],
  });
  it("shifting a character onto Grandma Wu gains 1 lore", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [grandmaWuWiseGrandmother],
      hand: [wuShifter],
      inkwell: 2,
      deck: 3,
    });
    const p = e.asPlayerOne();
    const shiftTarget = e.findCardInstanceId(grandmaWuWiseGrandmother, "play", "player_one");
    expect(p.playCard(wuShifter, { cost: { cost: "shift", shiftTarget } })).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects();
    expect(e.getLore(PLAYER_ONE)).toBe(1);
  });
  it("playing a non-shift character does not gain lore", () => {
    const other = char("p5-wu-other");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [grandmaWuWiseGrandmother],
      hand: [other],
      inkwell: 1,
      deck: 3,
    });
    expect(e.asPlayerOne().playCard(other)).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects();
    expect(e.getLore(PLAYER_ONE)).toBe(0);
  });
});

describe("5 Graveyard of Christmas Future - NEW ARRIVAL", () => {
  it("moving a character here puts the top card of the deck under the location", () => {
    const resident = char("p5-grave-resident");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [graveyardOfChristmasFutureLonelyRestingPlace, resident],
      inkwell: graveyardOfChristmasFutureLonelyRestingPlace.moveCost,
      deck: 3,
    });
    expect(
      e.asPlayerOne().moveCharacterToLocation(resident, graveyardOfChristmasFutureLonelyRestingPlace),
    ).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects();
    expect(e.getCardsUnder(graveyardOfChristmasFutureLonelyRestingPlace)).toHaveLength(1);
    expect(e.asPlayerOne().getZonesCardCount().deck).toBe(2);
  });
});

describe("6 Hera - MYSTICAL BOON (another Floodborn)", () => {
  it("gains 1 lore for another Floodborn character, 0 for a non-Floodborn, 0 for opposing Floodborn", () => {
    const fb = floodborn("p5-hera-fb");
    const plain = char("p5-hera-plain");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [heraCreatedByTheVine],
      hand: [fb, plain],
      inkwell: 2,
      deck: 3,
    });
    expect(e.asPlayerOne().playCard(plain)).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects();
    expect(e.getLore(PLAYER_ONE)).toBe(0);
    expect(e.asPlayerOne().playCard(fb)).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects();
    expect(e.getLore(PLAYER_ONE)).toBe(1);
  });
  it("opponent's Floodborn play does not trigger Hera", () => {
    const fb = floodborn("p5-hera-oppfb");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [heraCreatedByTheVine], deck: 3 },
      { hand: [fb], inkwell: 1, deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().playCard(fb)).toBeSuccessfulCommand();
    e.asPlayerTwo().resolveAllBagEffects();
    expect(e.getLore(PLAYER_ONE)).toBe(0);
  });
});

describe("7 Ingenious Device - TIME GROWS SHORT", () => {
  const victim = char("p5-device-victim", { willpower: 5 });
  const fodder = char("p5-device-fodder");
  it("banished during your turn: deals 3 damage to chosen character", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [ingeniousDevice], hand: [fodder], inkwell: 2, deck: [fodder, fodder, fodder] },
      { play: [victim] },
    );
    const p = e.asPlayerOne();
    expect(p.activateAbility(ingeniousDevice, "SURPRISE PACKAGE")).toBeSuccessfulCommand();
    expect(p.respondWith(fodder)).toBeSuccessfulCommand();
    expect(p.resolvePendingByCard(ingeniousDevice, { targets: [victim] })).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getDamage(victim)).toBe(3);
  });
  it("banished during the opponent's turn: no damage (printed 'During your turn')", () => {
    const banisher = createMockCharacter({
      id: "p5-device-banisher",
      name: "Banisher",
      cost: 1,
      abilities: [
        {
          id: "p5-banisher-1",
          type: "triggered",
          name: "BANISH",
          text: "When you play this character, banish chosen item.",
          trigger: { event: "play", on: "SELF", timing: "when" },
          effect: {
            type: "banish",
            target: { selector: "chosen", count: 1, owner: "any", zones: ["play"], cardTypes: ["item"] },
          },
        },
      ],
    });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [ingeniousDevice, victim], deck: 3 },
      { hand: [banisher], inkwell: 1, deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().playCard(banisher)).toBeSuccessfulCommand();
    e.asPlayerTwo().resolvePendingByCard(banisher, { targets: [ingeniousDevice] });
    e.asPlayerTwo().resolveAllBagEffects();
    expect(e.asPlayerOne().getCardZone(ingeniousDevice)).toBe("discard");
    expect(e.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(e.asPlayerOne().getDamage(victim)).toBe(0);
  });
});

describe("8 Leviathan's Lair - LOST TO THE DUNES", () => {
  it("banished by a challenge: the challenger's controller (the location's opponent) chooses and banishes one of their characters", () => {
    const attacker = char("p5-lev-attacker", { strength: 4, willpower: 4 });
    const spare = char("p5-lev-spare");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [attacker, spare], deck: 3 },
      { play: [leviathansLairDangerousGround], deck: 3 },
    );
    expect(e.asPlayerOne().challenge(attacker, leviathansLairDangerousGround)).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getCardZone(leviathansLairDangerousGround)).toBe("discard");
    e.asPlayerTwo().resolveAllBagEffects(); // location controller resolves the banish trigger
    expect(e.asPlayerOne().getPendingEffects().length).toBeGreaterThan(0);
    expect(e.asPlayerOne().resolveNextPending({ targets: [spare] })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(spare)).toBe("discard");
    expect(e.asPlayerOne().getCardZone(attacker)).toBe("play");
  });
});

describe("9 Mulan Created by the Vine - DEMOLISH (another Floodborn)", () => {
  it("a non-Floodborn play does not trigger; a Floodborn play does (may banish chosen item)", () => {
    const plain = char("p5-mulan-plain");
    const fb = floodborn("p5-mulan-fb");
    const target = item("p5-mulan-target");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [mulanCreatedByTheVine, target],
      hand: [plain, fb],
      inkwell: 2,
      deck: 3,
    });
    const p = e.asPlayerOne();
    expect(p.playCard(plain)).toBeSuccessfulCommand();
    expect(p.getPendingEffects()).toHaveLength(0);
    expect(p.getBagCount()).toBe(0);
    expect(p.playCard(fb)).toBeSuccessfulCommand();
    expect(p.resolvePendingByCard(mulanCreatedByTheVine, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(p.resolveNextPending({ targets: [target] })).toBeSuccessfulCommand();
    expect(p.getCardZone(target)).toBe("discard");
  });
});

describe("10 Russell - GOOD LEADERSHIP", () => {
  it("a 4+ S character questing gains 1 extra lore; a 3 S one does not", () => {
    const big = char("p5-russell-big", { strength: 4, lore: 1 });
    const small = char("p5-russell-small", { strength: 3, lore: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({ play: [russellSeniorWildernessExplorer, big, small], deck: 3 });
    const p = e.asPlayerOne();
    expect(p.quest(small)).toBeSuccessfulCommand();
    p.resolveAllBagEffects();
    expect(e.getLore(PLAYER_ONE)).toBe(1);
    expect(p.quest(big)).toBeSuccessfulCommand();
    p.resolveAllBagEffects();
    expect(e.getLore(PLAYER_ONE)).toBe(3); // +1 quest, +1 GOOD LEADERSHIP
  });
});

describe("11 Stitch Rock Star ADORING FANS (MP-2026-3 has no engine card; probing same-text 001/023)", () => {
  it("playing a cost<=2 character may exert it to draw a card", () => {
    const cheap = char("p5-stitch-cheap", { cost: 2 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [stitchRockStar],
      hand: [cheap],
      inkwell: 2,
      deck: 3,
    });
    const p = e.asPlayerOne();
    const h0 = p.getZonesCardCount().hand;
    expect(p.playCard(cheap)).toBeSuccessfulCommand();
    expect(p.resolvePendingByCard(stitchRockStar, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(p.isExerted(cheap)).toBe(true);
    expect(p.getZonesCardCount().hand).toBe(h0); // -1 played, +1 drawn
  });
});

const startLoc: LocationCard = {
  id: "p5-sugar-start",
  printings: [{ id: "p5-sugar-start", artId: "p5-sugar-start", setCode: "TST", collectorNumber: "1", rarity: "common", imageUrl: "" }],
  canonicalId: "ci_p5_sugar_start",
  slug: "lorcana-ci_p5_sugar_start",
  cardType: "location",
  name: "Start",
  version: "Line",
  i18n: { en: { name: "Start", version: "Line" }, de: { name: "Start", version: "Line" }, es: { name: "Start", version: "Line" }, fr: { name: "Start", version: "Line" }, it: { name: "Start", version: "Line" } } as never,
  inkType: ["amber"],
  set: "TST",
  cardNumber: 1,
  rarity: "common",
  cost: 1,
  moveCost: 1,
  willpower: 4,
  lore: 0,
  inkable: true,
  abilities: [],
};
describe("12/13 Sugar Rush Speedway - BRING IT HOME, LITTLE ONE!", () => {
  it("moving a character here from another location: may banish this location, gain 3 lore, draw 3", () => {
    const racer = char("p5-sugar-racer");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [startLoc, sugarRushSpeedwayFinishLine, racer],
      inkwell: 7,
      deck: 5,
    });
    const p = e.asPlayerOne();
    expect(p.moveCharacterToLocation(racer, startLoc).success).toBe(true);
    expect(p.moveCharacterToLocation(racer, sugarRushSpeedwayFinishLine).success).toBe(true);
    expect(p.resolvePendingByCard(sugarRushSpeedwayFinishLine, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(p.getCardZone(sugarRushSpeedwayFinishLine)).toBe("discard");
    expect(e.getLore(PLAYER_ONE)).toBe(3);
    expect(p.getZonesCardCount().hand).toBe(3);
  });
  it("moving here from not-a-location: no trigger", () => {
    const racer = char("p5-sugar-racer2");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [sugarRushSpeedwayFinishLine, racer],
      inkwell: 6,
      deck: 5,
    });
    expect(e.asPlayerOne().moveCharacterToLocation(racer, sugarRushSpeedwayFinishLine).success).toBe(true);
    expect(e.asPlayerOne().getBagCount()).toBe(0);
    expect(e.asPlayerOne().getPendingEffects()).toHaveLength(0);
  });
});

describe("14 The Vine - HOSTILE SWARM", () => {
  it("during an opponent's turn, a Floodborn character of yours banished deals 1 damage to each opposing character", () => {
    const fb = floodborn("p5-vine-fb", { willpower: 1 });
    const attacker = char("p5-vine-attacker", { strength: 3, willpower: 5 });
    const bystander = char("p5-vine-bystander", { willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [theVineToweringStalk, { card: fb, exerted: true }], deck: 3 },
      { play: [attacker, bystander], deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(attacker, fb)).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects(); // The Vine's controller resolves HOSTILE SWARM
    expect(e.asPlayerOne().getCardZone(fb)).toBe("discard");
    expect(e.asPlayerTwo().getDamage(bystander)).toBe(1);
  });
  it("banished during your own turn: no damage (printed 'During an opponent's turn')", () => {
    const fb = floodborn("p5-vine-fb2", { strength: 1, willpower: 1 });
    const strongExerted = char("p5-vine-strong", { strength: 3, willpower: 5 });
    const bystander = char("p5-vine-bystander2", { willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [theVineToweringStalk, fb], deck: 3 },
      { play: [{ card: strongExerted, exerted: true }, bystander], deck: 3 },
    );
    expect(e.asPlayerOne().challenge(fb, strongExerted)).toBeSuccessfulCommand();
    e.asPlayerOne().resolveAllBagEffects();
    expect(e.asPlayerOne().getCardZone(fb)).toBe("discard");
    expect(e.asPlayerTwo().getDamage(bystander)).toBe(0);
  });
});

describe("15 Vine Entrance - ROOT OF POWER", () => {
  it("first Floodborn move here each turn: may deal 1 damage; second Floodborn move same turn: no trigger", () => {
    const a = floodborn("p5-entrance-a");
    const b = floodborn("p5-entrance-b");
    const victim = char("p5-entrance-victim", { willpower: 5 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [vineEntranceOminousPassageway, a, b], inkwell: 2, deck: 3 },
      { play: [victim], deck: 3 },
    );
    const p = e.asPlayerOne();
    expect(p.moveCharacterToLocation(a, vineEntranceOminousPassageway)).toBeSuccessfulCommand();
    expect(p.resolvePendingByCard(vineEntranceOminousPassageway, { resolveOptional: true, targets: [victim] })).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().getDamage(victim)).toBe(1);
    expect(p.moveCharacterToLocation(b, vineEntranceOminousPassageway)).toBeSuccessfulCommand();
    expect(p.getPendingEffects()).toHaveLength(0);
    expect(p.getBagCount()).toBe(0);
    expect(e.asPlayerTwo().getDamage(victim)).toBe(1);
  });
  it("a non-Floodborn moving here does not trigger", () => {
    const c = char("p5-entrance-c");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [vineEntranceOminousPassageway, c], inkwell: 1, deck: 3 },
      { deck: 3 },
    );
    expect(e.asPlayerOne().moveCharacterToLocation(c, vineEntranceOminousPassageway)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(e.asPlayerOne().getBagCount()).toBe(0);
  });
});
