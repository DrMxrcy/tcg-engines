// REPRO (reviewer r4): the move-registry cache (runtime-moves/rules/move-registry-cache.ts)
// is keyed only by G.staticEffectsVersion + matchID, but quest.ts changes
// G.turnMetadata.charactersQuesting AFTER the registry for that version was built
// (isPlayerBlockedFromGainingLore -> getOrBuildMoveRegistry runs between the exert
// bump and the push). The stale registry still carries Isabela's LADIES FIRST +3 {L}.
//
// Place in: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/004/characters/
// Run (from submodules/lorcana):
//   bun test --cwd packages/lorcana/lorcana-cards src/cards/004/characters/zz-r4-isabela-stale-move-registry.test.ts
// Bug proven when the last expectation fails with "Expected: 2, Received: 5".
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { isabelaMadrigalGoldenChild } from "./045-isabela-madrigal-golden-child";

const otherCharacter = createMockCharacter({
  id: "r4-isabela-other-quester",
  name: "R4 Other Quester",
  cost: 2,
  strength: 2,
  willpower: 3,
  lore: 1,
});

describe("r4: Isabela Madrigal - Golden Child quests for stale lore", () => {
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

    // The projection (fork's committed-state cache) is right: printed 1 lore.
    expect(testEngine.asPlayerOne().getCard(isabelaMadrigalGoldenChild).lore).toBe(1);

    expect(testEngine.asPlayerOne().quest(isabelaMadrigalGoldenChild)).toBeSuccessfulCommand();
    // 1 (other) + 1 (Isabela, no LADIES FIRST bonus) = 2. Stale registry gives 1 + 4 = 5.
    expect(testEngine.asPlayerOne().getLore("player_one")).toBe(2);
  });
});
