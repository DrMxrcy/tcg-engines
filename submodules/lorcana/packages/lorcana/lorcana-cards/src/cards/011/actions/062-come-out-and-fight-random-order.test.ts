import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { comeOutAndFight } from "./062-come-out-and-fight";

const host = createMockCharacter({ id: "come-out-order-host", name: "Host", cost: 1 });
const underCards = Array.from({ length: 7 }, (_, index) =>
  createMockCharacter({ id: `come-out-order-${index}`, name: `Under ${index}`, cost: 1 }),
);
const drawn = createMockCharacter({ id: "come-out-order-drawn", name: "Drawn", cost: 1 });

function deckOrderAfterPlaying(seed: string): (string | undefined)[] {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
    {
      hand: [comeOutAndFight],
      inkwell: comeOutAndFight.cost,
      play: [host],
      deck: [...underCards, drawn],
    },
    {},
    { seed },
  );
  for (const card of underCards) {
    testEngine.putCardUnder(host, card);
  }
  expect(
    testEngine.asPlayerOne().playCard(comeOutAndFight, { targets: [host] }),
  ).toBeSuccessfulCommand();

  const server = testEngine.getServerEngine();
  const deck = testEngine.getServerState().ctx.zones.private.zoneCards[`deck:${PLAYER_ONE}`] ?? [];
  return deck.map((id) => server.getCardDefinitionByInstanceId(id as never)?.name);
}

describe("Come Out and Fight! - random order", () => {
  it("puts the cards on the bottom in the same order for the same match seed", () => {
    const first = deckOrderAfterPlaying("come-out-seed");
    expect(first).toHaveLength(underCards.length);
    expect(deckOrderAfterPlaying("come-out-seed")).toEqual(first);
  });

  it("orders the cards differently for different match seeds", () => {
    const orders = ["a", "b", "c", "d"].map((seed) => deckOrderAfterPlaying(seed).join());
    expect(new Set(orders).size).toBeGreaterThan(1);
  });
});
