import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import {
  friendsOnTheOtherSide,
  healingGlow,
  simbaProtectiveCub,
  tinkerBellPeterPansAlly,
} from "../../001";
import { invitedToTheBall } from "./029-invited-to-the-ball";

describe("Invited to the Ball", () => {
  it("puts revealed character cards into your hand and bottoms the rest in order", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [invitedToTheBall],
      inkwell: invitedToTheBall.cost,
      deck: [healingGlow, simbaProtectiveCub],
    });

    expect(
      testEngine.asPlayerOne().playCard(invitedToTheBall, {
        destinations: [
          {
            zone: "hand",
            cards: [simbaProtectiveCub],
          },
          {
            zone: "deck-bottom",
            cards: [healingGlow],
          },
        ],
      }).success,
    ).toBe(true);

    expect(testEngine.asPlayerOne().getCardZone(simbaProtectiveCub)).toBe("hand");
    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([healingGlow.id]);
  });

  it("puts a revealed character into the hand when the answer leaves it out or bottoms it", () => {
    for (const destinations of [
      [{ zone: "deck-bottom" as const, cards: [healingGlow, tinkerBellPeterPansAlly] }],
      [],
    ]) {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [invitedToTheBall],
        inkwell: invitedToTheBall.cost,
        deck: [healingGlow, tinkerBellPeterPansAlly],
      });
      const player = testEngine.asPlayerOne();
      if (destinations.length > 0) {
        expect(player.playCard(invitedToTheBall, { destinations })).not.toBeSuccessfulCommand();
        continue;
      }
      expect(player.playCard(invitedToTheBall)).toBeSuccessfulCommand();
      expect(player.resolveNextPending({ destinations })).toBeSuccessfulCommand();
      expect(player.getCardZone(tinkerBellPeterPansAlly)).toBe("hand");
      expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([healingGlow.id]);
    }
  });

  it("can bottom both revealed cards when neither is a character", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [invitedToTheBall],
      inkwell: invitedToTheBall.cost,
      deck: [healingGlow, friendsOnTheOtherSide],
    });

    expect(
      testEngine.asPlayerOne().playCard(invitedToTheBall, {
        destinations: [
          {
            zone: "deck-bottom",
            cards: [friendsOnTheOtherSide, healingGlow],
          },
        ],
      }).success,
    ).toBe(true);

    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      healingGlow.id,
      friendsOnTheOtherSide.id,
    ]);
  });
});
