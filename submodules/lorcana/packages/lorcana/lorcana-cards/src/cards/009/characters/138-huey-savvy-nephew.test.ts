import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { hueySavvyNephew } from "./138-huey-savvy-nephew";

const dewey = createMockCharacter({
  id: "huey-set9-dewey",
  name: "Dewey",
  version: "Test Nephew",
  cost: 2,
});
const louie = createMockCharacter({
  id: "huey-set9-louie",
  name: "Louie",
  version: "Test Nephew",
  cost: 2,
});

function questAndResolveThreeNephews(
  testEngine: LorcanaMultiplayerTestEngine,
  resolveOptional: boolean,
) {
  expect(testEngine.asPlayerOne().quest(hueySavvyNephew)).toBeSuccessfulCommand();
  const nephewsEffect = testEngine
    .asPlayerOne()
    .getBagEffects()
    .find((effect) => effect.abilityIndex === 1);
  if (nephewsEffect) {
    expect(
      testEngine.asPlayerOne().resolveBag(nephewsEffect.id, { resolveOptional }),
    ).toBeSuccessfulCommand();
  }
  return nephewsEffect;
}

describe("Huey - Savvy Nephew", () => {
  describe("THREE NEPHEWS - Whenever this character quests, if you have characters named Dewey and Louie in play, you may draw 3 cards.", () => {
    it("draws 3 cards with Dewey and Louie in play", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: hueySavvyNephew, isDrying: false }, dewey, louie],
        hand: [],
        deck: 5,
      });

      expect(questAndResolveThreeNephews(testEngine, true)).toBeDefined();
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 3, deck: 2 });
    });

    it("draws nothing when declined", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: hueySavvyNephew, isDrying: false }, dewey, louie],
        hand: [],
        deck: 5,
      });

      questAndResolveThreeNephews(testEngine, false);
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 5 });
    });

    it("draws nothing with only Dewey in play", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: hueySavvyNephew, isDrying: false }, dewey],
        hand: [],
        deck: 5,
      });

      questAndResolveThreeNephews(testEngine, true);
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 5 });
    });

    it("draws nothing when Dewey and Louie are the opponent's", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: hueySavvyNephew, isDrying: false }], hand: [], deck: 5 },
        { play: [dewey, louie], deck: 2 },
      );

      questAndResolveThreeNephews(testEngine, true);
      expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 5 });
    });
  });
});
