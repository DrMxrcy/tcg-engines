import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { trialsAndTribulations } from "../../008";
import { motherKnowsBest } from "../actions/099-mother-knows-best";
import { maxGoofRebelliousTeen } from "./075-max-goof-rebellious-teen";

describe("Max Goof - Rebellious Teen", () => {
  describe("PERSONAL SOUNDTRACK — When you play this character, you may pay 1 ink to return a song card with cost 3 or less from your discard to your hand.", () => {
    it("returns a song with cost 3 or less from discard to hand", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        inkwell: maxGoofRebelliousTeen.cost + 1,
        hand: [maxGoofRebelliousTeen],
        discard: [trialsAndTribulations],
      });

      expect(testEngine.asPlayerOne().getCardZone(trialsAndTribulations)).toBe("discard");

      expect(testEngine.asPlayerOne().playCard(maxGoofRebelliousTeen)).toBeSuccessfulCommand();

      // Resolve the triggered ability via bag
      expect(testEngine.asPlayerOne().getBagCount()).toBeGreaterThanOrEqual(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(maxGoofRebelliousTeen, {
          targets: [trialsAndTribulations],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(trialsAndTribulations)).toBe("hand");
    });
  });

  describe("Regression", () => {
    it("interaction with Mother Knows Best", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        inkwell: maxGoofRebelliousTeen.cost + 1,
        hand: [maxGoofRebelliousTeen],
        discard: [motherKnowsBest],
      });

      expect(testEngine.asPlayerOne().getCardZone(motherKnowsBest)).toBe("discard");

      expect(testEngine.asPlayerOne().playCard(maxGoofRebelliousTeen)).toBeSuccessfulCommand();

      // Resolve the triggered ability via bag
      expect(testEngine.asPlayerOne().getBagCount()).toBeGreaterThanOrEqual(1);
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(maxGoofRebelliousTeen, {
          targets: [motherKnowsBest],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(motherKnowsBest)).toBe("hand");
    });
  });
});

describe("Max Goof - Rebellious Teen - PERSONAL SOUNDTRACK limits", () => {
  const cheapSong = createMockSong({
    id: "max-teen-cheap-song",
    name: "Cheap Song",
    cost: 3,
    text: "Test song.",
  });
  const expensiveSong = createMockSong({
    id: "max-teen-expensive-song",
    name: "Expensive Song",
    cost: 4,
    text: "Test song.",
  });
  const plainAction = createMockAction({
    id: "max-teen-plain-action",
    name: "Plain Action",
    cost: 1,
  });

  it("pays 1 ink and accepts only a song with cost 3 or less from your own discard", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        inkwell: maxGoofRebelliousTeen.cost + 1,
        hand: [maxGoofRebelliousTeen],
        discard: [expensiveSong, plainAction, cheapSong],
      },
      { discard: [cheapSong] },
    );
    const ownSong = testEngine.findCardInstanceId(cheapSong, "discard", PLAYER_ONE);
    const opposingSong = testEngine.findCardInstanceId(cheapSong, "discard", PLAYER_TWO);

    expect(testEngine.asPlayerOne().playCard(maxGoofRebelliousTeen)).toBeSuccessfulCommand();
    for (const target of [expensiveSong, plainAction, opposingSong]) {
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(maxGoofRebelliousTeen, {
          resolveOptional: true,
          targets: [target],
        }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(1);
      expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(0);
    }

    expect(
      testEngine.asPlayerOne().resolvePendingByCard(maxGoofRebelliousTeen, {
        resolveOptional: true,
        targets: [ownSong],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(ownSong)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(expensiveSong)).toBe("discard");
    expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
  });

  it("can be declined without paying", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: maxGoofRebelliousTeen.cost + 1,
      hand: [maxGoofRebelliousTeen],
      discard: [cheapSong],
    });

    expect(testEngine.asPlayerOne().playCard(maxGoofRebelliousTeen)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(maxGoofRebelliousTeen, {
        resolveOptional: false,
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(cheapSong)).toBe("discard");
    expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(1);
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
  });

  it("returns nothing when the 1 ink cannot be paid", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: maxGoofRebelliousTeen.cost,
      hand: [maxGoofRebelliousTeen],
      discard: [cheapSong],
    });

    expect(testEngine.asPlayerOne().playCard(maxGoofRebelliousTeen)).toBeSuccessfulCommand();
    if (testEngine.asPlayerOne().getBagCount() > 0) {
      testEngine.asPlayerOne().resolvePendingByCard(maxGoofRebelliousTeen, {
        resolveOptional: true,
        targets: [cheapSong],
      });
    }

    expect(testEngine.asPlayerOne().getCardZone(cheapSong)).toBe("discard");
  });
});
