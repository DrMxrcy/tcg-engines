import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockItem } from "./index";

const hurt = createMockCharacter({ id: "whole-amount-hurt", name: "Hurt", cost: 1, willpower: 5 });
const healer = createMockItem({
  id: "whole-amount-healer",
  name: "Healer",
  cost: 1,
  abilities: [
    {
      type: "triggered",
      trigger: { event: "play", on: "SELF", timing: "when" },
      effect: {
        type: "remove-damage",
        amount: { type: "up-to", value: 2 },
        target: {
          selector: "chosen",
          count: 1,
          owner: "you",
          zones: ["play"],
          cardTypes: ["character"],
        },
      } as never,
    },
  ],
});

function start() {
  const game = LorcanaMultiplayerTestEngine.createWithFixture({
    hand: [healer],
    inkwell: 1,
    deck: 2,
    play: [{ card: hurt, damage: 3 }],
  });
  const player = game.asPlayerOne();
  expect(player.playCard(healer)).toBeSuccessfulCommand();
  return player;
}

describe("the chosen amount of an 'up to' effect is a whole number", () => {
  it("is refused as a fraction when the trigger resolves", () => {
    const player = start();
    expect(
      player.resolvePendingByCard(healer, { targets: [hurt], amount: 0.001 }),
    ).not.toBeSuccessfulCommand();
    expect(player.getDamage(hurt)).toBe(3);
  });

  it("is refused as a fraction at the prompt, and 0 or a whole amount is accepted", () => {
    for (const [amount, damage] of [
      [0, 3],
      [1, 2],
    ] as const) {
      const player = start();
      expect(player.resolvePendingByCard(healer)).toBeSuccessfulCommand();
      expect(
        player.resolveNextPending({ targets: [hurt], amount: 0.5 }),
      ).not.toBeSuccessfulCommand();
      expect(player.getDamage(hurt)).toBe(3);
      expect(player.resolveNextPending({ targets: [hurt], amount })).toBeSuccessfulCommand();
      expect(player.getDamage(hurt)).toBe(damage);
    }
  });
});
