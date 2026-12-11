import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO, createMockAction, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { propheticVision } from "../../013/actions/137-prophetic-vision";
import { weKnowTheWay } from "../../005/actions/061-we-know-the-way";
const revealedAction = createMockAction({ id: "zz-r3-action", name: "ZZ Rev Action", cost: 1 });
const chosen = createMockCharacter({ id: "zz-r3-chosen", name: "ZZ Same Name", cost: 1 });

describe("R3 declined optional play runs Otherwise", () => {
  it("Prophetic Vision: declining the free play leaves card, no lore swing", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [propheticVision], inkwell: propheticVision.cost, deck: [revealedAction] },
      { startingLore: { [PLAYER_ONE]: 0, [PLAYER_TWO]: 2 } });
    expect(g.asPlayerOne().playCard(propheticVision)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().resolveNextPending({ resolveOptional: false })).toBeSuccessfulCommand();
    // control: action not played
    expect(g.asPlayerOne().getCardZone(revealedAction)).toBe("deck");
    console.log("PV lore", g.asPlayerOne().getLore(PLAYER_ONE), g.asPlayerTwo().getLore(PLAYER_TWO), "deckIds", JSON.stringify(g.getCardInstanceIdsInZone("deck", PLAYER_ONE)));
    expect(g.asPlayerOne().getLore(PLAYER_ONE)).toBe(0);
    expect(g.asPlayerTwo().getLore(PLAYER_TWO)).toBe(2);
  });
  it("We Know the Way: declining the free play does not put the card in hand", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [weKnowTheWay], inkwell: weKnowTheWay.cost, discard: [chosen], deck: [chosen] });
    expect(g.asPlayerOne().playCard(weKnowTheWay, { targets: [chosen] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().resolveNextPending({ resolveOptional: false })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(weKnowTheWay)).toBe("discard");
    expect(g.asPlayerOne().getZonesCardCount(PLAYER_ONE).play).toBe(0);
    expect(g.asPlayerOne().getZonesCardCount(PLAYER_ONE).hand).toBe(0);
    expect(g.asPlayerOne().getZonesCardCount(PLAYER_ONE).deck).toBe(2); // chosen shuffled in + original top card
  });
});
