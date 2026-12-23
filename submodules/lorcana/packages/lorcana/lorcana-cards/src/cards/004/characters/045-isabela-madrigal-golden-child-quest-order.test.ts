import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { isabelaMadrigalGoldenChild } from "./045-isabela-madrigal-golden-child";

const otherCharacter = createMockCharacter({
  id: "isabela-stale-other-quester",
  name: "Other Quester",
  cost: 2,
  strength: 2,
  willpower: 3,
  lore: 1,
});

describe("Isabela Madrigal - Golden Child LADIES FIRST after another character quested", () => {
  it("gains 1 lore, not 4, when another character quested first this turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        { card: isabelaMadrigalGoldenChild, isDrying: false },
        { card: otherCharacter, isDrying: false },
      ],
      deck: 2,
    });

    expect(testEngine.asPlayerOne().quest(otherCharacter)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getLore("player_one")).toBe(1);

    expect(testEngine.asPlayerOne().getCard(isabelaMadrigalGoldenChild).lore).toBe(1);

    expect(testEngine.asPlayerOne().quest(isabelaMadrigalGoldenChild)).toBeSuccessfulCommand();
    // 1 (other) + 1 (Isabela, no LADIES FIRST bonus) = 2.
    expect(testEngine.asPlayerOne().getLore("player_one")).toBe(2);
  });
});
