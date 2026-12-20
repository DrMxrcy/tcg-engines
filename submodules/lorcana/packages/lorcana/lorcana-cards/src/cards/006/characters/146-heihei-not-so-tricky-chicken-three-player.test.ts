// "Exert chosen opposing item. It can't ready at the start of its next turn":
// the window is the next turn of the item's controller (CR 6.1.13), even when
// another opponent takes a turn first. Three players; player one chooses
// player three's item.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockItem } from "@tcg/lorcana-engine/testing";
import { heiheiNotsotrickyChicken } from "./146-heihei-not-so-tricky-chicken";

const third = "player_three";
const opposingItem = createMockItem({
  id: "heihei-3p-opposing-item",
  name: "Opposing Item",
  cost: 2,
});

function setup() {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [heiheiNotsotrickyChicken], inkwell: heiheiNotsotrickyChicken.cost, deck: 8 },
    { deck: 8 },
    { additionalPlayers: { [third]: { play: [opposingItem], deck: 8 } } },
  );
  const itemId = g.findCardInstanceId(opposingItem, "play", third);
  expect(g.asPlayerOne().playCard(heiheiNotsotrickyChicken)).toBeSuccessfulCommand();
  expect(
    g.asPlayerOne().resolvePendingByCard(heiheiNotsotrickyChicken, { targets: [itemId] }),
  ).toBeSuccessfulCommand();
  expect(g.isExerted(itemId)).toBe(true);
  return { g, itemId };
}

describe("Heihei - Not-So-Tricky Chicken - three players", () => {
  it("the chosen item stays exerted through its controller's next ready step, two seats away", () => {
    const { g, itemId } = setup();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(g.isExerted(itemId)).toBe(true);
    expect(g.hasRestriction(itemId, "cant-ready")).toBe(true);
  });

  it("the item readies at the start of its controller's following turn", () => {
    const { g, itemId } = setup();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(g.isExerted(itemId)).toBe(false);
  });
});
