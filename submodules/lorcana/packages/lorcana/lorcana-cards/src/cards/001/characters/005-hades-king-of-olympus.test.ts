import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { hadesKingOfOlympus } from "./005-hades-king-of-olympus";
import { theThunderquack } from "../../011/items/202-the-thunderquack";

const villainAlly = createMockCharacter({
  id: "hades-king-of-olympus-villain-ally",
  name: "Villain Ally",
  cost: 2,
  lore: 1,
  classifications: ["Storyborn", "Villain"],
});

const heroAlly = createMockCharacter({
  id: "hades-king-of-olympus-hero-ally",
  name: "Hero Ally",
  cost: 2,
  lore: 1,
  classifications: ["Storyborn", "Hero"],
});

describe("Hades - King of Olympus", () => {
  it("SINISTER PLOT - gets +1 lore for each other Villain character you have in play", () => {
    const soloEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [hadesKingOfOlympus],
    });

    expect(soloEngine.getCard(hadesKingOfOlympus).lore).toBe(hadesKingOfOlympus.lore);

    const villainEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [hadesKingOfOlympus, villainAlly],
    });

    expect(villainEngine.getCard(hadesKingOfOlympus).lore).toBe(hadesKingOfOlympus.lore + 1);

    const mixedEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [hadesKingOfOlympus, villainAlly, heroAlly],
    });

    expect(mixedEngine.getCard(hadesKingOfOlympus).lore).toBe(hadesKingOfOlympus.lore + 1);
  });

  // A classification gained from a static ability counts like a printed one: the opponent's
  // The Thunderquack (VIGILANTE JUSTICE) makes your Hero ally a Villain.
  it("SINISTER PLOT - counts a character that is a Villain only through the opponent's The Thunderquack", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: hadesKingOfOlympus, isDrying: false }, heroAlly],
      },
      {
        play: [theThunderquack],
      },
    );

    expect(testEngine.getCard(heroAlly).classifications?.includes("Villain")).toBe(true);
    expect(testEngine.getCard(hadesKingOfOlympus).lore).toBe(hadesKingOfOlympus.lore + 1);

    expect(testEngine.asPlayerOne().quest(hadesKingOfOlympus)).toBeSuccessfulCommand();
    expect(testEngine.getLore(PLAYER_ONE)).toBe(hadesKingOfOlympus.lore + 1);
  });

  it("SINISTER PLOT - does not count the Hero ally without The Thunderquack", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: hadesKingOfOlympus, isDrying: false }, heroAlly],
    });

    expect(testEngine.getCard(hadesKingOfOlympus).lore).toBe(hadesKingOfOlympus.lore);
  });
});
