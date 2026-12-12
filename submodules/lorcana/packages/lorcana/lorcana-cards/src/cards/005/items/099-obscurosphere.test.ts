import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { obscurosphere } from "./099-obscurosphere";

const protectedAlly = createMockCharacter({
  id: "obscurosphere-target",
  name: "Protected Ally",
  cost: 2,
});

describe("Obscurosphere", () => {
  it("gives your characters Ward until the start of your next turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        deck: 2,
        inkwell: 2,
        play: [obscurosphere, protectedAlly],
      },
      {
        deck: 2,
      },
    );

    expect(testEngine.asPlayerOne().activateAbility(obscurosphere)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().hasKeyword(protectedAlly, "Ward")).toBe(true);
    expect(testEngine.asPlayerOne().getCardZone(obscurosphere)).toBe("discard");

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().hasKeyword(protectedAlly, "Ward")).toBe(true);

    expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().hasKeyword(protectedAlly, "Ward")).toBe(false);
  });

  describe("EXTRACT OF EMERALD 2 {I}, Banish this item — cost", () => {
    it("costs exactly 2 ink", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        deck: 2,
        inkwell: 2,
        play: [obscurosphere, protectedAlly],
      });

      expect(
        testEngine.asPlayerOne().activateAbility(obscurosphere, {
          ability: "EXTRACT OF EMERALD 2",
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(obscurosphere)).toBe("discard");
      expect(testEngine.asPlayerOne().getAvailableInk("player_one")).toBe(0);
    });

    it("cannot be activated with only 1 ink", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        deck: 2,
        inkwell: 1,
        play: [obscurosphere, protectedAlly],
      });

      expect(
        testEngine.asPlayerOne().activateAbility(obscurosphere, {
          ability: "EXTRACT OF EMERALD 2",
        }),
      ).not.toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(obscurosphere)).toBe("play");
      expect(testEngine.asPlayerOne().hasKeyword(protectedAlly, "Ward")).toBe(false);
    });
  });
});
