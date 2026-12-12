import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "../../../testing";

// CR 7.7.4.2 / 7.7.4.5: when the bag is checked, the active player resolves their
// triggered abilities first; once the bag is empty, the game continues with the
// active player. A defender's "whenever challenged" trigger resolving during the
// declaration step must not leave the defender first in the after-challenge bag.

const drawOnBanish = (id: string) => ({
  id,
  name: "ON BANISH",
  type: "triggered" as const,
  text: "When this character is banished, you may draw a card.",
  trigger: { event: "banish" as const, on: "SELF" as const, timing: "when" as const },
  effect: {
    type: "optional" as const,
    chooser: "CONTROLLER" as const,
    effect: { type: "draw" as const, amount: 1, target: "CONTROLLER" as const },
  },
});

const drawOnChallenged = (id: string) => ({
  id,
  name: "ON CHALLENGED",
  type: "triggered" as const,
  text: "Whenever this character is challenged, you may draw a card.",
  trigger: { event: "challenged" as const, on: "SELF" as const, timing: "whenever" as const },
  effect: {
    type: "optional" as const,
    chooser: "CONTROLLER" as const,
    effect: { type: "draw" as const, amount: 1, target: "CONTROLLER" as const },
  },
});

const attacker = createMockCharacter({
  id: "after-challenge-bag-attacker",
  name: "Bag Order Attacker",
  cost: 3,
  strength: 3,
  willpower: 3,
  abilities: [drawOnBanish("after-challenge-bag-attacker-1")],
} as Parameters<typeof createMockCharacter>[0]);

const defenderWithChallengedTrigger = createMockCharacter({
  id: "after-challenge-bag-defender-challenged",
  name: "Bag Order Defender With Challenged",
  cost: 3,
  strength: 3,
  willpower: 3,
  abilities: [
    drawOnChallenged("after-challenge-bag-defender-challenged-0"),
    drawOnBanish("after-challenge-bag-defender-challenged-1"),
  ],
} as Parameters<typeof createMockCharacter>[0]);

const plainDefender = createMockCharacter({
  id: "after-challenge-bag-defender-plain",
  name: "Bag Order Plain Defender",
  cost: 3,
  strength: 3,
  willpower: 3,
  abilities: [drawOnBanish("after-challenge-bag-defender-plain-1")],
} as Parameters<typeof createMockCharacter>[0]);

const drawOnChallenge = (id: string) => ({
  id,
  name: "ON CHALLENGE",
  type: "triggered" as const,
  text: "Whenever this character challenges another character, you may draw a card.",
  trigger: { event: "challenge" as const, on: "SELF" as const, timing: "whenever" as const },
  effect: {
    type: "optional" as const,
    chooser: "CONTROLLER" as const,
    effect: { type: "draw" as const, amount: 1, target: "CONTROLLER" as const },
  },
});

const challengingAttacker = createMockCharacter({
  id: "after-challenge-bag-challenging-attacker",
  name: "Bag Order Challenging Attacker",
  cost: 3,
  strength: 3,
  willpower: 3,
  abilities: [
    drawOnChallenge("after-challenge-bag-challenging-attacker-0"),
    drawOnBanish("after-challenge-bag-challenging-attacker-1"),
  ],
} as Parameters<typeof createMockCharacter>[0]);

const auraDefender = createMockCharacter({
  id: "after-challenge-bag-aura-defender",
  name: "Bag Order Aura Defender",
  cost: 3,
  strength: 3,
  willpower: 3,
  abilities: [
    {
      id: "after-challenge-bag-aura-defender-aura",
      text: "Your other characters get +2 {W}.",
      type: "static" as const,
      effect: {
        type: "modify-stat" as const,
        stat: "willpower" as const,
        modifier: 2,
        target: "YOUR_OTHER_CHARACTERS" as const,
      },
    },
    drawOnChallenged("after-challenge-bag-aura-defender-0"),
    drawOnBanish("after-challenge-bag-aura-defender-1"),
  ],
} as Parameters<typeof createMockCharacter>[0]);

const proppedAlly = createMockCharacter({
  id: "after-challenge-bag-propped-ally",
  name: "Bag Order Propped Ally",
  cost: 1,
  strength: 1,
  willpower: 1,
  abilities: [drawOnBanish("after-challenge-bag-propped-ally-1")],
} as Parameters<typeof createMockCharacter>[0]);

const targetingDefender = createMockCharacter({
  id: "after-challenge-bag-targeting-defender",
  name: "Bag Order Targeting Defender",
  cost: 3,
  strength: 3,
  willpower: 3,
  abilities: [
    {
      id: "after-challenge-bag-targeting-defender-0",
      name: "ON CHALLENGED",
      type: "triggered" as const,
      text: "Whenever this character is challenged, you may deal 1 damage to chosen character.",
      trigger: { event: "challenged" as const, on: "SELF" as const, timing: "whenever" as const },
      effect: {
        type: "optional" as const,
        chooser: "CONTROLLER" as const,
        effect: { type: "deal-damage" as const, amount: 1, target: "CHOSEN_CHARACTER" as const },
      },
    },
    drawOnBanish("after-challenge-bag-targeting-defender-1"),
  ],
} as Parameters<typeof createMockCharacter>[0]);

const sturdyBystander = createMockCharacter({
  id: "after-challenge-bag-bystander",
  name: "Bag Order Bystander",
  cost: 5,
  strength: 1,
  willpower: 6,
} as Parameters<typeof createMockCharacter>[0]);

function setup(defender: typeof plainDefender) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [attacker], deck: 5 },
    { play: [{ card: defender, exerted: true }], deck: 5 },
  );
}

describe("after-challenge bag order (CR 7.7.4.2)", () => {
  it("control: without a 'challenged' trigger the active player resolves first", () => {
    const engine = setup(plainDefender);
    expect(engine.asPlayerOne().challenge(attacker, plainDefender)).toBeSuccessfulCommand();

    expect(engine.asPlayerOne().getCardZone(attacker)).toBe("discard");
    expect(engine.asPlayerTwo().getCardZone(plainDefender)).toBe("discard");
    expect(engine.asPlayerOne().getBagCount()).toBe(2);
    expect(engine.getActivePlayer()).toBe(PLAYER_ONE);

    expect(engine.asPlayerTwo().resolvePendingByCard(plainDefender)).not.toBeSuccessfulCommand();
    expect(engine.asPlayerOne().resolvePendingByCard(attacker)).toBeSuccessfulCommand();
  });

  it("after the defender resolved its 'challenged' trigger, the active player still resolves first", () => {
    const engine = setup(defenderWithChallengedTrigger);
    expect(
      engine.asPlayerOne().challenge(attacker, defenderWithChallengedTrigger),
    ).toBeSuccessfulCommand();

    // Declaration step: only the defender's trigger is in the bag.
    expect(engine.asPlayerOne().getBagCount()).toBe(1);
    expect(
      engine
        .asPlayerTwo()
        .resolvePendingByCard(defenderWithChallengedTrigger, { resolveOptional: true }),
    ).toBeSuccessfulCommand();

    // Challenge damage happened: both banished, both banish triggers in the bag.
    expect(engine.asPlayerOne().getCardZone(attacker)).toBe("discard");
    expect(engine.asPlayerTwo().getCardZone(defenderWithChallengedTrigger)).toBe("discard");
    expect(engine.asPlayerOne().getBagCount()).toBe(2);
    expect(engine.getActivePlayer()).toBe(PLAYER_ONE);

    expect(
      engine.asPlayerTwo().resolvePendingByCard(defenderWithChallengedTrigger),
    ).not.toBeSuccessfulCommand();
    expect(engine.asPlayerOne().resolvePendingByCard(attacker)).toBeSuccessfulCommand();

    // The bag then passes to the opponent (CR 7.7.4.4).
    expect(engine.getActivePlayer()).toBe(PLAYER_TWO);
    expect(
      engine.asPlayerTwo().resolvePendingByCard(defenderWithChallengedTrigger),
    ).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().getBagCount()).toBe(0);
    expect(engine.getActivePlayer()).toBe(PLAYER_ONE);
  });

  it("the active player resolves first when the lethal-damage sweep already filled the bag", () => {
    // The defender's aura keeps a damaged ally alive; banishing the defender in the
    // challenge makes the state check banish the ally during challenge damage.
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [attacker], deck: 5 },
      {
        play: [
          { card: auraDefender, exerted: true },
          { card: proppedAlly, damage: 2 },
        ],
        deck: 5,
      },
    );
    expect(engine.asPlayerOne().challenge(attacker, auraDefender)).toBeSuccessfulCommand();
    expect(
      engine.asPlayerTwo().resolvePendingByCard(auraDefender, { resolveOptional: true }),
    ).toBeSuccessfulCommand();

    expect(engine.asPlayerOne().getCardZone(attacker)).toBe("discard");
    expect(engine.asPlayerTwo().getCardZone(auraDefender)).toBe("discard");
    expect(engine.asPlayerTwo().getCardZone(proppedAlly)).toBe("discard");
    expect(engine.asPlayerOne().getBagCount()).toBe(3);
    expect(engine.getActivePlayer()).toBe(PLAYER_ONE);

    expect(engine.asPlayerTwo().resolvePendingByCard(auraDefender)).not.toBeSuccessfulCommand();
    expect(engine.asPlayerOne().resolvePendingByCard(attacker)).toBeSuccessfulCommand();
    expect(engine.getActivePlayer()).toBe(PLAYER_TWO);
  });

  it("the active player resolves first after the defender's trigger finished through a target choice", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [attacker, sturdyBystander], deck: 5 },
      { play: [{ card: targetingDefender, exerted: true }], deck: 5 },
    );
    expect(engine.asPlayerOne().challenge(attacker, targetingDefender)).toBeSuccessfulCommand();

    // Accepting without a target suspends the bag item into a pending target choice,
    // which the defender then finishes with resolveEffect.
    expect(
      engine.asPlayerTwo().resolvePendingByCard(targetingDefender, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(engine.asPlayerTwo().getPendingEffects()).toHaveLength(1);
    expect(
      engine.asPlayerTwo().resolvePendingByCard(targetingDefender, {
        targets: [sturdyBystander],
      }),
    ).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().getCard(sturdyBystander).damage).toBe(1);

    expect(engine.asPlayerOne().getCardZone(attacker)).toBe("discard");
    expect(engine.asPlayerTwo().getCardZone(targetingDefender)).toBe("discard");
    expect(engine.asPlayerOne().getBagCount()).toBe(2);
    expect(engine.getActivePlayer()).toBe(PLAYER_ONE);

    expect(
      engine.asPlayerTwo().resolvePendingByCard(targetingDefender),
    ).not.toBeSuccessfulCommand();
    expect(engine.asPlayerOne().resolvePendingByCard(attacker)).toBeSuccessfulCommand();
  });

  it("the active player resolves first when both players had declaration triggers", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [challengingAttacker], deck: 5 },
      { play: [{ card: defenderWithChallengedTrigger, exerted: true }], deck: 5 },
    );
    expect(
      engine.asPlayerOne().challenge(challengingAttacker, defenderWithChallengedTrigger),
    ).toBeSuccessfulCommand();

    // Declaration step: active player first, then the bag passes to the defender.
    expect(engine.asPlayerOne().getBagCount()).toBe(2);
    expect(
      engine
        .asPlayerTwo()
        .resolvePendingByCard(defenderWithChallengedTrigger, { resolveOptional: true }),
    ).not.toBeSuccessfulCommand();
    expect(
      engine.asPlayerOne().resolvePendingByCard(challengingAttacker, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(
      engine
        .asPlayerTwo()
        .resolvePendingByCard(defenderWithChallengedTrigger, { resolveOptional: true }),
    ).toBeSuccessfulCommand();

    expect(engine.asPlayerOne().getCardZone(challengingAttacker)).toBe("discard");
    expect(engine.asPlayerTwo().getCardZone(defenderWithChallengedTrigger)).toBe("discard");
    expect(engine.asPlayerOne().getBagCount()).toBe(2);
    expect(engine.getActivePlayer()).toBe(PLAYER_ONE);

    expect(
      engine.asPlayerTwo().resolvePendingByCard(defenderWithChallengedTrigger),
    ).not.toBeSuccessfulCommand();
    expect(engine.asPlayerOne().resolvePendingByCard(challengingAttacker)).toBeSuccessfulCommand();
  });
});
