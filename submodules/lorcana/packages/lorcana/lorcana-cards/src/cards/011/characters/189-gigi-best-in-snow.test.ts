import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  LorcanaTestEngine,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { gigiBestInSnow } from "./189-gigi-best-in-snow";

describe("Gigi - Best in Snow", () => {
  it("should have Alert ability", () => {
    const testEngine = new LorcanaTestEngine({
      play: [gigiBestInSnow],
    });

    const cardUnderTest = testEngine.getCardModel(gigiBestInSnow);
    expect(cardUnderTest.hasAlert()).toBe(true);
  });

  it("should have +2 strength when undamaged", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [gigiBestInSnow],
    });

    const gigi = testEngine.getCard(gigiBestInSnow);
    expect(gigi.strength).toBe(gigiBestInSnow.strength + 2);
  });

  it("should lose +2 strength when damaged", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [gigiBestInSnow],
    });

    testEngine.asServer().manualSetDamage(gigiBestInSnow, 1);

    const gigi = testEngine.getCard(gigiBestInSnow);
    expect(gigi.strength).toBe(gigiBestInSnow.strength);
  });
});

// Alert: "This character can challenge as if they had Evasive." (CR 10.x keyword)
describe("Gigi - Best in Snow: Alert", () => {
  // Gameplay already reads Alert from the printed text title; the definition
  // must carry it too, as every other Alert card does, for consumers that read
  // abilities (deck legality, rules text, card audits).
  it("lists Alert among her keyword abilities", () => {
    expect(
      gigiBestInSnow.abilities?.filter(
        (ability) => ability.type === "keyword" && ability.keyword === "Alert",
      ),
    ).toHaveLength(1);
  });

  const evasiveDefender = createMockCharacter({
    id: "gigi-test-evasive-defender",
    name: "Evasive Defender",
    cost: 2,
    strength: 1,
    willpower: 5,
    abilities: [{ type: "keyword", keyword: "Evasive" }],
  });

  it("can challenge an exerted Evasive character", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [gigiBestInSnow], deck: 3 },
      { play: [{ card: evasiveDefender, exerted: true }], deck: 3 },
    );

    expect(game.asPlayerOne().challenge(gigiBestInSnow, evasiveDefender)).toBeSuccessfulCommand();
    // Undamaged Gigi challenges with 2 + 2 (SO PRETTY) strength.
    expect(game.asPlayerTwo().getDamage(evasiveDefender)).toBe(4);
    expect(game.asPlayerOne().isExerted(gigiBestInSnow)).toBe(true);
  });

  it("does not gain Evasive herself: a plain attacker can still challenge her", () => {
    const plainAttacker = createMockCharacter({
      id: "gigi-test-plain-attacker",
      name: "Plain Attacker",
      cost: 2,
      strength: 1,
      willpower: 5,
    });
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: gigiBestInSnow, exerted: true }], deck: 3 },
      { play: [plainAttacker], deck: 3 },
    );

    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().challenge(plainAttacker, gigiBestInSnow)).toBeSuccessfulCommand();
  });
});
