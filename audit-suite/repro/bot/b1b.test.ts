import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { mamaOdieVoiceOfWisdom } from "../../009/characters/057-mama-odie-voice-of-wisdom";
import { heiheiCreatedByTheVine } from "../../013/characters/054-heihei-created-by-the-vine";

const friendly = createMockCharacter({ id: "b1-friendly", name: "Friendly", cost: 2, willpower: 5 });
const foe = createMockCharacter({ id: "b1-foe", name: "Foe", cost: 2, willpower: 5 });

function drive(game: any, who: "asPlayerOne" | "asPlayerTwo") {
  const results: any[] = [];
  for (let i = 0; i < 4; i++) {
    if (game[who]().getBagCount() === 0) break;
    const r = game.asServer().takeAutomatedActionForCurrentActor({});
    results.push({ i, fb: r.fallbackTaken, blocked: r.blocked, ok: r.finalResult?.success, bag: game[who]().getBagCount() });
  }
  return results;
}

describe("B1b", () => {
  for (const dmg of [0, 2]) {
    it("Heihei P1 bot, own damage=" + dmg, () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: heiheiCreatedByTheVine, isDrying: false }, { card: friendly, damage: dmg }], deck: 5 },
        { play: [foe], deck: 5 },
      );
      expect(game.asPlayerOne().quest(heiheiCreatedByTheVine)).toBeSuccessfulCommand();
      expect(game.asPlayerOne().getBagCount()).toBe(1);
      const results = drive(game, "asPlayerOne");
      console.log("heihei", dmg, JSON.stringify(results));
      expect(results.some((r) => r.fb === "concede")).toBe(false);
      expect(game.asPlayerOne().getBagCount()).toBe(0);
    });
  }
  it("Mama Odie, P2 is the bot", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [foe], deck: 5 },
      { play: [{ card: mamaOdieVoiceOfWisdom, isDrying: false }, { card: friendly, damage: 2 }], deck: 5 },
    );
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().quest(mamaOdieVoiceOfWisdom)).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getBagCount()).toBe(1);
    const results = drive(game, "asPlayerTwo");
    console.log("mama-p2", JSON.stringify(results));
    expect(results.some((r) => r.fb === "concede")).toBe(false);
    expect(game.asPlayerTwo().getBagCount()).toBe(0);
  });
  it("Mama Odie, repeated bot calls over whole turn do not concede", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: mamaOdieVoiceOfWisdom, isDrying: false }, { card: friendly, damage: 2 }], deck: 5 },
      { play: [foe], deck: 5 },
    );
    expect(game.asPlayerOne().quest(mamaOdieVoiceOfWisdom)).toBeSuccessfulCommand();
    const fbs: any[] = [];
    for (let i = 0; i < 6; i++) { const r = game.asServer().takeAutomatedActionForCurrentActor({}); fbs.push([r.fallbackTaken, r.blocked, r.finalResult?.success]); }
    console.log("loop", JSON.stringify(fbs));
    expect(fbs.some((f) => f[0] === "concede")).toBe(false);
  });
});
