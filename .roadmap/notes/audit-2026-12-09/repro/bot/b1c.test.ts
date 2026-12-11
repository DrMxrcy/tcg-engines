import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { mamaOdieVoiceOfWisdom } from "../../009/characters/057-mama-odie-voice-of-wisdom";
import { ward } from "../../../helpers/abilities/ward";

const friendly = createMockCharacter({ id: "b1c-friendly", name: "Friendly", cost: 2, willpower: 5 });
const wardFoe = createMockCharacter({ id: "b1c-wardfoe", name: "WardFoe", cost: 2, willpower: 5, abilities: [ward] });
const foe = createMockCharacter({ id: "b1c-foe", name: "Foe", cost: 2, willpower: 5 });

const run = (label: string, p1: any[], p2: any[]) => {
  it("bot does not concede: " + label, () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({ play: [{ card: mamaOdieVoiceOfWisdom, isDrying: false }, ...p1], deck: 5 }, { play: p2, deck: 5 });
    expect(g.asPlayerOne().quest(mamaOdieVoiceOfWisdom)).toBeSuccessfulCommand();
    const bag = g.asPlayerOne().getBagCount();
    const out: any[] = [];
    for (let i = 0; i < 5; i++) {
      const r: any = g.asServer().takeAutomatedActionForCurrentActor({});
      out.push([r.fallbackTaken ?? null, r.blocked ?? null, r.finalResult?.success, g.asPlayerOne().getBagCount()]);
      if (g.asPlayerOne().getBagCount() === 0 && i > 0) break;
    }
    console.log(label, "bag0=", bag, JSON.stringify(out));
    expect(out.some((o) => o[0] === "concede")).toBe(false);
  });
};
describe("B1c", () => {
  run("ward foe only, damaged own", [{ card: friendly, damage: 2 }], [wardFoe]);
  run("ward foe only, no damage", [], [wardFoe]);
  run("mama damaged herself, foe", [], [foe]);
  run("ward + normal foe, damaged own", [{ card: friendly, damage: 2 }], [wardFoe, foe]);
});
