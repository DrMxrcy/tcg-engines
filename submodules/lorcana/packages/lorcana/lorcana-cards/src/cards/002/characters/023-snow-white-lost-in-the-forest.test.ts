import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { snowWhiteLostInTheForest } from "./023-snow-white-lost-in-the-forest";
import { gastonBaritoneBully } from "./008-gaston-baritone-bully";

// Willpower 5 so 3 damage is not lethal: playing a card runs the game-state
// check, which would banish a character whose damage equals its willpower.
const damagedCharacter = createMockCharacter({
  id: "snow-white-lost-in-the-forest-damaged",
  name: "Damaged Character",
  cost: 3,
  strength: 2,
  willpower: 5,
});

describe("Snow White - Lost in the Forest", () => {
  it("I WON'T HURT YOU - removes up to 2 damage from chosen character", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: damagedCharacter, damage: 3 }],
      hand: [{ card: snowWhiteLostInTheForest }],
      inkwell: Array.from({ length: 5 }).map(() => ({ card: gastonBaritoneBully })),
    });

    const damagedCharacterId = testEngine.findCardInstanceId(damagedCharacter, "play");

    expect(testEngine.asPlayerOne().playCard(snowWhiteLostInTheForest)).toBeSuccessfulCommand();

    expect(
      testEngine.asPlayerOne().resolvePendingByCard(snowWhiteLostInTheForest),
    ).toBeSuccessfulCommand();

    expect(
      testEngine.asPlayerOne().resolveNextPending({ targets: [damagedCharacterId] }),
    ).toBeSuccessfulCommand();

    const damaged = testEngine.asServer().getCard(damagedCharacterId);
    expect(damaged.damage).toBe(1); // 3 - 2 = 1
  });

  it("I WON'T HURT YOU - player may decline the optional effect", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: damagedCharacter, damage: 3 }],
      hand: [{ card: snowWhiteLostInTheForest }],
      inkwell: Array.from({ length: 5 }).map(() => ({ card: gastonBaritoneBully })),
    });

    const damagedCharacterId = testEngine.findCardInstanceId(damagedCharacter, "play");

    expect(testEngine.asPlayerOne().playCard(snowWhiteLostInTheForest)).toBeSuccessfulCommand();

    const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
    expect(bagEffect).toBeDefined();

    expect(
      testEngine
        .asPlayerOne()
        .resolvePendingByCard(snowWhiteLostInTheForest, { resolveOptional: false }),
    ).toBeSuccessfulCommand();

    // Damage is unchanged because the player declined the optional
    const damaged = testEngine.asServer().getCard(damagedCharacterId);
    expect(damaged.damage).toBe(3);
  });
});
