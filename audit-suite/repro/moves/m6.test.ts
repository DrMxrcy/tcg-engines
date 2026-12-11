import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { mrBigShrewdTycoon } from "../../006/characters/174-mr-big-shrewd-tycoon";
import { hesGotASword } from "../../001/actions/132-hes-got-a-sword";

const weak = createMockCharacter({ id: "m6-weak", name: "M6 Weak", cost: 1, strength: 1, willpower: 5 });
const strong = createMockCharacter({ id: "m6-strong", name: "M6 Strong", cost: 1, strength: 2, willpower: 5 });

describe("M6 Mr. Big uses current strength", () => {
  it("1-printed-strength attacker buffed to 3 cannot challenge Mr. Big", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [hesGotASword], inkwell: hesGotASword.cost,
      play: [weak, strong], deck: 3,
    }, { play: [{ card: mrBigShrewdTycoon, exerted: true }], deck: 3 });
    expect(t.asPlayerOne().canChallenge(weak, mrBigShrewdTycoon)).toBe(true); // control: 1 S can challenge
    expect(t.asPlayerOne().canChallenge(strong, mrBigShrewdTycoon)).toBe(false); // control: 2 S cannot
    expect(t.asPlayerOne().playCard(hesGotASword, { targets: [weak] })).toBeSuccessfulCommand();
    expect(t.asPlayerOne().getCardStrength(weak)).toBe(3); // control: buff applied
    expect(t.asPlayerOne().canChallenge(weak, mrBigShrewdTycoon)).toBe(false); // rule
  });
});
