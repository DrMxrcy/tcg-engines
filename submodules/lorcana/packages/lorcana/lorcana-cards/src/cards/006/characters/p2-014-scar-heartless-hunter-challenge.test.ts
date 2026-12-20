import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { scarHeartlessHunterP2Challenge } from "./p2-014-scar-heartless-hunter-challenge";
import { tianaCelebratingPrincess } from "../../002/characters/196-tiana-celebrating-princess";

const ownCharacter = createMockCharacter({
  id: "scar-heartless-hunter-p2-own-char",
  name: "Own Character",
  cost: 2,
  strength: 2,
  willpower: 4,
});

const opposingCharacter = createMockCharacter({
  id: "scar-heartless-hunter-p2-opposing-char",
  name: "Opposing Character",
  cost: 2,
  strength: 2,
  willpower: 4,
});

describe("Scar - Heartless Hunter (challenge promo)", () => {
  it("TEETH AND AMBITIONS - deals 2 damage to chosen character of yours to deal 2 damage to another chosen character", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [scarHeartlessHunterP2Challenge],
        inkwell: scarHeartlessHunterP2Challenge.cost,
        play: [ownCharacter],
      },
      {
        play: [opposingCharacter],
      },
    );

    const ownCharId = testEngine.findCardInstanceId(ownCharacter, "play", "p1");
    const opposingCharId = testEngine.findCardInstanceId(opposingCharacter, "play", "p2");

    expect(
      testEngine.asPlayerOne().playCard(scarHeartlessHunterP2Challenge),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(scarHeartlessHunterP2Challenge, {
        targets: [ownCharId, opposingCharId],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getDamage(ownCharacter)).toBe(2);
    expect(testEngine.asPlayerTwo().getDamage(opposingCharacter)).toBe(2);
  });

  // Ruling (Teeth and Ambitions FAQ 2, CR 6.1.5.1): the first damage is a cost; Resist reducing it to 0 does not stop the second.
  it("TEETH AND AMBITIONS - second damage is still dealt when Resist reduces the first damage to 0", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [scarHeartlessHunterP2Challenge],
        inkwell: scarHeartlessHunterP2Challenge.cost,
        play: [tianaCelebratingPrincess],
      },
      {
        play: [opposingCharacter],
      },
    );

    const tianaId = testEngine.findCardInstanceId(tianaCelebratingPrincess, "play", "p1");
    const opposingCharId = testEngine.findCardInstanceId(opposingCharacter, "play", "p2");

    expect(
      testEngine.asPlayerOne().playCard(scarHeartlessHunterP2Challenge),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(scarHeartlessHunterP2Challenge, {
        targets: [tianaId, opposingCharId],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getDamage(tianaCelebratingPrincess)).toBe(0);
    expect(testEngine.asPlayerTwo().getDamage(opposingCharacter)).toBe(2);
  });

  it("TEETH AND AMBITIONS - Scar himself can't be the second target (another chosen character)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [scarHeartlessHunterP2Challenge],
        inkwell: scarHeartlessHunterP2Challenge.cost,
        play: [ownCharacter],
      },
      {
        play: [opposingCharacter],
      },
    );

    const ownCharId = testEngine.findCardInstanceId(ownCharacter, "play", "p1");

    expect(
      testEngine.asPlayerOne().playCard(scarHeartlessHunterP2Challenge),
    ).toBeSuccessfulCommand();
    const scarId = testEngine.findCardInstanceId(scarHeartlessHunterP2Challenge, "play", "p1");
    testEngine
      .asPlayerOne()
      .resolvePendingByCard(scarHeartlessHunterP2Challenge, { targets: [ownCharId, scarId] });

    expect(testEngine.asPlayerOne().getDamage(ownCharacter)).toBe(2);
    expect(testEngine.getBoard("authoritative").cards[scarId]?.zone).toBe("play");
    expect(testEngine.asPlayerOne().getDamage(scarHeartlessHunterP2Challenge)).toBe(0);
  });

  it("TEETH AND AMBITIONS - the second target can't be the first chosen character", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [scarHeartlessHunterP2Challenge],
        inkwell: scarHeartlessHunterP2Challenge.cost,
        play: [ownCharacter],
      },
      {
        play: [opposingCharacter],
      },
    );

    const ownCharId = testEngine.findCardInstanceId(ownCharacter, "play", "p1");

    expect(
      testEngine.asPlayerOne().playCard(scarHeartlessHunterP2Challenge),
    ).toBeSuccessfulCommand();
    expect(
      testEngine
        .asPlayerOne()
        .resolvePendingByCard(scarHeartlessHunterP2Challenge, { targets: [ownCharId, ownCharId] })
        .success,
    ).toBe(false);
    expect(testEngine.asPlayerOne().getDamage(ownCharacter)).toBe(0);
  });

  it("TEETH AND AMBITIONS - Scar may be the chosen character of yours", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [scarHeartlessHunterP2Challenge],
        inkwell: scarHeartlessHunterP2Challenge.cost,
      },
      {
        play: [opposingCharacter],
      },
    );

    const opposingCharId = testEngine.findCardInstanceId(opposingCharacter, "play", "p2");

    expect(
      testEngine.asPlayerOne().playCard(scarHeartlessHunterP2Challenge),
    ).toBeSuccessfulCommand();
    const scarId = testEngine.findCardInstanceId(scarHeartlessHunterP2Challenge, "play", "p1");
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(scarHeartlessHunterP2Challenge, {
        targets: [scarId, opposingCharId],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerTwo().getDamage(opposingCharacter)).toBe(2);
  });
});

describe("scarHeartlessHunterP2Challenge i18n", () => {
  it("Spanish text carries the updated TEETH AND AMBITIONS wording (another chosen character)", () => {
    expect(scarHeartlessHunterP2Challenge.i18n.es.text?.[0]).toEqual({
      title: "DIENTES Y AMBICIONES",
      description:
        "Cuando juegues con este personaje, inflige 2 daños a un personaje tuyo elegido para infligir 2 daños a otro personaje elegido.",
    });
  });
});
