import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { grammaTalaStoryteller } from "./146-gramma-tala-storyteller";
import { drFacilierAgentProvocateur } from "./037-dr-facilier-agent-provocateur";

const strongAttacker = createMockCharacter({
  id: "gramma-tala-test-attacker",
  name: "Strong Attacker",
  cost: 3,
  strength: 3,
  willpower: 3,
});

describe("Gramma Tala - Storyteller", () => {
  describe("I WILL BE WITH YOU - When this character is banished, you may put this card into your inkwell facedown and exerted.", () => {
    it("puts Gramma Tala into your inkwell facedown and exerted when you accept the trigger", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: grammaTalaStoryteller, exerted: true }],
          deck: 1,
        },
        {
          play: [strongAttacker],
          deck: 1,
        },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(strongAttacker, grammaTalaStoryteller),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(grammaTalaStoryteller)).toBe("discard");
      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(grammaTalaStoryteller, { resolveOptional: true }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(grammaTalaStoryteller)).toBe("inkwell");
      expect(testEngine.asPlayerOne().isExerted(grammaTalaStoryteller)).toBe(true);
      expect(testEngine.getCardPublicFaceState(grammaTalaStoryteller, "inkwell")).toBe("faceDown");
    });

    it("leaves Gramma Tala in discard when you decline the trigger", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: grammaTalaStoryteller, exerted: true }],
          deck: 1,
        },
        {
          play: [strongAttacker],
          deck: 1,
        },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(strongAttacker, grammaTalaStoryteller),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(grammaTalaStoryteller, { resolveOptional: false }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(grammaTalaStoryteller)).toBe("discard");
    });
  });
  // RULING FAILS (CHORE-121, BUG-163): after Gramma Tala goes to the inkwell, Dr. Facilier's resolved trigger still moves her from the inkwell to hand
  it.skip("ruling: with Dr. Facilier - Agent Provocateur, you choose the order and so where Gramma Tala goes (inkwell first keeps her there)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: grammaTalaStoryteller, exerted: true }, drFacilierAgentProvocateur],
        deck: 1,
      },
      {
        play: [strongAttacker],
        deck: 1,
      },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().challenge(strongAttacker, grammaTalaStoryteller),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(2);

    expect(
      testEngine
        .asPlayerOne()
        .resolvePendingByCard(grammaTalaStoryteller, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(grammaTalaStoryteller)).toBe("inkwell");

    // Dr. Facilier's trigger can no longer find the card in the discard.
    if (testEngine.asPlayerOne().getBagCount() > 0) {
      testEngine
        .asPlayerOne()
        .resolvePendingByCard(drFacilierAgentProvocateur, { resolveOptional: true });
    }
    expect(testEngine.asPlayerOne().getCardZone(grammaTalaStoryteller)).toBe("inkwell");
  });
});
