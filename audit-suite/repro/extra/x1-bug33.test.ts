import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { absorbingBloom } from "../../013/items/206-absorbing-bloom";
import { chiefSeasonedTracker } from "../../011/characters/179-chief-seasoned-tracker";

// CR 4.4.3/4.4.4: once the total cost is paid the ability is activated and its effect resolves.
// CR 6.7.2.1: a secondary "if" condition is checked as the effect resolves; false => "resolves with no effect".
const attacker = createMockCharacter({ id: "x1-att", name: "X1 Attacker", cost: 2, strength: 5, willpower: 5 });
const victim = createMockCharacter({ id: "x1-vic", name: "X1 Victim", cost: 2, strength: 1, willpower: 1 });
const handFiller = createMockCharacter({ id: "x1-hand", name: "X1 Hand", cost: 9 });

const hand = (t: any) => t.getCardInstanceIdsInZone("hand", "player_one").length;

describe("BUG-33 Absorbing Bloom (item) activated with false condition", () => {
  it("CONTROL: condition true (character banished in a challenge) -> activates and draws", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [absorbingBloom, { card: attacker, isDrying: false }], inkwell: 2, deck: 4, hand: [handFiller] },
      { play: [{ card: victim, exerted: true }], deck: 4 },
    );
    expect(t.asPlayerOne().challenge(attacker, victim)).toBeSuccessfulCommand();
    expect(t.asPlayerTwo().getCardZone(victim)).toBe("discard");
    const h = hand(t);
    expect(t.asPlayerOne().activateAbility(absorbingBloom, { abilityIndex: 0 })).toBeSuccessfulCommand();
    expect(hand(t)).toBe(h + 1);
  });

  it("condition false: ability is usable, ink + exert paid, effect does nothing", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [absorbingBloom], inkwell: 2, deck: 4, hand: [handFiller] },
      { deck: 4 },
    );
    // control: setup is real
    expect(t.getAvailableInk?.(PLAYER_ONE) ?? t.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(2);
    expect(t.asPlayerOne().isExerted(absorbingBloom)).toBe(false);
    const h = hand(t);
    const res = t.asPlayerOne().activateAbility(absorbingBloom, { abilityIndex: 0 });
    expect(res).toBeSuccessfulCommand();
    expect(t.asPlayerOne().isExerted(absorbingBloom)).toBe(true);
    expect(t.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(1);
    expect(hand(t)).toBe(h);
  });
});

describe("BUG-33 Chief - Seasoned Tracker (character) activated with false condition", () => {
  it("CONTROL: opposing character banished in a challenge -> activates and draws", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: chiefSeasonedTracker, isDrying: false }, { card: attacker, isDrying: false }], deck: 4, hand: [handFiller] },
      { play: [{ card: victim, exerted: true }], deck: 4 },
    );
    expect(t.asPlayerOne().challenge(attacker, victim)).toBeSuccessfulCommand();
    const h = hand(t);
    expect(t.asPlayerOne().activateAbility(chiefSeasonedTracker, { abilityIndex: 0 })).toBeSuccessfulCommand();
    expect(hand(t)).toBe(h + 1);
  });

  it("condition false: ability is usable, exert paid, effect does nothing", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: chiefSeasonedTracker, isDrying: false }], deck: 4, hand: [handFiller] },
      { deck: 4 },
    );
    expect(t.asPlayerOne().isExerted(chiefSeasonedTracker)).toBe(false);
    const h = hand(t);
    const res = t.asPlayerOne().activateAbility(chiefSeasonedTracker, { abilityIndex: 0 });
    expect(res).toBeSuccessfulCommand();
    expect(t.asPlayerOne().isExerted(chiefSeasonedTracker)).toBe(true);
    expect(hand(t)).toBe(h);
  });
});
