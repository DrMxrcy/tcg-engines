// Repro: Shift discard cost can be paid with a duplicated id or with the Shift card itself.
// Place in: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/004/characters/
// Run: bun test --cwd packages/lorcana/lorcana-cards src/cards/004/characters/shift-discard-cost-duplicate-self.test.ts
// Bug proof: each test FAILS because the command succeeds; the hand keeps cards that should have been discarded.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { flotsamJetsamEntanglingEels } from "./044-flotsam-jetsam-entangling-eels";
import { flotsamUrsulasBaby } from "./043-flotsam-ursulas-baby";
import { liShangValorousGeneral } from "./112-li-shang-valorous-general";

const fodder1 = createMockCharacter({ id: "sdc-fodder-1", name: "Fodder One", cost: 1 });
const fodder2 = createMockCharacter({ id: "sdc-fodder-2", name: "Fodder Two", cost: 1 });
const liShangBase = createMockCharacter({ id: "sdc-li-shang-base", name: "Li Shang", cost: 1 });

describe("Shift discard cost: duplicate and self payment", () => {
  it("Shift: Discard 2 cards refuses the same card named twice", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: 0,
      play: [flotsamUrsulasBaby],
      hand: [fodder1, fodder2, flotsamJetsamEntanglingEels],
    });
    const shiftTarget = testEngine.findCardInstanceId(flotsamUrsulasBaby, "play", PLAYER_ONE);
    const d1 = testEngine.findCardInstanceId(fodder1, "hand", PLAYER_ONE);

    const result = testEngine.asPlayerOne().playCard(flotsamJetsamEntanglingEels, {
      cost: { cost: "shift", shiftTarget, discardCards: [d1, d1] },
    });

    // Expected: refused. Actual (bug): success with only ONE card discarded.
    expect(result.success).toBe(false);
    expect(testEngine.asPlayerOne().getCardZone(fodder2)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(flotsamJetsamEntanglingEels)).toBe("hand");
  });

  it("Shift: Discard 2 cards refuses the Shift card itself as payment", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: 0,
      play: [flotsamUrsulasBaby],
      hand: [flotsamJetsamEntanglingEels],
    });
    const shiftTarget = testEngine.findCardInstanceId(flotsamUrsulasBaby, "play", PLAYER_ONE);
    const self = testEngine.findCardInstanceId(flotsamJetsamEntanglingEels, "hand", PLAYER_ONE);

    const result = testEngine.asPlayerOne().playCard(flotsamJetsamEntanglingEels, {
      cost: { cost: "shift", shiftTarget, discardCards: [self, self] },
    });

    // Expected: refused. Actual (bug): success, nothing discarded, hand had no other card.
    expect(result.success).toBe(false);
    expect(testEngine.asPlayerOne().getCardZone(flotsamJetsamEntanglingEels)).toBe("hand");
  });

  it("Shift: Discard a character card refuses the Shift card itself as payment", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: 0,
      play: [liShangBase],
      hand: [liShangValorousGeneral],
    });
    const shiftTarget = testEngine.findCardInstanceId(liShangBase, "play", PLAYER_ONE);
    const self = testEngine.findCardInstanceId(liShangValorousGeneral, "hand", PLAYER_ONE);

    const result = testEngine.asPlayerOne().playCard(liShangValorousGeneral, {
      cost: { cost: "shift", shiftTarget, discardCards: [self] },
    });

    expect(result.success).toBe(false);
    expect(testEngine.asPlayerOne().getCardZone(liShangValorousGeneral)).toBe("hand");
  });
});
