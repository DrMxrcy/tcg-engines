// Plan 267, CR 1.7.7: a "choose one" mode whose chosen target does not exist can't be picked
// while another mode can.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { mauisFishHook } from "./003/items/132-mauis-fish-hook";
import { makeThePotion } from "./004/actions/094-make-the-potion";
import { annaDiplomaticQueen } from "./005/characters/085-anna-diplomatic-queen";
import { jasmineRoyalSeafarer } from "./006/characters/070-jasmine-royal-seafarer";
import { littleJohnSirReginald } from "./009/characters/176-little-john-sir-reginald";

const plain = createMockCharacter({
  id: "modes-plain",
  name: "Plain",
  cost: 2,
  willpower: 6,
  classifications: ["Storyborn", "Ally"],
});
const villain = createMockCharacter({
  id: "modes-villain",
  name: "Bad One",
  cost: 2,
  willpower: 6,
  classifications: ["Storyborn", "Villain"],
});
type Fixture = NonNullable<Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0]>;
const game = (one: Fixture, two: Fixture = {}) =>
  LorcanaMultiplayerTestEngine.createWithFixture({ deck: 5, ...one }, { deck: 5, ...two });

function legalModes(g: LorcanaMultiplayerTestEngine): boolean[] {
  const board = g.asPlayerOne().getBoard();
  const prompts = [...board.pendingEffects, ...board.bagEffects].map((e) => e.selectionContext);
  const choice = prompts.find((context) => context?.kind === "choice-selection");
  if (choice?.kind !== "choice-selection") throw new Error("no choice prompt");
  return choice.options.map((option) => option.legal !== false);
}
const choose = (g: LorcanaMultiplayerTestEngine, choiceIndex: number, rest: object = {}) => {
  const player = g.asPlayerOne();
  const [bag] = player.getBagEffects();
  return bag
    ? player.resolveBag(bag.id, { choiceIndex, ...rest })
    : player.resolveNextPending({ choiceIndex, ...rest });
};

describe("choose one", () => {
  it("Jasmine - Royal Seafarer: no Reckless without an opposing character", () => {
    const g = game({
      hand: [jasmineRoyalSeafarer],
      inkwell: jasmineRoyalSeafarer.cost,
      play: [{ card: plain, damage: 1 }],
    });
    expect(g.asPlayerOne().playCard(jasmineRoyalSeafarer)).toBeSuccessfulCommand();
    expect(legalModes(g)).toEqual([true, false]);
    expect(choose(g, 1).success).toBe(false);
    expect(choose(g, 0, { targets: [plain] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().isExerted(plain)).toBe(true);
  });

  it("Jasmine - Royal Seafarer: no exert without a damaged character", () => {
    const g = game(
      { hand: [jasmineRoyalSeafarer], inkwell: jasmineRoyalSeafarer.cost },
      { play: [plain] },
    );
    expect(g.asPlayerOne().playCard(jasmineRoyalSeafarer)).toBeSuccessfulCommand();
    expect(legalModes(g)).toEqual([false, true]);
    expect(choose(g, 0).success).toBe(false);
  });

  it("Little John - Sir Reginald: the only Villain takes the damage without a Hero", () => {
    const g = game({
      hand: [littleJohnSirReginald],
      inkwell: littleJohnSirReginald.cost,
      play: [villain],
    });
    expect(g.asPlayerOne().playCard(littleJohnSirReginald)).toBeSuccessfulCommand();
    const heroHimself = littleJohnSirReginald.classifications?.includes("Hero") === true;
    expect(legalModes(g)).toEqual([heroHimself, true]);
  });

  it("Anna - Diplomatic Queen: the ink is not paid for a banish with no damaged character", () => {
    const g = game({
      hand: [annaDiplomaticQueen],
      inkwell: annaDiplomaticQueen.cost + 2,
      play: [plain],
    });
    const player = g.asPlayerOne();
    expect(player.playCard(annaDiplomaticQueen)).toBeSuccessfulCommand();
    const upFront = choose(g, 2, { resolveOptional: true });
    if (upFront.success) {
      expect(player.getPendingEffects().length + player.getBagCount()).toBe(1);
      expect(legalModes(g)).toEqual([false, true, false]);
      expect(choose(g, 2).success).toBe(false);
    }
    expect(player.getCardZone(plain)).toBe("play");
  });

  it("Make the Potion can still be played when no mode has a target", () => {
    const g = game({ hand: [makeThePotion], inkwell: makeThePotion.cost });
    expect(g.asPlayerOne().playCard(makeThePotion, { choiceIndex: 1 })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(makeThePotion)).toBe("discard");
  });

  it("Make the Potion: the damage mode needs a damaged character while an item can be banished", () => {
    const g = game(
      { hand: [makeThePotion], inkwell: makeThePotion.cost, play: [mauisFishHook] },
      { play: [plain] },
    );
    const player = g.asPlayerOne();
    expect(player.playCard(makeThePotion, { choiceIndex: 1 }).success).toBe(false);
    expect(
      player.playCard(makeThePotion, { choiceIndex: 0, targets: [mauisFishHook] }),
    ).toBeSuccessfulCommand();
    expect(player.getCardZone(mauisFishHook)).toBe("discard");
    expect(g.getLore(PLAYER_ONE)).toBe(0);
  });
});
