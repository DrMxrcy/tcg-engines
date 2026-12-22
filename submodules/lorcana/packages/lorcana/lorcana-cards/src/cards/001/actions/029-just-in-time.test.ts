import { describe, expect, it } from "bun:test";
import { createMockCharacter, LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { captainColonelsLieutenant, simbaProtectiveCub, teKTheBurningOne } from "../characters";
import { justInTime } from "./029-just-in-time";

const tooExpensive = createMockCharacter({ id: "just-in-time-six", name: "Six", cost: 6 });

function declineLogs(testEngine: LorcanaMultiplayerTestEngine) {
  return JSON.stringify(testEngine.asServer().getMoveLogHistory()).split(
    "lorcana.effect.resolve.optionalSelection.rejected",
  ).length;
}

describe("Just in Time", () => {
  it("is played by the bot only with a character to play", () => {
    const botPlays = (hand: (typeof justInTime | typeof tooExpensive)[]) =>
      LorcanaMultiplayerTestEngine.createWithFixture({ hand, inkwell: justInTime.cost, deck: 3 })
        .asServer()
        .enumerateAutomatedActionsForCurrentActor()
        .candidates.flatMap((candidate) => (candidate.family === "playCard" ? [candidate] : []))
        .filter((candidate) => candidate.resolveOptional !== undefined || !candidate.targets);

    const withCharacter = botPlays([justInTime, captainColonelsLieutenant as never]);
    expect(withCharacter.some((candidate) => candidate.resolveOptional === true)).toBe(true);
    expect(withCharacter.some((candidate) => candidate.resolveOptional === false)).toBe(false);
    expect(botPlays([justInTime, tooExpensive])).toEqual([]);
  });

  it("logs the same decline whether the player declines or has no character to play", () => {
    const declined = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [justInTime, captainColonelsLieutenant],
      inkwell: justInTime.cost,
      deck: 3,
    });
    expect(declined.asPlayerOne().playCard(justInTime)).toBeSuccessfulCommand();
    expect(
      declined.asPlayerOne().resolveNextPending({ resolveOptional: false }),
    ).toBeSuccessfulCommand();

    const skipped = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [justInTime, tooExpensive],
      inkwell: justInTime.cost,
      deck: 3,
    });
    expect(skipped.asPlayerOne().playCard(justInTime)).toBeSuccessfulCommand();
    expect(skipped.asPlayerOne()).toHavePendingEffectCount(0);

    expect(declineLogs(declined)).toBeGreaterThan(1);
    expect(declineLogs(skipped)).toBe(declineLogs(declined));
  });

  it("plays a character with cost 5 or less for free", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [justInTime, captainColonelsLieutenant],
      inkwell: justInTime.cost,
    });
    const captainId = testEngine.findCardInstanceId(captainColonelsLieutenant, "hand", "p1");

    expect(
      testEngine.asPlayerOne().playCard(justInTime, {
        resolveOptional: true,
        targets: [captainId],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(justInTime)).toEqual("discard");
    expect(testEngine.asPlayerOne().getCardZone(captainColonelsLieutenant)).toEqual("play");
  });

  it("lets a Bodyguard character enter play exerted", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [justInTime, simbaProtectiveCub],
      inkwell: justInTime.cost,
    });
    const simbaId = testEngine.findCardInstanceId(simbaProtectiveCub, "hand", "p1");

    expect(
      testEngine.asPlayerOne().playCard(justInTime, {
        resolveOptional: true,
        enterPlayExerted: true,
        targets: [simbaId],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(simbaProtectiveCub)).toEqual("play");
    expect(testEngine.asPlayerOne().isExerted(simbaProtectiveCub)).toEqual(true);
  });

  it("lets a Bodyguard character enter play ready from the pending free-play prompt", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [justInTime, simbaProtectiveCub],
      inkwell: justInTime.cost,
    });
    const simbaId = testEngine.findCardInstanceId(simbaProtectiveCub, "hand", "p1");

    expect(testEngine.asPlayerOne().playCard(justInTime)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolveNextPending({
        resolveOptional: true,
        targets: [simbaId],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(justInTime)).toEqual("discard");
    expect(testEngine.asPlayerOne().getCardZone(simbaProtectiveCub)).toEqual("play");
    expect(testEngine.asPlayerOne().isExerted(simbaProtectiveCub)).toEqual(false);
  });

  it("lets a Bodyguard character enter play exerted from the pending free-play prompt", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [justInTime, simbaProtectiveCub],
      inkwell: justInTime.cost,
    });
    const simbaId = testEngine.findCardInstanceId(simbaProtectiveCub, "hand", "p1");

    expect(testEngine.asPlayerOne().playCard(justInTime)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolveNextPending({
        resolveOptional: true,
        enterPlayExerted: true,
        targets: [simbaId],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(justInTime)).toEqual("discard");
    expect(testEngine.asPlayerOne().getCardZone(simbaProtectiveCub)).toEqual("play");
    expect(testEngine.asPlayerOne().isExerted(simbaProtectiveCub)).toEqual(true);
  });

  it("does not play a character with cost greater than 5 for free", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [justInTime, teKTheBurningOne],
      inkwell: justInTime.cost,
    });

    expect(testEngine.asPlayerOne().playCard(justInTime)).toBeSuccessfulCommand();

    // The only character in hand costs more than 5, so there is nothing to ask.
    expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(0);

    expect(testEngine.asPlayerOne().getCardZone(justInTime)).toEqual("discard");
    expect(testEngine.asPlayerOne().getCardZone(teKTheBurningOne)).toEqual("hand");
  });

  it("can decline the optional free play", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [justInTime, captainColonelsLieutenant],
      inkwell: justInTime.cost,
    });
    const captainId = testEngine.findCardInstanceId(captainColonelsLieutenant, "hand", "p1");

    expect(
      testEngine.asPlayerOne().playCard(justInTime, {
        resolveOptional: false,
        targets: [captainId],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(justInTime)).toEqual("discard");
    expect(testEngine.asPlayerOne().getCardZone(captainColonelsLieutenant)).toEqual("hand");
  });
});
