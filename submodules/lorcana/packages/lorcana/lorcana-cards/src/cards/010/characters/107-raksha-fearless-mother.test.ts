import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { duckburgFunsosFunzone } from "../../010/locations/034-duckburg-funsos-funzone";
import { rakshaFearlessMother } from "./107-raksha-fearless-mother";

const firstOutpost = createMockLocation({
  id: "raksha-first-outpost",
  name: "First Outpost",
  cost: 1,
  moveCost: 3,
});

const secondOutpost = createMockLocation({
  id: "raksha-second-outpost",
  name: "Second Outpost",
  cost: 1,
  moveCost: 3,
});

const exertedInk = (testEngine: LorcanaMultiplayerTestEngine) =>
  testEngine
    .getCardInstanceIdsInZone("inkwell", "player_one")
    .filter((cardId) => testEngine.isExertedByInstance(cardId)).length;

describe("Raksha - Fearless Mother", () => {
  it("ON PATROL: may pay 1 less to move this character to a location", () => {
    // duckburgFunsosFunzone has moveCost: 2, so with 1 ink (moveCost - 1), Raksha can move
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [rakshaFearlessMother, duckburgFunsosFunzone],
      inkwell: duckburgFunsosFunzone.moveCost - 1,
    });

    const result = testEngine
      .asPlayerOne()
      .moveCharacterToLocation(rakshaFearlessMother, duckburgFunsosFunzone);

    expect(result.success).toBe(true);
  });

  it("ON PATROL: the discount applies only to Raksha, not other characters", () => {
    const otherCharacter = createMockCharacter({
      id: "other-character",
      name: "Other Character",
      cost: 2,
      strength: 2,
      willpower: 2,
    });

    // With moveCost - 1 ink, another character (without the discount) should NOT be able to move
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [rakshaFearlessMother, otherCharacter, duckburgFunsosFunzone],
      inkwell: duckburgFunsosFunzone.moveCost - 1,
    });

    const result = testEngine
      .asPlayerOne()
      .moveCharacterToLocation(otherCharacter, duckburgFunsosFunzone);

    expect(result.success).toBe(false);
  });

  it("ON PATROL: only the first move each turn is discounted (once during your turn)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [rakshaFearlessMother, firstOutpost, secondOutpost], inkwell: 6, deck: 2 },
      { deck: 2 },
    );

    expect(
      testEngine.asPlayerOne().moveCharacterToLocation(rakshaFearlessMother, firstOutpost),
    ).toBeSuccessfulCommand();
    expect(exertedInk(testEngine)).toBe(firstOutpost.moveCost - 1);

    expect(
      testEngine.asPlayerOne().moveCharacterToLocation(rakshaFearlessMother, secondOutpost),
    ).toBeSuccessfulCommand();
    expect(exertedInk(testEngine)).toBe(firstOutpost.moveCost - 1 + secondOutpost.moveCost);
  });

  it("ON PATROL: the discount is available again on your next turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [rakshaFearlessMother, firstOutpost, secondOutpost], inkwell: 3, deck: 3 },
      { deck: 3 },
    );

    expect(
      testEngine.asPlayerOne().moveCharacterToLocation(rakshaFearlessMother, firstOutpost),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(
      testEngine.asPlayerOne().moveCharacterToLocation(rakshaFearlessMother, secondOutpost),
    ).toBeSuccessfulCommand();
    expect(exertedInk(testEngine)).toBe(secondOutpost.moveCost - 1);
  });
});
