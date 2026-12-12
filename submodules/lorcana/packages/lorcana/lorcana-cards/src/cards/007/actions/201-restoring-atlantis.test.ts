import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { anastasiaBossyStepsister, elsaTrustedSister, mufasaRespectedKing } from "../../007";
import { restoringAtlantis } from "./201-restoring-atlantis";

const playedAfterwards = createMockCharacter({
  id: "restoring-atlantis-played-afterwards",
  name: "Played Afterwards",
  cost: 1,
  strength: 1,
  willpower: 3,
});

const yourLocation = createMockLocation({
  id: "restoring-atlantis-location",
  name: "Your Location",
  cost: 1,
  willpower: 5,
  lore: 0,
});

describe("Restoring Atlantis", () => {
  it("prevents your characters from being challenged until your next turn starts", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [restoringAtlantis],
        inkwell: restoringAtlantis.cost,
        deck: [anastasiaBossyStepsister, elsaTrustedSister],
        play: [anastasiaBossyStepsister, elsaTrustedSister],
      },
      {
        deck: [mufasaRespectedKing, mufasaRespectedKing],
        play: [mufasaRespectedKing],
      },
    );

    expect(testEngine.asPlayerOne().playCard(restoringAtlantis)).toBeSuccessfulCommand();
    expect(testEngine.asServer().manualExertCard(anastasiaBossyStepsister)).toBeSuccessfulCommand();
    expect(testEngine.asServer().manualExertCard(elsaTrustedSister)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    expect(
      testEngine.asPlayerTwo().canChallenge(mufasaRespectedKing, anastasiaBossyStepsister),
    ).toBe(false);
    expect(testEngine.asPlayerTwo().canChallenge(mufasaRespectedKing, elsaTrustedSister)).toBe(
      false,
    );

    expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asServer().manualExertCard(anastasiaBossyStepsister)).toBeSuccessfulCommand();
    expect(testEngine.asServer().manualExertCard(elsaTrustedSister)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    expect(
      testEngine.asPlayerTwo().canChallenge(mufasaRespectedKing, anastasiaBossyStepsister),
    ).toBe(true);
  });

  it("protects only characters: your locations can still be challenged", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [restoringAtlantis],
        inkwell: restoringAtlantis.cost,
        deck: 3,
        play: [anastasiaBossyStepsister, yourLocation],
      },
      {
        deck: 3,
        play: [mufasaRespectedKing],
      },
    );

    expect(testEngine.asPlayerOne().playCard(restoringAtlantis)).toBeSuccessfulCommand();
    expect(testEngine.asServer().manualExertCard(anastasiaBossyStepsister)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    expect(
      testEngine.asPlayerTwo().canChallenge(mufasaRespectedKing, anastasiaBossyStepsister),
    ).toBe(false);
    expect(testEngine.asPlayerTwo().canChallenge(mufasaRespectedKing, yourLocation)).toBe(true);
    expect(
      testEngine.asPlayerTwo().challenge(mufasaRespectedKing, yourLocation),
    ).toBeSuccessfulCommand();
  });

  it("also protects a character you play after it resolves (CR 6.4.2.1)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [restoringAtlantis, playedAfterwards],
        inkwell: restoringAtlantis.cost + playedAfterwards.cost,
        deck: 3,
      },
      {
        deck: 3,
        play: [mufasaRespectedKing],
      },
    );

    expect(testEngine.asPlayerOne().playCard(restoringAtlantis)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().playCard(playedAfterwards)).toBeSuccessfulCommand();
    expect(testEngine.asServer().manualExertCard(playedAfterwards)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    expect(testEngine.asPlayerTwo().canChallenge(mufasaRespectedKing, playedAfterwards)).toBe(
      false,
    );
  });
});
