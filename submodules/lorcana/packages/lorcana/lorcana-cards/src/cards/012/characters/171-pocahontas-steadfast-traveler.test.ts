import { describe, expect, it } from "bun:test";
import type { CharacterCard } from "@tcg/lorcana-types";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { pocahontasSteadfastTraveler } from "./171-pocahontas-steadfast-traveler";
import { pocahontasSteadfastTravelerEpic } from "./220-pocahontas-steadfast-traveler-epic";
import { pocahontasSteadfastTravelerP3Promo } from "./p3-048-pocahontas-steadfast-traveler-promo";

const anotherCharacter = createMockCharacter({
  id: "pocahontas-ally",
  name: "Ally",
  cost: 1,
  strength: 1,
  willpower: 1,
});

const locationCard = createMockLocation({
  id: "pocahontas-location",
  name: "Test Location",
  cost: 2,
  willpower: 5,
  moveCost: 1,
});

const secondLocationCard = createMockLocation({
  id: "pocahontas-location-2",
  name: "Second Location",
  cost: 3,
  willpower: 6,
  moveCost: 1,
});

describe("Pocahontas - Steadfast Traveler", () => {
  it("WANDERING SPIRIT - returns location from discard to hand when questing after playing another character", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [anotherCharacter],
        play: [pocahontasSteadfastTraveler],
        discard: [locationCard],
        inkwell: 1,
        deck: 5,
      },
      {
        deck: 5,
      },
    );

    expect(testEngine.asPlayerOne().playCard(anotherCharacter)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().quest(pocahontasSteadfastTraveler)).toBeSuccessfulCommand();
    // The return is mandatory: the trigger resolves straight into the location choice
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    expect(
      testEngine.asPlayerOne().resolveNextPending({ targets: [locationCard] }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(locationCard)).toBe("hand");
  });
});

describe.each([
  ["171", pocahontasSteadfastTraveler],
  ["220 epic", pocahontasSteadfastTravelerEpic],
  ["P3-048 promo", pocahontasSteadfastTravelerP3Promo],
])(
  "Pocahontas - Steadfast Traveler (%s) - WANDERING SPIRIT is mandatory",
  (_label: string, pocahontas: CharacterCard) => {
    it("makes the controller return a location and does not let them decline", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [anotherCharacter],
          play: [pocahontas],
          discard: [locationCard, secondLocationCard],
          inkwell: 1,
          deck: 5,
        },
        {
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().playCard(anotherCharacter)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().quest(pocahontas)).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        testEngine.asPlayerOne().resolvePendingByCard(pocahontas, {});
      }

      const pending = testEngine.asPlayerOne().getPendingEffects();
      expect(pending.length).toBe(1);
      expect(pending.some((effect) => effect.type === "optional-selection")).toBe(false);
      expect(testEngine.asPlayerOne().resolveNextPending({ resolveOptional: false }).success).toBe(
        false,
      );
      expect(
        testEngine.asPlayerOne().resolveNextPending({ targets: [secondLocationCard] }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(secondLocationCard)).toBe("hand");
      expect(testEngine.asPlayerOne().getCardZone(locationCard)).toBe("discard");
    });

    it("does nothing and leaves no pending choice when there is no location in the discard", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [anotherCharacter],
          play: [pocahontas],
          inkwell: 1,
          deck: 5,
        },
        {
          deck: 5,
        },
      );

      expect(testEngine.asPlayerOne().playCard(anotherCharacter)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().quest(pocahontas)).toBeSuccessfulCommand();
      if (testEngine.asPlayerOne().getBagCount() > 0) {
        testEngine.asPlayerOne().resolvePendingByCard(pocahontas, {});
      }

      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
      expect(testEngine.asPlayerOne().getPendingEffects().length).toBe(0);
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    });
  },
);
