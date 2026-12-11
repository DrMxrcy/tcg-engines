import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { mamaOdieVoiceOfWisdom } from "../../009/characters/057-mama-odie-voice-of-wisdom";

const friendly = createMockCharacter({ id: "b1-friendly", name: "Friendly", cost: 2, willpower: 5 });
const foe = createMockCharacter({ id: "b1-foe", name: "Foe", cost: 2, willpower: 5 });

function drive(game: any) {
  const results: any[] = [];
  for (let i = 0; i < 4; i++) {
    if (game.asPlayerOne().getBagCount() === 0) break;
    const r = game.asServer().takeAutomatedActionForCurrentActor({});
    results.push({ i, fb: r.fallbackTaken, blocked: r.blocked, ok: r.finalResult?.success, bag: game.asPlayerOne().getBagCount() });
  }
  return results;
}

describe("B1 bot softlock move-damage optional", () => {
  for (const variant of ["damaged-own+foe", "undamaged-own+foe", "damaged-own,no-foe", "only-mama,foe"] as const) {
    it("bot does not concede: " + variant, () => {
      const own = variant === "only-mama,foe" ? [] : [{ card: friendly, damage: variant.startsWith("undamaged") ? 0 : 2 }];
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: mamaOdieVoiceOfWisdom, isDrying: false }, ...own], deck: 5 },
        { play: variant === "damaged-own,no-foe" ? [] : [foe], deck: 5 },
      );
      expect(game.asPlayerOne().quest(mamaOdieVoiceOfWisdom)).toBeSuccessfulCommand();
      expect(game.asPlayerOne().getBagCount()).toBe(1);
      const results = drive(game);
      console.log(variant, JSON.stringify(results));
      expect(results.some((r) => r.fb === "concede")).toBe(false);
      expect(game.asPlayerOne().getBagCount()).toBe(0);
    });
    it("human can decline: " + variant, () => {
      const own = variant === "only-mama,foe" ? [] : [{ card: friendly, damage: variant.startsWith("undamaged") ? 0 : 2 }];
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: mamaOdieVoiceOfWisdom, isDrying: false }, ...own], deck: 5 },
        { play: variant === "damaged-own,no-foe" ? [] : [foe], deck: 5 },
      );
      expect(game.asPlayerOne().quest(mamaOdieVoiceOfWisdom)).toBeSuccessfulCommand();
      expect(game.asPlayerOne().resolvePendingByCard(mamaOdieVoiceOfWisdom, { resolveOptional: false })).toBeSuccessfulCommand();
      expect(game.asPlayerOne().getBagCount()).toBe(0);
    });
  }
});
