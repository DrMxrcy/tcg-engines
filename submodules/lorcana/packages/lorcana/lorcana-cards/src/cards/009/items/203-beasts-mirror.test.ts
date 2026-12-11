import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { beastsMirror } from "./203-beasts-mirror";

const drawnCard = createMockCharacter({
  id: "beasts-mirror-drawn",
  name: "Beast's Mirror Drawn",
  cost: 1,
});

const cardInHand = createMockCharacter({
  id: "beasts-mirror-hand",
  name: "Beast's Mirror Hand",
  cost: 1,
});

describe("Beast's Mirror", () => {
  it("draws a card if your hand is empty", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      deck: [drawnCard],
      inkwell: 3,
      play: [beastsMirror],
    });

    expect(testEngine.asPlayerOne().activateAbility(beastsMirror)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().isExerted(beastsMirror)).toBe(true);
    expect(testEngine.asPlayerOne().getCardZone(drawnCard)).toBe("hand");
  });

  // CRD 4.4.3-4.4.4 + 6.7.2.1: the "If" clause is checked as the effect resolves, not to activate.
  it("can be activated but does not draw if you already have cards in hand", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [cardInHand],
      deck: [drawnCard],
      inkwell: 3,
      play: [beastsMirror],
    });

    expect(testEngine.asPlayerOne().activateAbility(beastsMirror)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().isExerted(beastsMirror)).toBe(true);
    expect(testEngine.asPlayerOne().getAvailableInk(PLAYER_ONE)).toBe(0);
    expect(testEngine.asPlayerOne().getCardZone(cardInHand)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(drawnCard)).toBe("deck");
  });
});
