import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";

const drawOnBanish = (id: string) => ({
  id, name: "ON BANISH", type: "triggered", text: "When banished, draw a card.",
  trigger: { event: "banish", on: "SELF", timing: "when" },
  effect: { type: "optional", chooser: "CONTROLLER", effect: { type: "draw", amount: 1, target: "CONTROLLER" } },
});
const drawOnChallenged = (id: string) => ({
  id, name: "ON CHALLENGED", type: "triggered", text: "Whenever this character is challenged, draw a card.",
  trigger: { event: "challenged", on: "SELF", timing: "whenever" },
  effect: { type: "optional", chooser: "CONTROLLER", effect: { type: "draw", amount: 1, target: "CONTROLLER" } },
});
const A = createMockCharacter({ id: "t1-a", name: "Attacker", cost: 3, strength: 3, willpower: 3, abilities: [drawOnBanish("t1-a-1")] } as any);
const DplusC = createMockCharacter({ id: "t1-d1", name: "Defender With Challenged", cost: 3, strength: 3, willpower: 3, abilities: [drawOnChallenged("t1-d-0"), drawOnBanish("t1-d-1")] } as any);
const Dplain = createMockCharacter({ id: "t1-d2", name: "Defender Plain", cost: 3, strength: 3, willpower: 3, abilities: [drawOnBanish("t1-d-2")] } as any);

function setup(def: typeof DplusC) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [A], deck: 5 },
    { play: [{ card: def, exerted: true }], deck: 5 },
  );
}
const names = (e: any, who: "asPlayerOne" | "asPlayerTwo") => e[who]().getBagEffects().map((b: any) => [b.controllerId, b.payload?.abilityName]);

describe("T1 after-challenge bag order", () => {
  it("control: no 'challenged' trigger -> active player (P1) resolves first", () => {
    const e = setup(Dplain);
    expect(e.asPlayerOne().challenge(A, Dplain)).toBeSuccessfulCommand();
    console.log("BAG1-ctl", JSON.stringify(names(e, "asPlayerOne")), JSON.stringify(names(e, "asPlayerTwo")), e.asPlayerOne().getBagCount(), e.asPlayerTwo().getBagCount());
    expect(e.asPlayerOne().getCardZone(A)).toBe("discard");
    expect(e.asPlayerTwo().getCardZone(Dplain)).toBe("discard");
    
    expect(e.asPlayerOne().getBagCount()).toBe(2);
    // P2 may not go first
    expect(e.asPlayerTwo().resolvePendingByCard(Dplain)).not.toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(A)).toBeSuccessfulCommand();
  });
  it("after defender resolved a 'challenged' trigger, active player (P1) still resolves first", () => {
    const e = setup(DplusC);
    expect(e.asPlayerOne().challenge(A, DplusC)).toBeSuccessfulCommand();
    console.log("BAG1-0", JSON.stringify(names(e, "asPlayerOne")));
    expect(e.asPlayerTwo().resolvePendingByCard(DplusC, { resolveOptional: true })).toBeSuccessfulCommand();
    // control: challenge completed, both banished, both banish triggers in bag
    expect(e.asPlayerOne().getCardZone(A)).toBe("discard");
    expect(e.asPlayerTwo().getCardZone(DplusC)).toBe("discard");
    console.log("BAG1-1", JSON.stringify(names(e, "asPlayerOne")), JSON.stringify(names(e, "asPlayerTwo")), e.asPlayerOne().getBagCount(), e.asPlayerTwo().getBagCount());
    
    expect(e.asPlayerOne().getBagCount()).toBe(2);
    // rule (CR 7.7.4.2): active player's trigger resolves first; P2 must be rejected
    expect(e.asPlayerTwo().resolvePendingByCard(DplusC)).not.toBeSuccessfulCommand();
    expect(e.asPlayerOne().resolvePendingByCard(A)).toBeSuccessfulCommand();
  });
});
