import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockAction, createMockItem, createMockLocation } from "@tcg/lorcana-engine/testing";
import { allFunnedOut } from "../005/actions/164-all-funned-out";
import { allIsFound } from "../007/actions/178-all-is-found";
import { escapePlan } from "../012/actions/164-escape-plan";
import { hideAway } from "../005/actions/163-hide-away";
import { intoTheUnknown } from "../008/actions/081-into-the-unknown";
import { letItGo } from "../001/actions/163-let-it-go";
import { randallBoggsScarySmartP4Challenge } from "../013/characters/p4-011-randall-boggs-scary-smart-challenge";
import { spookySight } from "../010/actions/165-spooky-sight";
import { weveGotALotToDo } from "../013/actions/168-weve-got-a-lot-to-do";

const ch = (id: string, cost = 2, extra: Partial<Parameters<typeof createMockCharacter>[0]> = {}) =>
  createMockCharacter({ id: "p3-" + id, name: "P3 " + id, cost, ...extra });
const mine = ch("mine");
const mine2 = ch("mine2");
const theirs = ch("theirs");
const theirs2 = ch("theirs2");

// helper: resolve every pending choice/bag item with the given targets
function drain(e: LorcanaMultiplayerTestEngine, targets: Parameters<ReturnType<LorcanaMultiplayerTestEngine["asPlayerOne"]>["resolveNextBag"]>[0] = {}) {
  for (let i = 0; i < 6; i++) {
    const p1 = e.asPlayerOne();
    if (p1.getPendingEffects().length === 0 && p1.getBagCount() === 0) break;
    const r = p1.resolveNextPending(targets);
    if (!r.success) {
      const r2 = p1.resolveNextBag(targets);
      if (!r2.success) e.asPlayerTwo().resolveNextPending(targets);
    }
  }
}

describe("All Funned Out - Put chosen character of yours into your inkwell facedown and exerted.", () => {
  it("own chosen character goes to own inkwell exerted; the other character stays", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [allFunnedOut], play: [mine, mine2], inkwell: allFunnedOut.cost, deck: 4 },
      { play: [theirs], deck: 4 },
    );
    expect(e.asPlayerOne().playCard(allFunnedOut)).toBeSuccessfulCommand();
    drain(e, { targets: [mine] });
    expect(e.asPlayerOne().getCardZone(mine)).toBe("inkwell");
    expect(e.isExerted(mine)).toBe(true);
    expect(e.asPlayerOne().getCardZone(mine2)).toBe("play");
    expect(e.asPlayerTwo().getCardZone(theirs)).toBe("play");
  });
});

describe("All Is Found - Put up to 2 cards from your discard into your inkwell, facedown and exerted.", () => {
  it("2 chosen discard cards go to the inkwell exerted; a third stays in the discard", () => {
    const d1 = ch("d1"), d2 = ch("d2"), d3 = ch("d3");
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [allIsFound], discard: [d1, d2, d3], inkwell: allIsFound.cost, deck: 4,
    });
    expect(e.asPlayerOne().playCard(allIsFound)).toBeSuccessfulCommand();
    drain(e, { targets: [d1, d2] });
    expect(e.asPlayerOne().getCardZone(d1)).toBe("inkwell");
    expect(e.asPlayerOne().getCardZone(d2)).toBe("inkwell");
    expect(e.asPlayerOne().getCardZone(d3)).toBe("discard");
    expect(e.isExerted(d1)).toBe(true);
    expect(e.isExerted(d2)).toBe(true);
  });
});

describe("Hide Away - Put chosen item or location into its player's inkwell facedown and exerted.", () => {
  it("opponent's item goes to the OPPONENT's inkwell exerted", () => {
    const item = createMockItem({ id: "p3-item", name: "P3 Item", cost: 1 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [hideAway], inkwell: hideAway.cost, deck: 4 },
      { play: [item], deck: 4 },
    );
    expect(e.asPlayerOne().playCard(hideAway)).toBeSuccessfulCommand();
    drain(e, { targets: [item] });
    expect(e.asPlayerTwo().getCardZone(item)).toBe("inkwell");
    expect(e.isExerted(item)).toBe(true);
  });
  it("cannot target a character", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [hideAway], inkwell: hideAway.cost, deck: 4 },
      { play: [theirs], deck: 4 },
    );
    expect(e.asPlayerOne().playCard(hideAway)).toBeSuccessfulCommand();
    drain(e, { targets: [theirs] });
    expect(e.asPlayerTwo().getCardZone(theirs)).toBe("play");
  });
});

describe("We've Got a Lot to Do! - Put chosen item or location into its player's inkwell facedown and exerted.", () => {
  it("own location goes to its owner's inkwell exerted", () => {
    const loc = createMockLocation({ id: "p3-loc", name: "P3 Loc", cost: 1, moveCost: 1, willpower: 3, lore: 0 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [weveGotALotToDo], inkwell: weveGotALotToDo.cost, deck: 4 },
      { play: [loc], deck: 4 },
    );
    expect(e.asPlayerOne().playCard(weveGotALotToDo)).toBeSuccessfulCommand();
    drain(e, { targets: [loc] });
    expect(e.asPlayerTwo().getCardZone(loc)).toBe("inkwell");
    expect(e.isExerted(loc)).toBe(true);
  });
});

describe("Into the Unknown - Put chosen exerted character into their player's inkwell facedown and exerted.", () => {
  it("exerted opposing character goes to its player's inkwell; a ready one is not a legal target", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [intoTheUnknown], inkwell: intoTheUnknown.cost, deck: 4 },
      { play: [{ card: theirs, exerted: true }, { card: theirs2, exerted: false }], deck: 4 },
    );
    expect(e.asPlayerOne().playCard(intoTheUnknown)).toBeSuccessfulCommand();
    drain(e, { targets: [theirs2] }); // ready: illegal
    expect(e.asPlayerTwo().getCardZone(theirs2)).toBe("play");
    drain(e, { targets: [theirs] });
    expect(e.asPlayerTwo().getCardZone(theirs)).toBe("inkwell");
    expect(e.isExerted(theirs)).toBe(true);
  });
});

describe("Let it Go - Put chosen character into their player's inkwell facedown and exerted.", () => {
  it("opposing character goes to the opponent's inkwell exerted", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [letItGo], inkwell: letItGo.cost, deck: 4 },
      { play: [theirs], deck: 4 },
    );
    expect(e.asPlayerOne().playCard(letItGo)).toBeSuccessfulCommand();
    drain(e, { targets: [theirs] });
    expect(e.asPlayerTwo().getCardZone(theirs)).toBe("inkwell");
    expect(e.isExerted(theirs)).toBe(true);
  });
});

describe("Randall Boggs - Scary Smart / GET OUTTA HERE!", () => {
  it("on play: chosen character of yours goes to your inkwell exerted", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [randallBoggsScarySmartP4Challenge], play: [mine], inkwell: randallBoggsScarySmartP4Challenge.cost, deck: 4 },
      { play: [theirs], deck: 4 },
    );
    expect(e.asPlayerOne().playCard(randallBoggsScarySmartP4Challenge)).toBeSuccessfulCommand();
    drain(e, { targets: [mine] });
    expect(e.asPlayerOne().getCardZone(mine)).toBe("inkwell");
    expect(e.isExerted(mine)).toBe(true);
    expect(e.asPlayerTwo().getCardZone(theirs)).toBe("play");
  });
});

describe("Spooky Sight - Put all characters with cost 3 or less into their players' inkwells facedown and exerted.", () => {
  it("every character with cost <= 3 (both players) goes to its own player's inkwell; cost 4 stays", () => {
    const cheapMine = ch("cheapmine", 3), bigMine = ch("bigmine", 4), cheapTheirs = ch("cheaptheirs", 1), bigTheirs = ch("bigtheirs", 5);
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [spookySight], play: [cheapMine, bigMine], inkwell: spookySight.cost, deck: 4 },
      { play: [cheapTheirs, bigTheirs], deck: 4 },
    );
    expect(e.asPlayerOne().playCard(spookySight)).toBeSuccessfulCommand();
    drain(e);
    expect(e.asPlayerOne().getCardZone(cheapMine)).toBe("inkwell");
    expect(e.asPlayerTwo().getCardZone(cheapTheirs)).toBe("inkwell");
    expect(e.isExerted(cheapMine)).toBe(true);
    expect(e.isExerted(cheapTheirs)).toBe(true);
    expect(e.asPlayerOne().getCardZone(bigMine)).toBe("play");
    expect(e.asPlayerTwo().getCardZone(bigTheirs)).toBe("play");
  });
});

describe("Escape Plan - can't play unless 2+ cards were put into your discard this turn; each player chooses 2 characters -> inkwell", () => {
  it("refused when fewer than 2 cards went to the discard this turn", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [escapePlan], play: [mine, mine2], inkwell: escapePlan.cost, deck: 4 },
      { play: [theirs, theirs2], deck: 4 },
    );
    expect(e.asPlayerOne().playCard(escapePlan)).not.toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(escapePlan)).toBe("hand");
  });
  it("after 2 cards enter the discard this turn: each player puts 2 of their characters into their inkwell exerted", () => {
    const free1 = createMockAction({ id: "p3-free1", name: "Free 1", cost: 0, text: "Nothing." });
    const free2 = createMockAction({ id: "p3-free2", name: "Free 2", cost: 0, text: "Nothing." });
    const t3 = ch("t3"), t4 = ch("t4");
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [free1, free2, escapePlan], play: [mine, mine2, ch("m3")], inkwell: escapePlan.cost, deck: 4 },
      { play: [theirs, theirs2, t3, t4], deck: 4 },
    );
    expect(e.asPlayerOne().playCard(free1)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().playCard(free2)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().playCard(escapePlan)).toBeSuccessfulCommand();
    for (let i = 0; i < 6; i++) {
      const a = e.asPlayerOne().resolveNextPending({ targets: [mine, mine2] });
      const b = e.asPlayerTwo().resolveNextPending({ targets: [theirs, theirs2] });
      if (!a.success && !b.success) break;
    }
    expect(e.asPlayerOne().getCardZone(mine)).toBe("inkwell");
    expect(e.asPlayerOne().getCardZone(mine2)).toBe("inkwell");
    expect(e.asPlayerTwo().getCardZone(theirs)).toBe("inkwell");
    expect(e.asPlayerTwo().getCardZone(theirs2)).toBe("inkwell");
    expect(e.asPlayerTwo().getCardZone(t3)).toBe("play");
    expect(e.isExerted(theirs)).toBe(true);
  });
});
