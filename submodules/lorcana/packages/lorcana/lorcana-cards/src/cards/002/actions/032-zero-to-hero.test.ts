import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import {
  arthurTrainedSwordsman,
  cheshireCatAlwaysGrinning,
  feliciaAlwaysHungry,
  flynnRiderConfidentVagabond,
  littleJohnLoyalFriend,
  rabbitReluctantHost,
  ratiganCriminalMastermind,
} from "../characters";
import { fangCrossbow, pawpsicle } from "../items";
import { zeroToHero } from "./032-zero-to-hero";

const zeroToHeroBoardCharacter = createMockCharacter({
  id: "zero-to-hero-board",
  name: "Board Character",
  cost: 1,
});
const zeroToHeroFiveCostOne = createMockCharacter({
  id: "zero-to-hero-five-1",
  name: "Five Cost One",
  cost: 5,
});
const zeroToHeroFiveCostTwo = createMockCharacter({
  id: "zero-to-hero-five-2",
  name: "Five Cost Two",
  cost: 5,
});

describe("Zero to Hero", () => {
  it("reduces the next character by the number of your characters in play", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [zeroToHero, feliciaAlwaysHungry],
      inkwell: zeroToHero.cost,
      play: [pawpsicle, arthurTrainedSwordsman],
    });

    expect(testEngine.asPlayerOne().playCard(zeroToHero)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().playCard(feliciaAlwaysHungry)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(feliciaAlwaysHungry)).toBe("play");
  });

  it("can fully discount a larger character when you already control enough characters", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [zeroToHero, rabbitReluctantHost],
      inkwell: zeroToHero.cost,
      play: [
        pawpsicle,
        fangCrossbow,
        arthurTrainedSwordsman,
        cheshireCatAlwaysGrinning,
        flynnRiderConfidentVagabond,
        littleJohnLoyalFriend,
        ratiganCriminalMastermind,
      ],
    });

    expect(testEngine.asPlayerOne().playCard(zeroToHero)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().playCard(rabbitReluctantHost)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(rabbitReluctantHost)).toBe("play");
  });

  it("ruling: with 10 characters, only one character is played for free", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [zeroToHero, zeroToHeroFiveCostOne, zeroToHeroFiveCostTwo],
      inkwell: zeroToHero.cost,
      play: Array.from({ length: 10 }, () => zeroToHeroBoardCharacter),
      deck: 2,
    });

    expect(testEngine.asPlayerOne().playCard(zeroToHero)).toBeSuccessfulCommand();
    expect(testEngine.asServer().getAvailableInk(PLAYER_ONE)).toBe(0);

    // The first 5-cost character is free.
    expect(testEngine.asPlayerOne().playCard(zeroToHeroFiveCostOne)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(zeroToHeroFiveCostOne)).toBe("play");

    // The reduction applies to a single character only.
    expect(testEngine.asPlayerOne().playCard(zeroToHeroFiveCostTwo)).not.toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(zeroToHeroFiveCostTwo)).toBe("hand");
  });
});
