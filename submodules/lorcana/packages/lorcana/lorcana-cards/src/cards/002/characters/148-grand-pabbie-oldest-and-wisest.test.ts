import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { holdStill } from "../actions/028-hold-still";
import { grandPabbieOldestAndWisest } from "./148-grand-pabbie-oldest-and-wisest";
import { healingGlow } from "../../001/actions/028-healing-glow";
import { hakunaMatata } from "../../001/actions/027-hakuna-matata";

const holdStillDamagedOne = createMockCharacter({
  id: "grand-pabbie-damaged-1",
  name: "Damaged One",
  cost: 2,
  willpower: 5,
});
const holdStillDamagedTwo = createMockCharacter({
  id: "grand-pabbie-damaged-2",
  name: "Damaged Two",
  cost: 2,
  willpower: 5,
});

describe("Grand Pabbie - Oldest and Wisest", () => {
  it("is no longer marked as missing executable coverage", () => {
    expect(grandPabbieOldestAndWisest.missingImplementation).toBeUndefined();
    expect(grandPabbieOldestAndWisest.missingTests).toBeUndefined();
  });

  it("ANCIENT INSIGHT - does NOT gain lore when the opponent removes damage from one of your characters", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [grandPabbieOldestAndWisest],
        deck: 3,
      },
      {
        hand: [healingGlow],
        inkwell: healingGlow.cost,
        deck: 2,
      },
    );

    testEngine.asServer().manualSetDamage(grandPabbieOldestAndWisest, 2);
    const loreBefore = testEngine.getLore(PLAYER_ONE);

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    // Opponent plays Healing Glow on player one's Grand Pabbie
    expect(
      testEngine.asPlayerTwo().playCard(healingGlow, {
        targets: [grandPabbieOldestAndWisest],
      }),
    ).toBeSuccessfulCommand();

    // Grand Pabbie should NOT have gained lore
    expect(testEngine.getLore(PLAYER_ONE)).toBe(loreBefore);
  });

  it("gains 2 lore when damage is removed from one of your characters", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [grandPabbieOldestAndWisest],
        hand: [holdStill],
        inkwell: 2,
        deck: 3,
      },
      { deck: 2 },
    );

    testEngine.asServer().manualSetDamage(grandPabbieOldestAndWisest, 2);
    const loreBefore = testEngine.getLore(PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().playCard(holdStill, {
        targets: [grandPabbieOldestAndWisest],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getDamage(grandPabbieOldestAndWisest)).toBe(0);
    expect(testEngine.getLore(PLAYER_ONE)).toBe(loreBefore + 2);
  });

  it("ruling: Hakuna Matata healing 3 characters including Grand Pabbie gains 6 lore", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [
          { card: grandPabbieOldestAndWisest, damage: 2 },
          { card: holdStillDamagedOne, damage: 2 },
          { card: holdStillDamagedTwo, damage: 2 },
        ],
        hand: [hakunaMatata],
        inkwell: hakunaMatata.cost,
        deck: 3,
      },
      { deck: 2 },
    );

    const loreBefore = testEngine.getLore(PLAYER_ONE);
    expect(testEngine.asPlayerOne().playCard(hakunaMatata)).toBeSuccessfulCommand();
    for (const bagEffect of testEngine.asPlayerOne().getBagEffects()) {
      expect(testEngine.asPlayerOne().resolveBag(bagEffect.id)).toBeSuccessfulCommand();
    }

    expect(testEngine.getLore(PLAYER_ONE)).toBe(loreBefore + 6);
  });
});
