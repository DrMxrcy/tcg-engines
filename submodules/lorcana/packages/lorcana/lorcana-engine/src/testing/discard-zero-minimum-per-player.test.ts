import { expect, it } from "bun:test";
import { createMockAction, createMockCharacter } from "./card-mocks";
import { LorcanaMultiplayerTestEngine } from "./lorcana-multiplayer-test-engine";

// "Each player chooses and discards any number of cards" has a zero minimum.
// Answering the first chooser with no cards must not mark the selection as made
// for the players after them.
const third = "player_three";
const card = createMockCharacter({ id: "per-player-flag-card", name: "Fixture Card", cost: 1 });

function eachPlayerDiscard(target: "EACH_PLAYER") {
  return createMockAction({
    id: `per-player-flag-${target}`,
    name: "Any Number",
    cost: 0,
    abilities: [
      {
        type: "action",
        effect: { type: "discard", target, from: "hand", chosen: true, amount: "DISCARDED_COUNT" },
      },
    ],
  });
}

it("each player: a zero-card answer from the first chooser still opens the second player's chooser", () => {
  const action = eachPlayerDiscard("EACH_PLAYER");
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [action, card, card], deck: 6 },
    { hand: [card, card], deck: 6 },
  );
  expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
  expect(g.asPlayerOne().resolveNextPending({ targets: [] })).toBeSuccessfulCommand();

  const secondChooser = g.asPlayerTwo().getPendingEffects()[0];
  expect(secondChooser?.selectionContext?.kind).toBe("discard-choice");
  expect(secondChooser?.selectionContext?.chooserId).toBe("player_two");
  const own = g.getCardInstanceIdsInZone("hand", "player_two")[0]!;
  expect(g.asPlayerTwo().resolveNextPending({ targets: [own] })).toBeSuccessfulCommand();
  expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(1);
  expect(g.getCardInstanceIdsInZone("hand", "player_one")).toHaveLength(2);
  expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
});

it("each player in a three-player game: zero cards from each earlier chooser still prompts the third", () => {
  const action = eachPlayerDiscard("EACH_PLAYER");
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [action, card], deck: 6 },
    { hand: [card, card], deck: 6 },
    { additionalPlayers: { [third]: { hand: [card, card], deck: 6 } } },
  );
  expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
  expect(g.asPlayerOne().resolveNextPending({ targets: [] })).toBeSuccessfulCommand();
  expect(g.asPlayerTwo().resolveNextPending({ targets: [] })).toBeSuccessfulCommand();

  const thirdChooser = g.asLorcanaPlayer(third).getPendingEffects()[0];
  expect(thirdChooser?.selectionContext?.kind).toBe("discard-choice");
  expect(thirdChooser?.selectionContext?.chooserId).toBe(third);
  const own = g.getCardInstanceIdsInZone("hand", third)[0]!;
  expect(g.asLorcanaPlayer(third).resolveNextPending({ targets: [own] })).toBeSuccessfulCommand();
  expect(g.getCardInstanceIdsInZone("hand", third)).toHaveLength(1);
  expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(2);
  expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
});
// "Chosen by you/opponent": the chooser is not the player who discards. Each target
// player's discard is its own prompt, asked of the right chooser with a zero-to-hand-size
// range, and a zero answer still finishes that player's discard.
type DiscardPrompt = { chooser: string; target: string; min: number; max: number };
const PLAYER_ONE_HAND = 2;
const PLAYER_TWO_HAND = 3;
for (const [target, chosenBy, expected] of [
  [
    "EACH_OPPONENT",
    "you",
    [{ chooser: "player_one", target: "player_two", min: 0, max: PLAYER_TWO_HAND }],
  ],
  [
    "CONTROLLER",
    "opponent",
    [{ chooser: "player_two", target: "player_one", min: 0, max: PLAYER_ONE_HAND }],
  ],
  [
    "EACH_PLAYER",
    "you",
    [
      { chooser: "player_one", target: "player_one", min: 0, max: PLAYER_ONE_HAND },
      { chooser: "player_one", target: "player_two", min: 0, max: PLAYER_TWO_HAND },
    ],
  ],
] as const) {
  it(`chosenBy ${chosenBy} with target ${target}: each target player is prompted once, then it ends`, () => {
    const action = createMockAction({
      id: `per-player-flag-${target}-${chosenBy}`,
      name: "Any Number",
      cost: 0,
      abilities: [
        {
          type: "action",
          effect: {
            type: "discard",
            target,
            from: "hand",
            chosen: true,
            chosenBy,
            amount: "DISCARDED_COUNT",
          },
        },
      ],
    });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [action, ...Array.from({ length: PLAYER_ONE_HAND }, () => card)], deck: 6 },
      { hand: Array.from({ length: PLAYER_TWO_HAND }, () => card), deck: 6 },
    );
    expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
    const prompts: DiscardPrompt[] = [];
    for (let i = 0; i < 6; i++) {
      const pending = [
        g.asPlayerOne().getPendingEffects()[0],
        g.asPlayerTwo().getPendingEffects()[0],
      ].find(Boolean);
      if (!pending) break;
      const context = pending.selectionContext;
      if (context?.kind !== "discard-choice") throw new Error("Expected a discard-choice prompt");
      const candidates = context.cardCandidateIds ?? [];
      const owner = (["player_one", "player_two"] as const).find((playerId) =>
        candidates.every((cardId) => g.getCardInstanceIdsInZone("hand", playerId).includes(cardId)),
      );
      prompts.push({
        chooser: String(context.chooserId),
        target: String(owner),
        min: Number(context.minSelections),
        max: Number(context.maxSelections),
      });
      const chooser = context.chooserId === "player_two" ? g.asPlayerTwo() : g.asPlayerOne();
      expect(chooser.resolveNextPending({ targets: [] })).toBeSuccessfulCommand();
    }
    expect(prompts).toEqual(expected.map((prompt) => ({ ...prompt })));
    expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(g.asPlayerTwo().getPendingEffects()).toHaveLength(0);
    expect(g.getCardInstanceIdsInZone("hand", "player_one")).toHaveLength(PLAYER_ONE_HAND);
    expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(PLAYER_TWO_HAND);
  });
}

it("each player: every chooser gets their own zero-to-hand-size range, not the first player's count", () => {
  const action = eachPlayerDiscard("EACH_PLAYER");
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [action, card, card, card], deck: 6 },
    { hand: [card, card, card, card, card], deck: 6 },
  );
  expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
  const firstContext = g.asPlayerOne().getPendingEffects()[0]?.selectionContext;
  if (firstContext?.kind !== "discard-choice") throw new Error("Expected a discard-choice prompt");
  expect(firstContext.minSelections).toBe(0);
  expect(firstContext.maxSelections).toBe(3);
  const [a, b] = g.getCardInstanceIdsInZone("hand", "player_one").filter((id) => id !== undefined);
  expect(g.asPlayerOne().resolveNextPending({ targets: [a!, b!] })).toBeSuccessfulCommand();
  expect(g.getCardInstanceIdsInZone("hand", "player_one")).toHaveLength(1);

  const secondContext = g.asPlayerTwo().getPendingEffects()[0]?.selectionContext;
  if (secondContext?.kind !== "discard-choice") throw new Error("Expected a discard-choice prompt");
  expect(secondContext.minSelections).toBe(0);
  expect(secondContext.maxSelections).toBe(5);
  expect(g.asPlayerTwo().resolveNextPending({ targets: [] })).toBeSuccessfulCommand();
  expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(5);
  expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
});

// BUG-109: selection state already on the input (a player chosen for the effect and
// promoted to contextTargets, or `targets: []` submitted with the card) is not a
// discarder's answer. Only the discarder's chooser answers their own discard.
function anyNumberDiscard(id: string, target: string, chosenBy?: "you") {
  return createMockAction({
    id: `bug109-${id}`,
    name: "Any Number",
    cost: 0,
    abilities: [
      {
        type: "action",
        effect: {
          type: "discard",
          target,
          from: "hand",
          chosen: true,
          amount: "DISCARDED_COUNT",
          ...(chosenBy ? { chosenBy } : {}),
        },
      },
    ],
  } as Parameters<typeof createMockAction>[0]);
}

for (const [label, chosenBy, chooser] of [
  ["the chosen player chooses", undefined, "player_two"],
  ["chosenBy you: the controller chooses", "you", "player_one"],
] as const) {
  it(`chosen player, any number (${label}): choosing the player does not answer the discard`, () => {
    const action = anyNumberDiscard(`chosen-${chosenBy ?? "self"}`, "CHOSEN_PLAYER", chosenBy);
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [action, card, card], deck: 6 },
      { hand: [card, card, card], deck: 6 },
    );
    expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
    const playerChoice = g.asPlayerOne().getPendingEffects()[0]?.selectionContext;
    if (playerChoice?.kind !== "target-selection") throw new Error("Expected a player choice");
    expect(playerChoice.playerCandidateIds).toContain("player_two");
    expect(g.asPlayerOne().resolveNextPending({ targets: ["player_two"] })).toBeSuccessfulCommand();

    const actor = chooser === "player_two" ? g.asPlayerTwo() : g.asPlayerOne();
    const discardChoice = actor.getPendingEffects()[0]?.selectionContext;
    if (discardChoice?.kind !== "discard-choice")
      throw new Error("Expected a discard-choice prompt");
    expect(discardChoice.chooserId).toBe(chooser);
    expect(discardChoice.minSelections).toBe(0);
    expect(discardChoice.maxSelections).toBe(3);
    const theirHand = g.getCardInstanceIdsInZone("hand", "player_two");
    expect([...(discardChoice.cardCandidateIds ?? [])].sort()).toEqual([...theirHand].sort());

    expect(actor.resolveNextPending({ targets: [theirHand[0]!] })).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(2);
    expect(g.getCardInstanceIdsInZone("hand", "player_one")).toHaveLength(2);
    expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(g.asPlayerTwo().getPendingEffects()).toHaveLength(0);
  });
}

it("chosen player, any number: the player submitted with the card still gets their own prompt", () => {
  const action = anyNumberDiscard("chosen-at-play", "CHOSEN_PLAYER");
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [action, card, card], deck: 6 },
    { hand: [card, card, card], deck: 6 },
  );
  expect(g.asPlayerOne().playCard(action, { targets: ["player_two"] })).toBeSuccessfulCommand();
  const discardChoice = g.asPlayerTwo().getPendingEffects()[0]?.selectionContext;
  if (discardChoice?.kind !== "discard-choice") throw new Error("Expected a discard-choice prompt");
  expect(discardChoice.chooserId).toBe("player_two");
  expect(discardChoice.minSelections).toBe(0);
  expect(discardChoice.maxSelections).toBe(3);
  expect(g.asPlayerTwo().resolveNextPending({ targets: [] })).toBeSuccessfulCommand();
  expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(3);
  expect(g.asPlayerTwo().getPendingEffects()).toHaveLength(0);
});

it("each opponent, any number, played with targets: [] still prompts the opponent", () => {
  const action = anyNumberDiscard("each-opponent-empty", "EACH_OPPONENT");
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [action, card], deck: 6 },
    { hand: [card, card, card], deck: 6 },
  );
  expect(g.asPlayerOne().playCard(action, { targets: [] })).toBeSuccessfulCommand();

  const prompt = g.asPlayerTwo().getPendingEffects()[0]?.selectionContext;
  if (prompt?.kind !== "discard-choice") throw new Error("Expected a discard-choice prompt");
  expect(prompt.chooserId).toBe("player_two");
  expect(prompt.minSelections).toBe(0);
  expect(prompt.maxSelections).toBe(3);
  const [a, b] = g.getCardInstanceIdsInZone("hand", "player_two");
  expect(g.asPlayerTwo().resolveNextPending({ targets: [a!, b!] })).toBeSuccessfulCommand();
  expect(g.getCardInstanceIdsInZone("hand", "player_two")).toHaveLength(1);
  expect(g.getCardInstanceIdsInZone("hand", "player_one")).toHaveLength(1);
  expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
  expect(g.asPlayerTwo().getPendingEffects()).toHaveLength(0);
});
