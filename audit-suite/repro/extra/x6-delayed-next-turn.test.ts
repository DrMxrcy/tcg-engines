import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, createMockCharacter } from "@tcg/lorcana-engine/testing";

// CR 6.2.7.2: a delayed triggered ability resolves at the moment named in its condition.
// "At the start of YOUR next turn" created during the OPPONENT's turn fires at the start of my very next turn (CR 3.2.1.3).
const delayedGain = {
  type: "create-triggered-ability",
  lifecycle: { kind: "delayed", timing: "start-of-next-turn" },
  ability: { trigger: { event: "start-turn", on: "CONTROLLER", timing: "at" }, effect: { type: "gain-lore", amount: 2, target: "CONTROLLER" } },
} as const;

const ownTurnMaker = createMockCharacter({
  id: "x6-own", name: "X6 Own", cost: 1, lore: 0, willpower: 9,
  abilities: [{ id: "x6-own-a", type: "triggered", trigger: { event: "quest", on: "SELF", timing: "whenever" }, effect: delayedGain }],
});
const oppTurnMaker = createMockCharacter({
  id: "x6-opp", name: "X6 Opp", cost: 1, lore: 0, willpower: 9,
  abilities: [{ id: "x6-opp-a", type: "triggered", trigger: { event: "challenged", on: "SELF", timing: "whenever" }, effect: delayedGain }],
});
const attacker = createMockCharacter({ id: "x6-att", name: "X6 Attacker", cost: 1, strength: 1, willpower: 9 });

describe("Delayed 'at the start of your next turn' effect", () => {
  it("CONTROL: created on my own turn, fires at the start of my next turn", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: ownTurnMaker, isDrying: false }], deck: 5 },
      { deck: 5 },
    );
    expect(t.asPlayerOne().quest(ownTurnMaker)).toBeSuccessfulCommand();
    t.asPlayerOne().resolveAllBagEffects();
    expect(t.getLore(PLAYER_ONE)).toBe(0);
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(t.getLore(PLAYER_ONE)).toBe(0);
    expect(t.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(t.getActivePlayer()).toBe(PLAYER_ONE);
    t.asPlayerOne().resolveAllBagEffects();
    expect(t.getLore(PLAYER_ONE)).toBe(2);
  });

  it("created on the OPPONENT's turn, fires at the start of my very next turn", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: oppTurnMaker, exerted: true }], deck: 5 },
      { play: [{ card: attacker, isDrying: false }], deck: 5 },
    );
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(t.asPlayerTwo().challenge(attacker, oppTurnMaker)).toBeSuccessfulCommand();
    expect(t.asPlayerOne().getCardZone(oppTurnMaker)).toBe("play"); // control: challenged, survived
    t.asPlayerOne().resolveAllBagEffects();
    expect(t.getLore(PLAYER_ONE)).toBe(0);
    expect(t.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(t.getActivePlayer()).toBe(PLAYER_ONE);
    t.asPlayerOne().resolveAllBagEffects();
    expect(t.getLore(PLAYER_ONE)).toBe(2);
  });
  it("DIAGNOSTIC: the opponent-turn effect is registered (it fires, but a full round late)", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: oppTurnMaker, exerted: true }], deck: 8 },
      { play: [{ card: attacker, isDrying: false }], deck: 8 },
    );
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(t.asPlayerTwo().challenge(attacker, oppTurnMaker)).toBeSuccessfulCommand();
    t.asPlayerOne().resolveAllBagEffects();
    expect(t.asPlayerTwo().passTurn()).toBeSuccessfulCommand(); // my next turn starts: should have fired
    t.asPlayerOne().resolveAllBagEffects();
    const afterNextTurnStart = t.getLore(PLAYER_ONE);
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(t.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    t.asPlayerOne().resolveAllBagEffects();
    expect({ afterNextTurnStart, afterTurnAfter: t.getLore(PLAYER_ONE) }).toEqual({ afterNextTurnStart: 2, afterTurnAfter: 2 });
  });
});
