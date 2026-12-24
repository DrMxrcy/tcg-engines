import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
  createMockItem,
} from "./index";

const mine = createMockCharacter({ id: "decline-mine", name: "Mine", cost: 1, willpower: 5 });
const theirs = createMockCharacter({ id: "decline-theirs", name: "Theirs", cost: 1, willpower: 5 });

const chosenMine = {
  selector: "chosen",
  count: 1,
  owner: "you",
  zones: ["play"],
  cardTypes: ["character"],
};
const chosenTheirs = { ...chosenMine, owner: "opponent" };
const damageMine = { type: "deal-damage", amount: 1, target: chosenMine };
const damageTheirs = { type: "deal-damage", amount: 2, target: chosenTheirs };
const gainLore = { type: "gain-lore", amount: 1, target: "CONTROLLER" };

function itemWith(id: string, effect: object) {
  return createMockItem({
    id,
    name: id,
    cost: 1,
    abilities: [
      {
        type: "triggered",
        trigger: { event: "play", on: "SELF", timing: "when" },
        effect: effect as never,
      },
    ],
  });
}

function start(item: ReturnType<typeof itemWith>) {
  const game = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [item], inkwell: 1, deck: 2, play: [mine] },
    { deck: 2, play: [theirs] },
  );
  const player = game.asPlayerOne();
  expect(player.playCard(item)).toBeSuccessfulCommand();
  return { game, player };
}

describe("declining a target prompt", () => {
  it("a mandatory effect can't be declined at its second target", () => {
    const item = itemWith("mandatory-two-targets", {
      type: "sequence",
      steps: [damageMine, damageTheirs],
    });
    const { player } = start(item);
    expect(player.resolvePendingByCard(item)).toBeSuccessfulCommand();

    expect(player.respondWith(mine)).toBeSuccessfulCommand();
    expect(player.resolveNextPending({ resolveOptional: false })).not.toBeSuccessfulCommand();
    expect(player.respondWith(theirs)).toBeSuccessfulCommand();

    expect(player.getDamage(mine)).toBe(1);
    expect(player.getDamage(theirs)).toBe(2);
  });

  it("a 'you may' with two targets can still be declined at the second one", () => {
    const item = itemWith("optional-two-targets", {
      type: "optional",
      chooser: "CONTROLLER",
      effect: { type: "sequence", steps: [damageMine, damageTheirs] },
    });
    const { game, player } = start(item);
    expect(player.resolvePendingByCard(item, { resolveOptional: true })).toBeSuccessfulCommand();

    expect(player.respondWith(mine)).toBeSuccessfulCommand();
    expect(player.resolveNextPending({ resolveOptional: false })).toBeSuccessfulCommand();

    expect(player.getDamage(mine)).toBe(0);
    expect(player.getDamage(theirs)).toBe(0);
    expect(game.asPlayerOne().getBoard().pendingEffects).toHaveLength(0);
  });

  it("the steps after a declined 'you may' still happen", () => {
    const item = itemWith("optional-then-lore", {
      type: "sequence",
      steps: [{ type: "optional", chooser: "CONTROLLER", effect: damageTheirs }, gainLore],
    });
    const { player } = start(item);
    expect(player.resolvePendingByCard(item)).toBeSuccessfulCommand();
    // Accept without a target yet, then decline when asked for the target.
    expect(player.resolveNextPending({ resolveOptional: true })).toBeSuccessfulCommand();
    expect(player.getBoard().pendingEffects[0]?.selectionContext?.kind).toBe("target-selection");
    expect(player.getLore(PLAYER_ONE)).toBe(0);

    expect(player.resolveNextPending({ resolveOptional: false })).toBeSuccessfulCommand();

    expect(player.getDamage(theirs)).toBe(0);
    expect(player.getLore(PLAYER_ONE)).toBe(1);
    expect(player.passTurn()).toBeSuccessfulCommand();
  });

  it('the steps after a declined "chosen player may" still happen', () => {
    const item = itemWith("chosen-player-may-then-lore", {
      type: "sequence",
      steps: [{ type: "optional", chooser: "CHOSEN_PLAYER", effect: damageTheirs }, gainLore],
    });
    const { player } = start(item);
    expect(player.resolvePendingByCard(item)).toBeSuccessfulCommand();
    expect(player.resolveNextPending({ resolveOptional: false })).toBeSuccessfulCommand();

    expect(player.getDamage(theirs)).toBe(0);
    expect(player.getLore(PLAYER_ONE)).toBe(1);
    expect(player.passTurn()).toBeSuccessfulCommand();
  });

  it("the steps inside a declined 'you may' don't happen, only those after it", () => {
    const item = itemWith("optional-sequence-then-lore", {
      type: "sequence",
      steps: [
        {
          type: "optional",
          chooser: "CONTROLLER",
          effect: {
            type: "sequence",
            steps: [damageTheirs, { type: "gain-lore", amount: 5, target: "CONTROLLER" }],
          },
        },
        gainLore,
      ],
    });
    const { player } = start(item);
    expect(player.resolvePendingByCard(item)).toBeSuccessfulCommand();
    // Accept without a target yet, then decline when asked for the target.
    expect(player.resolveNextPending({ resolveOptional: true })).toBeSuccessfulCommand();

    expect(player.resolveNextPending({ resolveOptional: false })).toBeSuccessfulCommand();
    expect(player.getLore(PLAYER_ONE)).toBe(1);
    expect(player.passTurn()).toBeSuccessfulCommand();
  });
});
