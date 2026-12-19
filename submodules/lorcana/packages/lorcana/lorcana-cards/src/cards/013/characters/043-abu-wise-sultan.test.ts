import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import { abuWiseSultan } from "./043-abu-wise-sultan";

describe("Abu - Wise Sultan", () => {
  describe("RULER FOR A DAY - When this character quests, banish him.", () => {
    it("gains his lore, then is banished when he quests", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: abuWiseSultan, isDrying: false }],
        deck: 2,
      });

      expect(testEngine.asPlayerOne().quest(abuWiseSultan)).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        expect(testEngine.asPlayerOne().resolveOnlyBag()).toBeSuccessfulCommand();
      }

      expect(testEngine.getLore(PLAYER_ONE)).toBe(abuWiseSultan.lore);
      expect(testEngine.asPlayerOne().getCardZone(abuWiseSultan)).toBe("discard");
    });

    it("stays in play when he does not quest", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: abuWiseSultan, isDrying: false }], deck: 2 },
        { deck: 2 },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(abuWiseSultan)).toBe("play");
    });
  });
});
