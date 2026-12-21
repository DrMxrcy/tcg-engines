// Coconut Aladdin & Genie - Mischievous Pals (Beta 2.1): "During your turn, whenever you
// draw a card, if it's the third card you drew this turn, gain 1 lore. If you have a
// character named Aladdin and a character named Genie in play, gain 2 lore instead."
// A Coconut is outside the game (ruling Q1, plan 152): the fixture puts it in its
// player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { aladdinAndGenieMischievousPalsCoconut } from "./023-aladdin-and-genie-mischievous-pals";

const pals = coconutEngineCard(aladdinAndGenieMischievousPalsCoconut);

const P3 = "player_three";

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }, p3: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture({ deck: 10, ...p1 }, p2, {
    additionalPlayers: { [P3]: { deck: 10, ...p3 } },
  });
}

type Answer = Parameters<
  ReturnType<LorcanaMultiplayerTestEngine["asPlayerOne"]>["resolveNextBag"]
>[0];

/** Resolves player one's triggered abilities and choices with the same answer. */
function answer(game: LorcanaMultiplayerTestEngine, opts: Answer = {}) {
  const p1 = game.asPlayerOne();
  for (let i = 0; i < 10; i += 1) {
    if (p1.getBagEffects().some((bag) => bag.controllerId === PLAYER_ONE)) {
      expect(p1.resolveNextBag(opts)).toBeSuccessfulCommand();
    } else if (p1.getPendingEffects().length > 0) {
      expect(p1.resolveNextPending(opts)).toBeSuccessfulCommand();
    } else {
      return;
    }
  }
}

function nothingWaiting(game: LorcanaMultiplayerTestEngine) {
  expect(game.asPlayerOne().getBagEffects()).toHaveLength(0);
  expect(game.asPlayerOne().getPendingEffects()).toHaveLength(0);
}

const drawAction = (amount: number) =>
  createMockAction({
    id: `coco-pals-draw-${amount}`,
    name: `Draw ${amount}`,
    cost: 1,
    abilities: [{ type: "action", effect: { type: "draw", amount, target: "CONTROLLER" } }],
  });
const drawThree = drawAction(3);
const drawTwo = drawAction(2);
const aladdin = createMockCharacter({ id: "coco-pals-aladdin", name: "Aladdin", cost: 2 });
const genie = createMockCharacter({ id: "coco-pals-genie", name: "Genie", cost: 2 });

describe("Coconut: Aladdin & Genie - Mischievous Pals", () => {
  it("the third card you draw this turn: gain 1 lore", () => {
    const game = threePlayers({ coconut: pals, hand: [drawThree], inkwell: 1 });
    expect(game.asPlayerOne().playCard(drawThree)).toBeSuccessfulCommand();
    answer(game);
    expect(game.getLore(PLAYER_ONE)).toBe(1);
  });

  it("with Aladdin and Genie in play: gain 2 lore instead", () => {
    const game = threePlayers({
      coconut: pals,
      hand: [drawThree],
      inkwell: 1,
      play: [
        { card: aladdin, isDrying: false },
        { card: genie, isDrying: false },
      ],
    });
    expect(game.asPlayerOne().playCard(drawThree)).toBeSuccessfulCommand();
    answer(game);
    expect(game.getLore(PLAYER_ONE)).toBe(2);
  });

  it("only two cards drawn this turn: no lore", () => {
    const game = threePlayers({ coconut: pals, hand: [drawTwo], inkwell: 1 });
    expect(game.asPlayerOne().playCard(drawTwo)).toBeSuccessfulCommand();
    nothingWaiting(game);
    expect(game.getLore(PLAYER_ONE)).toBe(0);
  });
});
