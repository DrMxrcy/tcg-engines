import { expect, it } from "bun:test";
import { createMockAction, createMockCharacter } from "./card-mocks";
import { LorcanaMultiplayerTestEngine } from "./lorcana-multiplayer-test-engine";

// Plan 131: "Each opponent chooses and discards any number of cards" in a
// three-player game asks every opponent in turn order; each discards their own
// choice. The first opponent's answer must not end the effect for the second.
const third = "player_three";
const card = createMockCharacter({ id: "each-opponent-any-card", name: "Fixture Card", cost: 1 });

function eachOpponentAnyNumber(chosenBy?: "you") {
  return createMockAction({
    id: `each-opponent-any-number-${chosenBy ?? "self"}`,
    name: "Any Number",
    cost: 0,
    abilities: [
      {
        type: "action",
        effect: {
          type: "discard",
          target: "EACH_OPPONENT",
          from: "hand",
          chosen: true,
          amount: "DISCARDED_COUNT",
          ...(chosenBy ? { chosenBy } : {}),
        },
      },
    ],
  } as Parameters<typeof createMockAction>[0]);
}

for (const [label, secondAnswer] of [
  ["one card", 1],
  ["no cards", 0],
] as const) {
  it(`three players, each opponent, any number: the second opponent is prompted after the first answers ${label}`, () => {
    const action = eachOpponentAnyNumber();
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [action, card], deck: 6 },
      { hand: [card, card, card], deck: 6 },
      { additionalPlayers: { [third]: { hand: [card, card], deck: 6 } } },
    );
    expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();

    const first = g.asPlayerTwo().getPendingEffects()[0]?.selectionContext;
    if (first?.kind !== "discard-choice") throw new Error("Expected player_two's discard choice");
    expect(first.chooserId).toBe("player_two");
    expect(first.minSelections).toBe(0);
    expect(first.maxSelections).toBe(3);
    const twoHand = g.getCardInstanceIdsInZone("hand", "player_two");
    expect(
      g.asPlayerTwo().resolveNextPending({ targets: twoHand.slice(0, secondAnswer) }),
    ).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(3 - secondAnswer);

    const second = g.asLorcanaPlayer(third).getPendingEffects()[0]?.selectionContext;
    if (second?.kind !== "discard-choice")
      throw new Error("Expected player_three's discard choice");
    expect(second.chooserId).toBe(third);
    expect(second.minSelections).toBe(0);
    expect(second.maxSelections).toBe(2);
    const threeHand = g.getCardInstanceIdsInZone("hand", third);
    expect([...(second.cardCandidateIds ?? [])].sort()).toEqual([...threeHand].sort());
    expect(
      g.asLorcanaPlayer(third).resolveNextPending({ targets: [threeHand[0]!, threeHand[1]!] }),
    ).toBeSuccessfulCommand();

    expect(g.getCardInstanceIdsInZone("hand", third)).toHaveLength(0);
    expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(3 - secondAnswer);
    expect(g.getCardInstanceIdsInZone("hand", "player_one")).toHaveLength(1);
    expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(g.asPlayerTwo().getPendingEffects()).toHaveLength(0);
    expect(g.asLorcanaPlayer(third).getPendingEffects()).toHaveLength(0);
  });
}

it("three players, each opponent, any number, chosen by you: the controller chooses for each opponent in turn", () => {
  const action = eachOpponentAnyNumber("you");
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [action, card], deck: 6 },
    { hand: [card, card, card], deck: 6 },
    { additionalPlayers: { [third]: { hand: [card, card], deck: 6 } } },
  );
  expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();

  const twoHand = g.getCardInstanceIdsInZone("hand", "player_two");
  const first = g.asPlayerOne().getPendingEffects()[0]?.selectionContext;
  if (first?.kind !== "discard-choice") throw new Error("Expected a discard choice for player_two");
  expect(first.chooserId).toBe("player_one");
  expect([...(first.cardCandidateIds ?? [])].sort()).toEqual([...twoHand].sort());
  expect(g.asPlayerOne().resolveNextPending({ targets: [twoHand[0]!] })).toBeSuccessfulCommand();

  const threeHand = g.getCardInstanceIdsInZone("hand", third);
  const second = g.asPlayerOne().getPendingEffects()[0]?.selectionContext;
  if (second?.kind !== "discard-choice")
    throw new Error("Expected a discard choice for player_three");
  expect(second.chooserId).toBe("player_one");
  expect([...(second.cardCandidateIds ?? [])].sort()).toEqual([...threeHand].sort());
  expect(g.asPlayerOne().resolveNextPending({ targets: [threeHand[0]!] })).toBeSuccessfulCommand();

  expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(2);
  expect(g.getCardInstanceIdsInZone("hand", third)).toHaveLength(1);
  expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
});
