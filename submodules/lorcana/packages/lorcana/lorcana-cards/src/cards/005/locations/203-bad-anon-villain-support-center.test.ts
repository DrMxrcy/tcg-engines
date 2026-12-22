import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { badanonVillainSupportCenter } from "./203-bad-anon-villain-support-center";

const ratiganHost = createMockCharacter({
  id: "badanon-ratigan-host",
  name: "Ratigan",
  cost: 4,
  classifications: ["Storyborn", "Villain"],
});

const ratiganGuest = createMockCharacter({
  id: "badanon-ratigan-guest",
  name: "Ratigan",
  cost: 5,
  classifications: ["Storyborn", "Villain"],
});

const nonVillainCharacter = createMockCharacter({
  id: "badanon-non-villain",
  name: "Ratigan",
  cost: 3,
  classifications: ["Storyborn", "Hero"],
});

const differentNameVillain = createMockCharacter({
  id: "badanon-different-name",
  name: "Maleficent",
  cost: 4,
  classifications: ["Storyborn", "Villain"],
});

const nonMatching = createMockCharacter({
  id: "badanon-non-matching",
  name: "Gaston",
  cost: 2,
});

describe("Bad-Anon - Villain Support Center", () => {
  it("grants Villains here an ability to play a same-name character for free", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        badanonVillainSupportCenter,
        { card: ratiganHost, atLocation: badanonVillainSupportCenter },
      ],
      hand: [ratiganGuest],
      inkwell: 3,
      deck: 1,
    });

    expect(
      testEngine.asPlayerOne().activateAbility(ratiganHost, {
        ability: "THERE'S NO ONE I'D RATHER BE THAN ME",
        targets: [ratiganGuest],
      }).success,
    ).toBe(true);

    expect(testEngine.asPlayerOne().getCardZone(ratiganGuest)).toBe("play");
    expect(testEngine.asPlayerOne().getCardZone(ratiganHost)).toBe("play");
  });

  it("does not grant the ability to non-Villain characters", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        badanonVillainSupportCenter,
        { card: nonVillainCharacter, atLocation: badanonVillainSupportCenter },
      ],
      hand: [ratiganGuest],
      inkwell: 3,
      deck: 1,
    });

    expect(
      testEngine.asPlayerOne().activateAbility(nonVillainCharacter, {
        ability: "THERE'S NO ONE I'D RATHER BE THAN ME",
        targets: [ratiganGuest],
      }).success,
    ).toBe(false);
  });

  it("does not allow playing a character with a different name", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        badanonVillainSupportCenter,
        { card: ratiganHost, atLocation: badanonVillainSupportCenter },
      ],
      hand: [differentNameVillain],
      inkwell: 3,
      deck: 1,
    });

    expect(
      testEngine.asPlayerOne().activateAbility(ratiganHost, {
        ability: "THERE'S NO ONE I'D RATHER BE THAN ME",
        targets: [differentNameVillain],
      }).success,
    ).toBe(false);
  });

  describe("used without naming a card first", () => {
    const secondGuest = createMockCharacter({
      id: "badanon-ratigan-guest-2",
      name: "Ratigan",
      version: "Second Guest",
      cost: 6,
      classifications: ["Storyborn", "Villain"],
    });

    function activateWithHand(hand: (typeof ratiganGuest)[]) {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [
          badanonVillainSupportCenter,
          { card: ratiganHost, atLocation: badanonVillainSupportCenter },
        ],
        hand,
        inkwell: 3,
        deck: 1,
      });
      expect(
        testEngine.asPlayerOne().activateAbility(ratiganHost, {
          ability: "THERE'S NO ONE I'D RATHER BE THAN ME",
        }),
      ).toBeSuccessfulCommand();
      return testEngine;
    }

    it("does not leave the player stuck when no card in hand has the name", () => {
      const testEngine = activateWithHand([differentNameVillain, nonMatching]);

      expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(0);
      expect(testEngine.asPlayerOne().getCardZone(differentNameVillain)).toBe("hand");
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    });

    it("offers only cards with the name, and refuses the others", () => {
      const testEngine = activateWithHand([ratiganGuest, secondGuest, differentNameVillain]);

      const [pending] = testEngine.asPlayerOne().getPendingEffects();
      const context = pending?.selectionContext;
      expect(context?.kind).toBe("target-selection");
      expect(
        [...(context?.kind === "target-selection" ? context.cardCandidateIds : [])].sort(),
      ).toEqual(
        [ratiganGuest, secondGuest]
          .map((card) => testEngine.findCardInstanceId(card, "hand", PLAYER_ONE))
          .sort(),
      );
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(ratiganHost, { targets: [differentNameVillain] }),
      ).not.toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(ratiganHost, { targets: [secondGuest] }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(secondGuest)).toBe("play");
    });
  });
});
