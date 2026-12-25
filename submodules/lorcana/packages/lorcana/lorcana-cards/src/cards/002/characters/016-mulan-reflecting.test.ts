import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import { mulanReflecting } from "./016-mulan-reflecting";
import { bibbidiBobbidiBoo } from "../../002/actions/096-bibbidi-bobbidi-boo";
import { gastonBaritoneBully } from "./008-gaston-baritone-bully";
import { bePrepared } from "../../001/actions/128-be-prepared";

describe("Mulan - Reflecting", () => {
  it("HONOR TO THE ANCESTORS - When quests, reveals top card. If song, play for free.", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: mulanReflecting }],
      deck: [
        { card: bibbidiBobbidiBoo }, // Top card is song
      ],
    });

    const mulanId = testEngine.findCardInstanceId(mulanReflecting, "play");
    const songId = testEngine.findCardInstanceId(bibbidiBobbidiBoo, "deck");

    // Quest with Mulan
    testEngine.asPlayerOne().quest(mulanId);

    // Resolve the triggered ability bag
    testEngine.asPlayerOne().resolvePendingByCard(mulanReflecting, { resolveOptional: true });

    // Resolve the scry — choose to play the song for free
    testEngine.asPlayerOne().resolveNextPending({
      destinations: [{ zone: "play", cards: [songId] }],
    });

    // Bibbidi Bobbidi Boo needs a target to bounce to hand
    let pendingChoice = testEngine.asPlayerOne().getPendingChoice();
    if (pendingChoice) {
      testEngine.asPlayerOne().resolveNextPending({ targets: [mulanId] });
    }

    // Mulan should be back in hand, and Song should no longer be in deck.
    const songZone = testEngine.asServer().getState().ctx.zones.private.cardIndex[songId]?.zoneKey;
    expect(songZone?.startsWith("deck")).toBe(false);

    const mulanZone = testEngine.asServer().getState().ctx.zones.private.cardIndex[
      mulanId
    ]?.zoneKey;
    expect(mulanZone?.startsWith("hand")).toBe(true);
  });

  it("HONOR TO THE ANCESTORS - When quests, reveals top card. If NOT song, put on top.", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: mulanReflecting }],
      deck: [
        { card: gastonBaritoneBully }, // Top card is character
      ],
    });

    const mulanId = testEngine.findCardInstanceId(mulanReflecting, "play");
    const gastonId = testEngine.findCardInstanceId(gastonBaritoneBully, "deck");

    // Quest with Mulan
    testEngine.asPlayerOne().quest(mulanId);

    // Resolve triggers
    testEngine.asPlayerOne().resolvePendingByCard(mulanReflecting, { resolveOptional: true });

    // Non-song doesn't match the play filter — resolve scry with no selection
    testEngine.asPlayerOne().resolveNextPending({ destinations: [] });

    const gastonZone = testEngine.asServer().getState().ctx.zones.private.cardIndex[
      gastonId
    ]?.zoneKey;
    expect(gastonZone?.startsWith("deck")).toBe(true);
  });

  it("may leave the top card unrevealed", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: mulanReflecting, isDrying: false }],
      deck: [bePrepared],
    });
    const player = testEngine.asPlayerOne();
    const topId = testEngine.findCardInstanceId(bePrepared, "deck", PLAYER_ONE);
    expect(player.quest(mulanReflecting)).toBeSuccessfulCommand();
    expect(player.resolveOnlyBag({ resolveOptional: false })).toBeSuccessfulCommand();
    expect(player.getPendingEffects()).toHaveLength(0);
    const publicLog = testEngine
      .getServerEngine()
      .getRuntime()
      .getMoveLogHistory()
      .flatMap((entry) => entry.public);
    expect(JSON.stringify(publicLog)).not.toContain(topId);
  });

  it("ruling: a revealed song you choose not to play is returned to the top of your deck", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: mulanReflecting, isDrying: false }],
      deck: [bePrepared, bePrepared],
    });

    const deckBefore = testEngine.getCardInstanceIdsInZone("deck", PLAYER_ONE);

    expect(testEngine.asPlayerOne().quest(mulanReflecting)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().resolvePendingByCard(mulanReflecting, { resolveOptional: true })).toBeSuccessfulCommand();

    // Decline to play the revealed song.
    expect(
      testEngine.asPlayerOne().resolveNextPending({ destinations: [] }),
    ).toBeSuccessfulCommand();

    // The song was not played: Be Prepared did not resolve and nothing went to the discard.
    expect(testEngine.asPlayerOne().getCardZone(mulanReflecting)).toBe("play");
    expect(testEngine.getCardInstanceIdsInZone("discard", PLAYER_ONE)).toHaveLength(0);
    // The card is back on top of the deck: deck order is unchanged.
    expect(testEngine.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toEqual(deckBefore);
  });
});
