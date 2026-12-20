// CR 1.3.5.2: "each opponent chooses and discards a card" asks every opponent,
// active player first then turn order (CR 6.7.6); each discards their own pick.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { mickeyMouseSnowboardAce } from "./091-mickey-mouse-snowboard-ace";

const third = "player_three";
const card = createMockCharacter({ id: "mickey-sa-3p-card", name: "Hand Card", cost: 1 });

describe("Mickey Mouse - Snowboard Ace - three players", () => {
  it("SLIPPERY SLOPE makes each opponent discard a card of their choice", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [mickeyMouseSnowboardAce], inkwell: mickeyMouseSnowboardAce.cost, deck: 4 },
      { hand: [card, card], deck: 4 },
      { additionalPlayers: { [third]: { hand: [card, card], deck: 4 } } },
    );

    expect(g.asPlayerOne().playCard(mickeyMouseSnowboardAce)).toBeSuccessfulCommand();
    if (g.asPlayerOne().getBagCount() > 0) {
      expect(g.asPlayerOne().resolvePendingByCard(mickeyMouseSnowboardAce)).toBeSuccessfulCommand();
    }

    const twoHand = g.getCardInstanceIdsInZone("hand", "player_two");
    expect(g.asPlayerTwo().resolveNextPending({ targets: [twoHand[0]!] })).toBeSuccessfulCommand();
    const threeHand = g.getCardInstanceIdsInZone("hand", third);
    expect(
      g.asLorcanaPlayer(third).resolveNextPending({ targets: [threeHand[0]!] }),
    ).toBeSuccessfulCommand();

    expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(1);
    expect(g.getCardInstanceIdsInZone("hand", third)).toHaveLength(1);
    expect(g.getCardInstanceIdsInZone("discard", "player_two")).toEqual([twoHand[0]!]);
    expect(g.getCardInstanceIdsInZone("discard", third)).toEqual([threeHand[0]!]);
  });
});
