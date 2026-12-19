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
