import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { donaldDuckBoisterousFowl, tamatoaDrabLittleCrab } from "../../001";
import { cheshireCatAlwaysGrinning, flynnRiderConfidentVagabond } from "../characters";
import { bibbidiBobbidiBoo } from "./096-bibbidi-bobbidi-boo";
import { mickeyMouseArtfulRogue, mickeyMouseBraveLittleTailor } from "../../001/characters";

const bibbidiCostSeven = createMockCharacter({
  id: "bibbidi-cost-seven",
  name: "Cost Seven",
  cost: 7,
});
const bibbidiCostEight = createMockCharacter({
  id: "bibbidi-cost-eight",
  name: "Cost Eight",
  cost: 8,
});

describe("Bibbidi Bobbidi Boo", () => {
  it("returns your chosen character to play a character with the same cost for free", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [bibbidiBobbidiBoo, cheshireCatAlwaysGrinning],
      inkwell: bibbidiBobbidiBoo.cost,
      play: [tamatoaDrabLittleCrab],
    });
    const returnId = testEngine.findCardInstanceId(tamatoaDrabLittleCrab, "play", "p1");
    const playId = testEngine.findCardInstanceId(cheshireCatAlwaysGrinning, "hand", "p1");

    expect(
      testEngine.asPlayerOne().playCard(bibbidiBobbidiBoo, {
        targets: [returnId, playId],
      }).success,
    ).toBe(true);

    expect(testEngine.asPlayerOne().getCardZone(returnId)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(playId)).toBe("play");
  });

  it("returns your chosen character to play a lower-cost character for free", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [bibbidiBobbidiBoo, flynnRiderConfidentVagabond],
      inkwell: bibbidiBobbidiBoo.cost,
      play: [cheshireCatAlwaysGrinning],
    });
    const returnId = testEngine.findCardInstanceId(cheshireCatAlwaysGrinning, "play", "p1");
    const playId = testEngine.findCardInstanceId(flynnRiderConfidentVagabond, "hand", "p1");

    expect(
      testEngine.asPlayerOne().playCard(bibbidiBobbidiBoo, {
        targets: [returnId, playId],
      }).success,
    ).toBe(true);

    expect(testEngine.asPlayerOne().getCardZone(returnId)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(playId)).toBe("play");
  });

  it("allows a different ink type character with the same cost", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [bibbidiBobbidiBoo, donaldDuckBoisterousFowl],
      inkwell: bibbidiBobbidiBoo.cost,
      play: [tamatoaDrabLittleCrab],
    });
    const returnId = testEngine.findCardInstanceId(tamatoaDrabLittleCrab, "play", "p1");
    const playId = testEngine.findCardInstanceId(donaldDuckBoisterousFowl, "hand", "p1");

    expect(
      testEngine.asPlayerOne().playCard(bibbidiBobbidiBoo, {
        targets: [returnId, playId],
      }).success,
    ).toBe(true);

    expect(testEngine.asPlayerOne().getCardZone(returnId)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(playId)).toBe("play");
  });

  it("does not play a higher-cost character or replay the returned character", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [bibbidiBobbidiBoo, cheshireCatAlwaysGrinning],
      inkwell: bibbidiBobbidiBoo.cost,
      play: [flynnRiderConfidentVagabond],
    });
    const returnId = testEngine.findCardInstanceId(flynnRiderConfidentVagabond, "play", "p1");
    const invalidPlayId = testEngine.findCardInstanceId(cheshireCatAlwaysGrinning, "hand", "p1");

    expect(
      testEngine.asPlayerOne().playCard(bibbidiBobbidiBoo, {
        targets: [returnId, invalidPlayId],
      }).success,
    ).toBe(true);

    expect(testEngine.asPlayerOne().getCardZone(returnId)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(invalidPlayId)).toBe("hand");
  });

  it("returns the chosen character but does NOT auto-play when no explicit play target is supplied", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [bibbidiBobbidiBoo, cheshireCatAlwaysGrinning],
      inkwell: bibbidiBobbidiBoo.cost,
      play: [tamatoaDrabLittleCrab],
    });
    const returnId = testEngine.findCardInstanceId(tamatoaDrabLittleCrab, "play", "p1");
    const playId = testEngine.findCardInstanceId(cheshireCatAlwaysGrinning, "hand", "p1");

    expect(
      testEngine.asPlayerOne().playCard(bibbidiBobbidiBoo, {
        targets: [returnId],
      }).success,
    ).toBe(true);

    expect(testEngine.asPlayerOne().getCardZone(returnId)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(playId)).toBe("hand");
  });

  // Judges, 2026-07-24: the hand is private, so the player may play nothing. Plan 396.
  it.each([
    { name: "no", answer: { resolveOptional: false } },
    { name: "an empty list", answer: { targets: [] as string[] } },
  ])(
    "lets the player play nothing: $name",
    ({ answer }: { answer: { resolveOptional?: boolean; targets?: string[] } }) => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [bibbidiBobbidiBoo, cheshireCatAlwaysGrinning],
        inkwell: bibbidiBobbidiBoo.cost,
        play: [tamatoaDrabLittleCrab],
      });
      const one = testEngine.asPlayerOne();
      const returnId = testEngine.findCardInstanceId(tamatoaDrabLittleCrab, "play", "p1");
      expect(one.playCard(bibbidiBobbidiBoo, { targets: [returnId] })).toBeSuccessfulCommand();
      expect(one.resolveNextPending(answer)).toBeSuccessfulCommand();
      expect(one.getPendingEffects()).toHaveLength(0);
      expect(one.getCardZone(returnId)).toBe("hand");
      expect(one.getCardZone(cheshireCatAlwaysGrinning)).toBe("hand");
    },
  );

  it("does offer the returned character as the follow-up character to play", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [bibbidiBobbidiBoo, cheshireCatAlwaysGrinning],
      inkwell: bibbidiBobbidiBoo.cost,
      play: [tamatoaDrabLittleCrab],
    });
    const returnId = testEngine.findCardInstanceId(tamatoaDrabLittleCrab, "play", "p1");
    const playId = testEngine.findCardInstanceId(cheshireCatAlwaysGrinning, "hand", "p1");

    expect(
      testEngine.asPlayerOne().playCard(bibbidiBobbidiBoo, {
        targets: [returnId],
      }),
    ).toBeSuccessfulCommand();

    const [pendingEffect] = testEngine.asPlayerOne().getPendingEffects();
    expect(pendingEffect?.selectionContext?.kind).toBe("target-selection");
    if (pendingEffect?.selectionContext?.kind === "target-selection") {
      expect(pendingEffect.selectionContext.cardCandidateIds).toContain(playId);
      expect(pendingEffect.selectionContext.cardCandidateIds).toContain(returnId);
    }
  });

  it("ruling: returning a shifted Mickey Mouse - Artful Rogue allows a character of cost 7 or lower", () => {
    const setup = () =>
      LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [bibbidiBobbidiBoo, bibbidiCostSeven, bibbidiCostEight],
        inkwell: bibbidiBobbidiBoo.cost,
        play: [{ card: mickeyMouseArtfulRogue, cardsUnder: [mickeyMouseBraveLittleTailor] }],
      });

    // Cost 7 (Artful Rogue's cost) is allowed.
    const allowed = setup();
    const returnId = allowed.findCardInstanceId(mickeyMouseArtfulRogue, "play", "p1");
    const sevenId = allowed.findCardInstanceId(bibbidiCostSeven, "hand", "p1");
    expect(
      allowed.asPlayerOne().playCard(bibbidiBobbidiBoo, { targets: [returnId, sevenId] }),
    ).toBeSuccessfulCommand();
    expect(allowed.asPlayerOne().getCardZone(returnId)).toBe("hand");
    expect(allowed.asPlayerOne().getCardZone(sevenId)).toBe("play");

    // Cost 8 (the Brave Little Tailor under it) is not.
    const denied = setup();
    const deniedReturnId = denied.findCardInstanceId(mickeyMouseArtfulRogue, "play", "p1");
    const eightId = denied.findCardInstanceId(bibbidiCostEight, "hand", "p1");
    denied.asPlayerOne().playCard(bibbidiBobbidiBoo, { targets: [deniedReturnId, eightId] });
    expect(denied.asPlayerOne().getCardZone(eightId)).toBe("hand");
  });
});
