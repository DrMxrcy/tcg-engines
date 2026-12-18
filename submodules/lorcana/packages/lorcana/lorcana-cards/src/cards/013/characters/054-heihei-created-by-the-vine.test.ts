import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { heiheiCreatedByTheVine } from "./054-heihei-created-by-the-vine";
import { heiheiCreatedByTheVineEpic } from "./211-heihei-created-by-the-vine-epic";

const friendly = [1, 2, 3, 4].map((index) =>
  createMockCharacter({
    id: `heihei-vine-friendly-${index}`,
    name: `Friendly ${index}`,
    cost: 2,
    strength: 1,
    willpower: 4,
  }),
);

const opposing = [1, 2, 3].map((index) =>
  createMockCharacter({
    id: `heihei-vine-opposing-${index}`,
    name: `Opposing ${index}`,
    cost: 2,
    strength: 1,
    willpower: 4,
  }),
);

describe("Heihei - Created by the Vine", () => {
  describe("BOTANICAL REMEDY - Whenever one of your Floodborn characters quests, you may move 1 damage from chosen character to chosen opposing character.", () => {
    it("moves 1 damage from a chosen character to a chosen opposing character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            { card: heiheiCreatedByTheVine, isDrying: false },
            { card: friendly[0]!, damage: 2 },
          ],
        },
        {
          play: [opposing[0]!],
        },
      );

      expect(testEngine.asPlayerOne().quest(heiheiCreatedByTheVine)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(heiheiCreatedByTheVine, {
          resolveOptional: true,
          targets: [friendly[0]!, opposing[0]!],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(friendly[0]!)).toBe(1);
      expect(testEngine.asPlayerTwo().getDamage(opposing[0]!)).toBe(1);
    });

    it("lets the bot resolve both triggers when there is no opposing character and many of its own", () => {
      // Two copies trigger, so the bag waits for the bot. Six characters of its
      // own and none opposing: no pair is legal, and the pairs and the may
      // together pass the planner's search cap.
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            { card: heiheiCreatedByTheVine, isDrying: false },
            heiheiCreatedByTheVineEpic,
            { card: friendly[0]!, damage: 1 },
            ...friendly.slice(1),
          ],
          deck: 5,
        },
        {
          play: [],
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().quest(heiheiCreatedByTheVine)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBe(2);

      for (const _ of [1, 2]) {
        if (testEngine.asPlayerOne().getBagCount() === 0) break;
        const result = testEngine.asServer().takeAutomatedActionForCurrentActor();
        expect(result.fallbackTaken).toBeUndefined();
        expect(result.selectedCandidate?.family).toBe("resolveBag");
        expect(result.finalResult.success).toBe(true);
      }

      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne().getDamage(friendly[0]!)).toBe(1);
    });

    it("offers the bot both declining and moving damage when each side has several characters", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            { card: heiheiCreatedByTheVine, isDrying: false },
            { card: friendly[0]!, damage: 1 },
            friendly[1]!,
          ],
          deck: 5,
        },
        {
          play: opposing,
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().quest(heiheiCreatedByTheVine)).toBeSuccessfulCommand();

      const bagCandidates = testEngine
        .asPlayerOne()
        .enumerateAutomatedActions()
        .candidates.filter((candidate) => candidate.family === "resolveBag");

      expect(bagCandidates.some((candidate) => candidate.resolveOptional === false)).toBe(true);
      expect(
        bagCandidates.some(
          (candidate) => candidate.resolveOptional === true && candidate.targets?.length === 2,
        ),
      ).toBe(true);
    });
  });
});
