import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { oswaldTheLuckyRabbit } from "./142-oswald-the-lucky-rabbit";
import { oswaldTheLuckyRabbitD23 } from "./d23-006-oswald-the-lucky-rabbit";

// A promo reprint carries its base card's rules. Current text (Lorcast, base
// printing): checked 2026-12-04.
describe("Oswald - The Lucky Rabbit (D23 promo) matches its base card", () => {
  it("has the base card's rules text", () => {
    expect(oswaldTheLuckyRabbitD23.text).toEqual(oswaldTheLuckyRabbit.text);
  });

  it("has the base card's abilities", () => {
    expect(oswaldTheLuckyRabbitD23.abilities).toEqual(oswaldTheLuckyRabbit.abilities);
  });
});

describe("Oswald - The Lucky Rabbit (D23 promo): FAVORABLE CHANCE reveal is optional", () => {
  it("can decline the reveal; the top card stays on top", () => {
    const inkable = createMockCharacter({ id: "oswald-d23-inkable", name: "Inkable", cost: 1 });
    const top = createMockCharacter({ id: "oswald-d23-top", name: "Top Card", cost: 2 });
    const game = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [oswaldTheLuckyRabbitD23],
      hand: [inkable],
      deck: [top],
    });

    expect(game.asPlayerOne().ink(inkable)).toBeSuccessfulCommand();
    if (game.asPlayerOne().getBagCount() > 0) {
      expect(
        game
          .asPlayerOne()
          .resolvePendingByCard(oswaldTheLuckyRabbitD23, { resolveOptional: false }),
      ).toBeSuccessfulCommand();
    }
    expect(game.asPlayerOne().getCardZone(top)).toBe("deck");
    expect(game.asPlayerOne().getBagCount()).toBe(0);
  });
});
