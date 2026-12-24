import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { hadesDoubleDealer } from "./074-hades-double-dealer";

const mickeyBraveLittleTailor = createMockCharacter({
  id: "hades-double-dealer-mickey-brave-little-tailor",
  name: "Mickey Mouse",
  cost: 8,
});

const mickeyMouseTrueFriend = createMockCharacter({
  id: "hades-double-dealer-mickey-mouse-true-friend",
  name: "Mickey Mouse",
  version: "True Friend",
  cost: 3,
});

const mickeyMouseSteamboatPilot = createMockCharacter({
  id: "hades-double-dealer-mickey-mouse-steamboat-pilot",
  name: "Mickey Mouse",
  version: "Steamboat Pilot",
  cost: 5,
});

const madamMimFox = createMockCharacter({
  id: "hades-double-dealer-madam-mim-fox",
  name: "Madam Mim",
  cost: 3,
});

describe("Hades - Double Dealer", () => {
  describe("HERE'S THE TRADE-OFF - {E}, Banish one of your other characters - Play a character with the same name as the banished character for free.", () => {
    it("banishes another one of your characters and plays a same-name character from your hand for free", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hadesDoubleDealer, mickeyBraveLittleTailor],
        hand: [mickeyMouseTrueFriend, madamMimFox],
      });

      expect(
        testEngine.asPlayerOne().activateAbility(hadesDoubleDealer, {
          ability: "HERE'S THE TRADE-OFF",
          costs: {
            banishCharacters: [
              testEngine.findCardInstanceId(mickeyBraveLittleTailor, "play", "player_one"),
            ],
          },
          targets: [mickeyMouseTrueFriend],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(mickeyBraveLittleTailor)).toBe("discard");
      expect(testEngine.asPlayerOne().getCardZone(mickeyMouseTrueFriend)).toBe("play");
      expect(testEngine.asPlayerOne().getCardZone(madamMimFox)).toBe("hand");
      expect(testEngine.asPlayerOne().isExerted(hadesDoubleDealer)).toBe(true);
    });

    it("accepts the chosen card when the only possible banish is left out of the move", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hadesDoubleDealer, mickeyBraveLittleTailor],
        hand: [mickeyMouseTrueFriend],
      });

      expect(
        testEngine.asPlayerOne().activateAbility(hadesDoubleDealer, {
          ability: "HERE'S THE TRADE-OFF",
          targets: [mickeyMouseTrueFriend],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(mickeyBraveLittleTailor)).toBe("discard");
      expect(testEngine.asPlayerOne().getCardZone(mickeyMouseTrueFriend)).toBe("play");
    });

    it("lets you choose which same-name character to play when your hand holds two different ones", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hadesDoubleDealer, mickeyBraveLittleTailor],
        hand: [mickeyMouseTrueFriend, mickeyMouseSteamboatPilot, madamMimFox],
      });
      const trueFriendId = testEngine.findCardInstanceId(
        mickeyMouseTrueFriend,
        "hand",
        "player_one",
      );
      const steamboatPilotId = testEngine.findCardInstanceId(
        mickeyMouseSteamboatPilot,
        "hand",
        "player_one",
      );

      expect(
        testEngine.asPlayerOne().activateAbility(hadesDoubleDealer, {
          ability: "HERE'S THE TRADE-OFF",
          costs: {
            banishCharacters: [
              testEngine.findCardInstanceId(mickeyBraveLittleTailor, "play", "player_one"),
            ],
          },
        }),
      ).toBeSuccessfulCommand();

      // Neither Mickey Mouse is played automatically: the player picks one.
      expect(testEngine.asPlayerOne().getCardZone(mickeyMouseTrueFriend)).toBe("hand");
      expect(testEngine.asPlayerOne().getCardZone(mickeyMouseSteamboatPilot)).toBe("hand");

      const [pendingEffect] = testEngine.asPlayerOne().getPendingEffects();
      expect(pendingEffect?.selectionContext?.kind).toBe("target-selection");
      if (pendingEffect?.selectionContext?.kind !== "target-selection") {
        throw new Error("expected a target-selection picker");
      }
      expect([...pendingEffect.selectionContext.cardCandidateIds].sort()).toEqual(
        [trueFriendId, steamboatPilotId].sort(),
      );

      expect(
        testEngine.asPlayerOne().resolvePendingByCard(hadesDoubleDealer, {
          targets: [steamboatPilotId],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(mickeyMouseSteamboatPilot)).toBe("play");
      expect(testEngine.asPlayerOne().getCardZone(mickeyMouseTrueFriend)).toBe("hand");
      expect(testEngine.asPlayerOne().getCardZone(madamMimFox)).toBe("hand");
    });

    it("still plays the only same-name character without a picker", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hadesDoubleDealer, mickeyBraveLittleTailor],
        hand: [mickeyMouseTrueFriend, madamMimFox],
      });

      expect(
        testEngine.asPlayerOne().activateAbility(hadesDoubleDealer, {
          ability: "HERE'S THE TRADE-OFF",
          costs: {
            banishCharacters: [
              testEngine.findCardInstanceId(mickeyBraveLittleTailor, "play", "player_one"),
            ],
          },
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(mickeyMouseTrueFriend)).toBe("play");
      expect(testEngine.asPlayerOne().getCardZone(madamMimFox)).toBe("hand");
    });

    // CR 4.4.2, 1.5.3: an ability whose cost can't be paid can't be used, so it isn't offered.
    it("is offered only while Hades is ready and dry", () => {
      const offered = (hades: { exerted?: boolean; isDrying?: boolean }) => {
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
          play: [{ card: hadesDoubleDealer, ...hades }, mickeyBraveLittleTailor, madamMimFox],
          hand: [mickeyMouseTrueFriend],
        });
        const player = testEngine.asPlayerOne();
        const hadesId = testEngine.findCardInstanceId(hadesDoubleDealer, "play", "player_one");
        const move = player.getAvailableMoves().find((m) => m.moveId === "activateAbility");
        return (
          (move?.selectableCardIds?.includes(hadesId) ?? false) &&
          player.getMoveOptions("activateAbility", hadesId).length > 0
        );
      };

      expect(offered({})).toBe(true);
      expect(offered({ exerted: true })).toBe(false);
      expect(offered({ isDrying: true })).toBe(false);
    });

    it("does not let you banish Hades himself as the character cost", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hadesDoubleDealer],
        hand: [mickeyMouseTrueFriend],
      });

      expect(
        testEngine.asPlayerOne().activateAbility(hadesDoubleDealer, {
          ability: "HERE'S THE TRADE-OFF",
          costs: {
            banishCharacters: [
              testEngine.findCardInstanceId(hadesDoubleDealer, "play", "player_one"),
            ],
          },
          targets: [mickeyMouseTrueFriend],
        }).success,
      ).toBe(false);
    });

    it("does not let you play a character with a different name than the banished character", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hadesDoubleDealer, mickeyBraveLittleTailor],
        hand: [madamMimFox],
      });

      testEngine.asPlayerOne().activateAbility(hadesDoubleDealer, {
        ability: "HERE'S THE TRADE-OFF",
        costs: {
          banishCharacters: [
            testEngine.findCardInstanceId(mickeyBraveLittleTailor, "play", "player_one"),
          ],
        },
        targets: [madamMimFox],
      });

      expect(testEngine.asPlayerOne().getCardZone(mickeyBraveLittleTailor)).toBe("play");
      expect(testEngine.asPlayerOne().getCardZone(madamMimFox)).toBe("hand");
      expect(testEngine.asPlayerOne().getCardZone(hadesDoubleDealer)).toBe("play");
      expect(testEngine.asPlayerOne().isExerted(hadesDoubleDealer)).toBe(false);
    });
  });
});
