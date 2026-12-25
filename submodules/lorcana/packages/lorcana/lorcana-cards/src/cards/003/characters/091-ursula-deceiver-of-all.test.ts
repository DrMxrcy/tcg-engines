import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import {
  aladdinPrinceAli,
  arielOnHumanLegs,
  friendsOnTheOtherSide,
  healingGlow,
  mickeyMouseTrueFriend,
  simbaProtectiveCub,
  tinkerBellPeterPansAlly,
} from "../../001";
import { ursulaDeceiverOfAll } from "./091-ursula-deceiver-of-all";
import { letTheStormRageOn } from "../../002/actions/199-let-the-storm-rage-on";
import { theBossIsOnARoll } from "../actions/063-the-boss-is-on-a-roll";

describe("Ursula - Deceiver of All", () => {
  it("replays the sung song from discard for free and then puts it on the bottom of the deck", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [friendsOnTheOtherSide],
      play: [{ card: ursulaDeceiverOfAll, isDrying: false }],
      deck: 4,
    });

    expect(
      testEngine.asPlayerOne().singSong(friendsOnTheOtherSide, ursulaDeceiverOfAll).success,
    ).toBe(true);
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

    const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
    expect(testEngine.asPlayerOne().resolvePendingByCard(ursulaDeceiverOfAll).success).toBe(true);

    expect(testEngine.asPlayerOne().getCardZone(friendsOnTheOtherSide)).toBe("deck");
    expect(testEngine.asPlayerOne().getZonesCardCount()).toEqual(
      expect.objectContaining({
        hand: 4,
        deck: 1,
        discard: 0,
      }),
    );
  });

  it("offers and accepts only the song she sang, not another song in the discard", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [friendsOnTheOtherSide],
      play: [{ card: ursulaDeceiverOfAll, isDrying: false }],
      discard: [theBossIsOnARoll, friendsOnTheOtherSide],
      deck: 8,
    });
    const player = testEngine.asPlayerOne();
    const [bossId, otherCopyId] = testEngine.getCardInstanceIdsInZone("discard", PLAYER_ONE);
    const sungId = testEngine.findCardInstanceId(friendsOnTheOtherSide, "hand", PLAYER_ONE);

    expect(player.singSong(sungId, ursulaDeceiverOfAll)).toBeSuccessfulCommand();
    for (const otherSong of [bossId!, otherCopyId!]) {
      player.resolveOnlyBag({ resolveOptional: true, targets: [otherSong] });
      expect(testEngine.getCardInstanceIdsInZone("discard", PLAYER_ONE)).toContain(otherSong);
    }
    if (player.getBagCount() > 0) {
      expect(player.resolveOnlyBag({ resolveOptional: true })).toBeSuccessfulCommand();
    }
    expect(testEngine.getCardInstanceIdsInZone("deck", PLAYER_ONE)[0]).toBe(sungId);
    expect(testEngine.getCardInstanceIdsInZone("discard", PLAYER_ONE)).toEqual([
      bossId!,
      otherCopyId!,
    ]);
  });

  it("ruling: What a Deal replays the song immediately or not at all; it can't be saved for later in the turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [friendsOnTheOtherSide],
      play: [{ card: ursulaDeceiverOfAll, isDrying: false }],
      inkwell: friendsOnTheOtherSide.cost,
      deck: 4,
    });

    expect(
      testEngine.asPlayerOne().singSong(friendsOnTheOtherSide, ursulaDeceiverOfAll),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
    expect(
      testEngine.asPlayerOne().resolveOnlyBag({ resolveOptional: false }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    expect(testEngine.asPlayerOne().getCardZone(friendsOnTheOtherSide)).toBe("discard");
    expect(testEngine.asPlayerOne().canPlayCard(friendsOnTheOtherSide)).toBe(false);
  });

  it("ruling: if Let the Storm Rage On banishes Ursula, What a Deal still replays it and you still draw", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [letTheStormRageOn],
      play: [{ card: ursulaDeceiverOfAll, damage: 1, isDrying: false }],
      deck: 4,
    });
    const ursulaId = testEngine.findCardInstanceId(ursulaDeceiverOfAll, "play", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().playCard(letTheStormRageOn, {
        cost: { cost: "sing", singer: ursulaId },
        targets: [ursulaId],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(ursulaDeceiverOfAll)).toBe("discard");
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

    expect(
      testEngine.asPlayerOne().resolveOnlyBag({ resolveOptional: true }),
    ).toBeSuccessfulCommand();

    // No character to damage the second time, but the song still draws a card.
    expect(testEngine.asPlayerOne().getCardZone(letTheStormRageOn)).toBe("deck");
    expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 2, deck: 3 });
  });

  it("ruling: The Boss Is on a Roll replayed with What a Deal ends up as the bottom-most card of the deck", () => {
    // deck array: index 0 = bottom, last = top
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [theBossIsOnARoll],
      play: [{ card: ursulaDeceiverOfAll, isDrying: false }],
      deck: [
        mickeyMouseTrueFriend,
        aladdinPrinceAli,
        arielOnHumanLegs,
        simbaProtectiveCub,
        healingGlow,
        tinkerBellPeterPansAlly,
      ],
    });
    const ursulaId = testEngine.findCardInstanceId(ursulaDeceiverOfAll, "play", PLAYER_ONE);

    expect(
      testEngine.asPlayerOne().playCard(theBossIsOnARoll, {
        cost: { cost: "sing", singer: ursulaId },
      }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolveNextPending({
        destinations: [
          {
            zone: "deck-top",
            cards: [tinkerBellPeterPansAlly, healingGlow, simbaProtectiveCub, arielOnHumanLegs],
          },
          { zone: "deck-bottom", cards: [aladdinPrinceAli] },
        ],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

    expect(
      testEngine.asPlayerOne().resolveOnlyBag({
        resolveOptional: true,
      }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolveNextPending({
        destinations: [
          {
            zone: "deck-top",
            cards: [tinkerBellPeterPansAlly, healingGlow, simbaProtectiveCub, arielOnHumanLegs],
          },
          { zone: "deck-bottom", cards: [mickeyMouseTrueFriend] },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE).slice(0, 3)).toEqual([
      theBossIsOnARoll.id,
      mickeyMouseTrueFriend.id,
      aladdinPrinceAli.id,
    ]);
  });
});
