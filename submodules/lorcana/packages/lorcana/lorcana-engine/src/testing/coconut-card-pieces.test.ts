import { describe, expect, it } from "bun:test";
import type { LorcanaCard } from "@tcg/lorcana-types";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
} from "./index";

// Plan 157: two small engine pieces for Coconut card data, each on a stand-in
// character in play.
// - a condition on an additional-inkwell static (Moana - Curious Explorer)
// - a printed-cost floor on static cost reductions and on the played-actions
//   turn metric (Maui - Half-Shark)

function standIn(id: string, abilities: NonNullable<LorcanaCard["abilities"]>) {
  return createMockCharacter({ id, name: `Stand-in ${id}`, cost: 1, strength: 0, abilities });
}

function inkSpent(game: LorcanaMultiplayerTestEngine): number {
  return game
    .getCardInstanceIdsInZone("inkwell", PLAYER_ONE)
    .filter((cardId) => game.isExertedByInstance(cardId)).length;
}

describe("additional-inkwell with a condition", () => {
  const extraInkWithHeihei = standIn("piece-ink-heihei", [
    {
      type: "static",
      condition: { type: "has-named-character", name: "Heihei", controller: "you" },
      effect: { type: "additional-inkwell", amount: 1 },
    },
  ]);
  const heihei = createMockCharacter({ id: "piece-heihei", name: "Heihei", cost: 1 });
  const inkA = createMockCharacter({ id: "piece-ink-a", name: "Ink A", cost: 1 });
  const inkB = createMockCharacter({ id: "piece-ink-b", name: "Ink B", cost: 1 });

  function inkTwo(play: LorcanaCard[]) {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play, hand: [inkA, inkB], deck: 5 },
      { deck: 5 },
    );
    const [first, second] = game.getCardInstanceIdsInZone("hand", PLAYER_ONE);
    expect(game.asPlayerOne().ink(first!)).toBeSuccessfulCommand();
    return { game, second: game.asPlayerOne().ink(second!) };
  }

  it("allows a second card while the condition holds", () => {
    const { game, second } = inkTwo([extraInkWithHeihei, heihei]);
    expect(second).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("inkwell", PLAYER_ONE)).toHaveLength(2);
  });

  it("allows only one card while it does not, and the projection agrees", () => {
    const { game, second } = inkTwo([extraInkWithHeihei]);
    expect(second).not.toBeSuccessfulCommand();
    expect(game.getBoard("authoritative").players[PLAYER_ONE]?.canAddCardToInkwell).toBe(false);
  });
});

describe("cost reduction with a printed-cost floor (minCost)", () => {
  const firstBigActionDiscount = standIn("piece-maui", [
    {
      type: "static",
      condition: {
        type: "turn-metric",
        metric: "played-actions",
        minCost: 4,
        comparison: { operator: "eq", value: 0 },
      },
      effect: { type: "cost-reduction", amount: 1, cardType: "action", minCost: 4 },
    },
  ]);
  function action(id: string, cost: number) {
    return createMockAction({
      id,
      name: `Action ${id}`,
      cost,
      abilities: [
        { type: "action", effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" } },
      ],
    });
  }
  const three = action("piece-action-3", 3);
  const four = action("piece-action-4", 4);
  const five = action("piece-action-5", 5);

  it("an action below the floor pays full cost and is not counted by the metric", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [firstBigActionDiscount], hand: [three, four], inkwell: 6, deck: 5 },
      { deck: 5 },
    );
    expect(game.asPlayerOne().playCard(three)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(3);
    expect(game.asPlayerOne().playCard(four)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(6);
  });

  it("an action at the floor is discounted and counted", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [firstBigActionDiscount], hand: [four, five], inkwell: 8, deck: 5 },
      { deck: 5 },
    );
    expect(game.asPlayerOne().playCard(four)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(3);
    expect(game.asPlayerOne().playCard(five)).toBeSuccessfulCommand();
    expect(inkSpent(game)).toBe(8);
  });
});
