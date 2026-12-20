import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { rhinoPowerHamster } from "./030-rhino-power-hamster";

// Handoff 3 item 10. EPIC BALL OF AWESOME: "While this character has no damage, he
// gains Resist +2." Applies to challenge damage (CR 8.8.1, CR 4.6.6.1).
const attacker = createMockCharacter({
  id: "rhino-resist-attacker",
  name: "Attacker",
  cost: 3,
  strength: 3,
  willpower: 9,
});

describe("Rhino - Power Hamster - conditional Resist in a challenge", () => {
  it("undamaged Rhino takes 1 from a 3-strength attacker when challenged", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: attacker, isDrying: false }], deck: 3 },
      { play: [{ card: rhinoPowerHamster, exerted: true }], deck: 3 },
    );
    expect(g.asPlayerOne().challenge(attacker, rhinoPowerHamster)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getDamage(rhinoPowerHamster)).toBe(1);
  });

  it("undamaged Rhino takes 1 from a 3-strength defender when it challenges", () => {
    const defender = createMockCharacter({
      id: "rhino-resist-defender",
      name: "Defender",
      cost: 3,
      strength: 3,
      willpower: 9,
    });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: rhinoPowerHamster, isDrying: false }], deck: 3 },
      { play: [{ card: defender, exerted: true }], deck: 3 },
    );
    expect(g.asPlayerOne().challenge(rhinoPowerHamster, defender)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getDamage(rhinoPowerHamster)).toBe(1);
  });

  it("damaged Rhino has no Resist and takes the full damage", () => {
    const weakAttacker = createMockCharacter({
      id: "rhino-resist-weak-attacker",
      name: "Weak Attacker",
      cost: 1,
      strength: 1,
      willpower: 9,
    });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: weakAttacker, isDrying: false }], deck: 3 },
      { play: [{ card: rhinoPowerHamster, exerted: true, damage: 1 }], deck: 3 },
    );
    expect(g.asPlayerOne().challenge(weakAttacker, rhinoPowerHamster)).toBeSuccessfulCommand();
    // 1 existing + 1 unreduced (Resist +2 would have reduced it to 0).
    expect(g.asPlayerTwo().getDamage(rhinoPowerHamster)).toBe(2);
  });
});
