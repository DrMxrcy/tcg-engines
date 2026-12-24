import { describe, expect, it } from "bun:test";
import { createMockCharacter, LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { mrBigShrewdTycoon } from "./006/characters/174-mr-big-shrewd-tycoon";

const bodyguard = { type: "keyword", keyword: "Bodyguard" };
const guardedMrBig = {
  ...mrBigShrewdTycoon,
  id: "guarded-mr-big",
  abilities: [...(mrBigShrewdTycoon.abilities ?? []), bodyguard],
} as typeof mrBigShrewdTycoon;
const plainGuard = createMockCharacter({
  id: "plain-guard",
  name: "Plain Guard",
  cost: 2,
  willpower: 9,
  abilities: [bodyguard] as never,
});
const strong = createMockCharacter({ id: "strong-attacker", name: "Strong", cost: 2, strength: 3 });
const weak = createMockCharacter({ id: "weak-attacker", name: "Weak", cost: 2, strength: 1 });
const other = createMockCharacter({ id: "guarded-other", name: "Other", cost: 2, willpower: 9 });

// Plan 303, CR 8.3.3: the Bodyguard must be challenged "if able", by this attacker.
describe("a Bodyguard that can't be challenged by some characters", () => {
  const setup = (guards: (typeof plainGuard | typeof guardedMrBig)[]) =>
    LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [
          { card: strong, isDrying: false },
          { card: weak, isDrying: false },
        ],
        deck: 2,
      },
      { play: [...guards, other].map((card) => ({ card, exerted: true })), deck: 2 },
    );

  it("protects the others only from characters that can challenge it", () => {
    const one = setup([guardedMrBig]).asPlayerOne();
    expect(one.challenge(weak, other).success).toBe(false);
    expect(one.challenge(strong, guardedMrBig).success).toBe(false);
    expect(one.challenge(strong, other)).toBeSuccessfulCommand();
    expect(one.challenge(weak, guardedMrBig)).toBeSuccessfulCommand();
  });

  it("another Bodyguard next to it still protects", () => {
    const one = setup([guardedMrBig, plainGuard]).asPlayerOne();
    expect(one.challenge(strong, other).success).toBe(false);
    expect(one.challenge(weak, other).success).toBe(false);
    expect(one.challenge(strong, plainGuard)).toBeSuccessfulCommand();
  });
});
