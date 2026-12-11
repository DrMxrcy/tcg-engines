import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import { yzmaTransformedKitten } from "../../007/characters/059-yzma-transformed-kitten";

const attacker = createMockCharacter({ id: "t5-attacker", name: "Attacker", cost: 3, strength: 3, willpower: 3 });
const h1 = createMockCharacter({ id: "t5-h1", name: "H1", cost: 1 });
const h2 = createMockCharacter({ id: "t5-h2", name: "H2", cost: 1 });
const oh = createMockCharacter({ id: "t5-oh", name: "OH", cost: 1 });
const drawer = createMockCharacter({
  id: "t5-drawer", name: "Drawer", cost: 2, strength: 1, willpower: 1,
  abilities: [{
    id: "t5-dr-1", name: "DRAW", type: "triggered", text: "Whenever one of your characters is banished, draw a card.",
    trigger: { event: "banish", on: "YOUR_CHARACTERS", timing: "whenever" },
    effect: { type: "draw", amount: 1, target: "CONTROLLER" },
  }],
} as any);

describe("T5 Yzma secondary condition at resolution", () => {
  it("checks 'if more cards in hand' when effect resolves (CR 6.2.4)", () => {
    // P1 hand 2, P2 hand 1 (+1 draw at turn start = 2): 2 > 2 false at trigger time.
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: yzmaTransformedKitten, exerted: true }, drawer], hand: [h1, h2], deck: 3 },
      { play: [attacker], hand: [oh], deck: 3 },
    );
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    const p2hand = e.getCardInstanceIdsInZone("hand", "player_two").length;
    expect(e.getCardInstanceIdsInZone("hand", PLAYER_ONE).length).toBe(2);
    expect(p2hand).toBe(2);
    expect(e.asPlayerTwo().challenge(attacker, yzmaTransformedKitten)).toBeSuccessfulCommand();
    console.log("BAG5", JSON.stringify(e.asPlayerOne().getBagEffects().map((b: any) => b.payload?.abilityName)));
    // control: Drawer's trigger is in the bag
    expect(e.asPlayerOne().getBagEffects().some((b: any) => b.payload?.abilityName === "DRAW")).toBe(true);
    expect(e.asPlayerOne().resolvePendingByCard(drawer)).toBeSuccessfulCommand();
    // control: P1 drew, hand is now 3 > 2
    expect(e.getCardInstanceIdsInZone("hand", PLAYER_ONE).length).toBe(3);
    // rule: Yzma's ability should now be in the bag and resolve (condition true at resolution)
    expect(e.asPlayerOne().getBagCount()).toBe(1);
    expect(e.asPlayerOne().resolvePendingByCard(yzmaTransformedKitten, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(yzmaTransformedKitten)).toBe("hand");
  });
});
