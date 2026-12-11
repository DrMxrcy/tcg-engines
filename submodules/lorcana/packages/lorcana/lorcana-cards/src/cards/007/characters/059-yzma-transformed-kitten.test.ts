import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { yzmaTransformedKitten } from "./059-yzma-transformed-kitten";

const opposingAttacker = createMockCharacter({
  id: "yzma-transformed-kitten-attacker",
  name: "Opposing Attacker",
  cost: 3,
  strength: 3,
  willpower: 3,
});

const firstHandCard = createMockCharacter({
  id: "yzma-transformed-kitten-hand-1",
  name: "First Hand Card",
  cost: 1,
});

const secondHandCard = createMockCharacter({
  id: "yzma-transformed-kitten-hand-2",
  name: "Second Hand Card",
  cost: 2,
});

const thirdHandCard = createMockCharacter({
  id: "yzma-transformed-kitten-hand-3",
  name: "Third Hand Card",
  cost: 3,
});

const yourBanishDrawer = createMockCharacter({
  id: "yzma-transformed-kitten-your-banish-drawer",
  name: "Your Banish Drawer",
  cost: 2,
  strength: 1,
  willpower: 1,
  abilities: [
    {
      id: "yzma-transformed-kitten-your-banish-drawer-1",
      name: "YOU DRAW",
      type: "triggered",
      text: "YOU DRAW Whenever one of your characters is banished, draw a card.",
      trigger: { event: "banish", on: "YOUR_CHARACTERS", timing: "whenever" },
      effect: { type: "draw", amount: 1, target: "CONTROLLER" },
    },
  ],
} as Parameters<typeof createMockCharacter>[0]);

const opponentBanishDrawer = createMockCharacter({
  id: "yzma-transformed-kitten-opponent-banish-drawer",
  name: "Opponent Banish Drawer",
  cost: 2,
  strength: 1,
  willpower: 1,
  abilities: [
    {
      id: "yzma-transformed-kitten-opponent-banish-drawer-1",
      name: "THEY DRAW",
      type: "triggered",
      text: "THEY DRAW Whenever one of your characters is banished, each opponent draws a card.",
      trigger: { event: "banish", on: "YOUR_CHARACTERS", timing: "whenever" },
      effect: { type: "draw", amount: 1, target: "EACH_OPPONENT" },
    },
  ],
} as Parameters<typeof createMockCharacter>[0]);

const opponentHandCard = createMockCharacter({
  id: "yzma-transformed-kitten-opponent-hand",
  name: "Opponent Hand Card",
  cost: 1,
});

describe("Yzma - Transformed Kitten", () => {
  it("may return itself to your hand when banished if you have more cards in hand than each opponent", () => {
    // Player one has 3 cards in hand; player two starts with 1 and draws 1 at start of turn = 2.
    // Condition: 3 > 2 is true, so the ability should trigger.
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: yzmaTransformedKitten, exerted: true }],
        hand: [firstHandCard, secondHandCard, thirdHandCard],
      },
      {
        play: [opposingAttacker],
        hand: [opponentHandCard],
      },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().challenge(opposingAttacker, yzmaTransformedKitten),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
    expect(
      testEngine
        .asPlayerOne()
        .resolvePendingByCard(yzmaTransformedKitten, { resolveOptional: true }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(yzmaTransformedKitten)).toBe("hand");
  });

  it("resolves with no effect when banished if controller does not have more cards in hand than each opponent", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: yzmaTransformedKitten, exerted: true }],
        hand: [firstHandCard],
      },
      {
        play: [opposingAttacker],
        hand: [opponentHandCard, secondHandCard],
      },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().challenge(opposingAttacker, yzmaTransformedKitten),
    ).toBeSuccessfulCommand();

    // Condition not met: controller has 1 card in hand, opponent starts with 2 and draws 1 = 3.
    // CR 6.2.4: the ability still triggers; it checks the condition as it resolves and
    // resolves with no effect.
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
    expect(
      testEngine
        .asPlayerOne()
        .resolvePendingByCard(yzmaTransformedKitten, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    expect(testEngine.asPlayerOne().getCardZone(yzmaTransformedKitten)).toBe("discard");
  });

  // CR 6.2.4: "[Trigger Condition], if [Secondary Condition], [Effect]" checks the
  // secondary condition only when the effect resolves.
  it("checks the hand comparison when the ability resolves, not when it triggers (false then true)", () => {
    // Player one has 2 cards in hand; player two starts with 1 and draws 1 = 2. 2 > 2 is false
    // when Yzma is banished. Your Banish Drawer resolves first: 3 > 2 is true at resolution.
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: yzmaTransformedKitten, exerted: true }, yourBanishDrawer],
        hand: [firstHandCard, secondHandCard],
        deck: 3,
      },
      {
        play: [opposingAttacker],
        hand: [opponentHandCard],
        deck: 3,
      },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.getCardInstanceIdsInZone("hand", "player_one")).toHaveLength(2);
    expect(testEngine.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(2);
    expect(
      testEngine.asPlayerTwo().challenge(opposingAttacker, yzmaTransformedKitten),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getBagCount()).toBe(2);
    expect(testEngine.asPlayerOne().resolvePendingByCard(yourBanishDrawer)).toBeSuccessfulCommand();
    expect(testEngine.getCardInstanceIdsInZone("hand", "player_one")).toHaveLength(3);

    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
    expect(
      testEngine
        .asPlayerOne()
        .resolvePendingByCard(yzmaTransformedKitten, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(yzmaTransformedKitten)).toBe("hand");
  });

  it("resolves with no effect when the hand comparison stops being true before it resolves (true then false)", () => {
    // Player one has 3 cards in hand; player two has 2. 3 > 2 is true when Yzma is banished.
    // Opponent Banish Drawer resolves first: player two draws, 3 > 3 is false at resolution.
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: yzmaTransformedKitten, exerted: true }, opponentBanishDrawer],
        hand: [firstHandCard, secondHandCard, thirdHandCard],
        deck: 3,
      },
      {
        play: [opposingAttacker],
        hand: [opponentHandCard],
        deck: 3,
      },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().challenge(opposingAttacker, yzmaTransformedKitten),
    ).toBeSuccessfulCommand();

    expect(
      testEngine.asPlayerOne().resolvePendingByCard(opponentBanishDrawer),
    ).toBeSuccessfulCommand();
    expect(testEngine.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(3);

    if (testEngine.asPlayerOne().getBagCount() > 0) {
      testEngine
        .asPlayerOne()
        .resolvePendingByCard(yzmaTransformedKitten, { resolveOptional: true });
    }
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    expect(testEngine.asPlayerOne().getCardZone(yzmaTransformedKitten)).toBe("discard");
  });
});
