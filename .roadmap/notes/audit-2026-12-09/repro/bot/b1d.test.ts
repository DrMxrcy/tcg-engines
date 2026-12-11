import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { mamaOdieVoiceOfWisdom } from "../../009/characters/057-mama-odie-voice-of-wisdom";

const undamagedOwn = createMockCharacter({ id: "b1d-own", name: "Own", cost: 2, willpower: 5 });
const damagedFoe = createMockCharacter({ id: "b1d-foe-dmg", name: "FoeDamaged", cost: 2, willpower: 5 });
const otherFoe = createMockCharacter({ id: "b1d-foe-2", name: "FoeOther", cost: 2, willpower: 5 });

function drive(game: any) {
  const out: any[] = [];
  for (let i = 0; i < 4; i++) {
    if (game.asPlayerOne().getBagCount() === 0) break;
    const en = game.asServer().enumerateAutomatedActionsForCurrentActor({});
    const r = game.asServer().takeAutomatedActionForCurrentActor({});
    out.push({ i, cands: en.candidates.length, fb: r.fallbackTaken, blocked: r.blocked?.reason, bag: game.asPlayerOne().getBagCount() });
  }
  return out;
}

describe("B1d bot softlock: only damaged character is the opponent's", () => {
  for (const variant of ["own-undamaged", "mama-only"] as const) {
    it("bot resolves or declines Mama Odie without conceding: " + variant, () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: mamaOdieVoiceOfWisdom, isDrying: false }, ...(variant === "own-undamaged" ? [undamagedOwn] : [])], deck: 5 },
        { play: [{ card: damagedFoe, damage: 3 }, otherFoe], deck: 5 },
      );
      expect(game.asPlayerOne().quest(mamaOdieVoiceOfWisdom)).toBeSuccessfulCommand();
      expect(game.asPlayerOne().getBagCount()).toBe(1); // control: trigger in bag
      const res = drive(game);
      console.log(variant, JSON.stringify(res));
      expect(res.some((r) => r.fb === "concede")).toBe(false);
      expect(res[0]?.cands ?? 0).toBeGreaterThan(0);
      expect(game.asServer().getWinner()).toBeUndefined();
    });
  }
});
