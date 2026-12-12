import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { shift } from "../../../helpers/abilities/shift";
import { carlFredricksenLovingHusband } from "./074-carl-fredricksen-loving-husband";

const ellieFredricksen = createMockCharacter({
  id: "carl-loving-husband-ellie",
  name: "Ellie Fredricksen",
  cost: 3,
});

const shiftedEllie = createMockCharacter({
  id: "carl-loving-husband-shifted-ellie",
  name: "Ellie Fredricksen",
  version: "Shifted",
  cost: 5,
  abilities: [shift(3)],
});

const nonEllieCharacter = createMockCharacter({
  id: "carl-loving-husband-not-ellie",
  name: "Russell",
  cost: 4,
});

describe("Carl Fredricksen - Loving Husband", () => {
  it("reduces the next Ellie Fredricksen character you play this turn by 2 ink", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [carlFredricksenLovingHusband, ellieFredricksen],
      inkwell: 5,
      deck: 3,
    });

    expect(testEngine.asPlayerOne().playCard(carlFredricksenLovingHusband)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().playCard(ellieFredricksen)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(ellieFredricksen)).toBe("play");
  });

  it("does not reduce or consume the reduction for a character not named Ellie Fredricksen", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [carlFredricksenLovingHusband, nonEllieCharacter, ellieFredricksen],
      inkwell: 6,
      deck: 3,
    });

    expect(testEngine.asPlayerOne().playCard(carlFredricksenLovingHusband)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(5);

    expect(testEngine.asPlayerOne().playCard(nonEllieCharacter)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(nonEllieCharacter)).toBe("play");
    expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(1);

    expect(testEngine.asPlayerOne().playCard(ellieFredricksen)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(ellieFredricksen)).toBe("play");
    expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
  });

  // Printed text says nothing about how Ellie is played, and CR 4.3.6 applies "next [card]"
  // modifiers even when an alternate cost such as Shift is paid.
  it("reduces the Shift cost of the next Ellie Fredricksen you play by 2 ink", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [carlFredricksenLovingHusband, shiftedEllie],
      play: [ellieFredricksen],
      inkwell: carlFredricksenLovingHusband.cost + 1,
      deck: 3,
    });

    expect(testEngine.asPlayerOne().playCard(carlFredricksenLovingHusband)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(1);

    const shiftTarget = testEngine.findCardInstanceId(ellieFredricksen, "play");
    expect(
      testEngine.asPlayerOne().playCard(shiftedEllie, { cost: { cost: "shift", shiftTarget } }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(shiftedEllie)).toBe("play");
    expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
  });
});
