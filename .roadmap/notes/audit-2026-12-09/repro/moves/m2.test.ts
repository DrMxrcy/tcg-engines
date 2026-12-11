import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { restoringAtlantis } from "../../007/actions/201-restoring-atlantis";

const mine = createMockCharacter({ id: "m2-mine", name: "Mine", cost: 1, strength: 1, willpower: 3 });
const loc = createMockLocation({ id: "m2-loc", name: "Mine Loc", cost: 1, willpower: 5, lore: 0 });
const atk = createMockCharacter({ id: "m2-atk", name: "Atk", cost: 1, strength: 2, willpower: 3 });

describe("M2 Restoring Atlantis vs locations", () => {
  it("control: without Atlantis the location is challengeable", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture({ play: [mine, loc], deck: 3 }, { play: [atk], deck: 3 });
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(t.asPlayerTwo().canChallenge(atk, loc)).toBe(true);
  });
  it("locations can still be challenged; characters cannot", () => {
    const t = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [restoringAtlantis], inkwell: restoringAtlantis.cost,
      play: [mine, loc], deck: 3,
    }, { play: [atk], deck: 3 });
    expect(t.asPlayerOne().playCard(restoringAtlantis)).toBeSuccessfulCommand();
    expect(t.asServer().manualExertCard(mine)).toBeSuccessfulCommand();
    expect(t.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    // control: character protected
    expect(t.asPlayerTwo().canChallenge(atk, mine)).toBe(false);
    // rule: location is not a character, still challengeable
    expect(t.asPlayerTwo().canChallenge(atk, loc)).toBe(true);
  });
});
