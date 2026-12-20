import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockAction,
  createMockCharacter,
} from "../../../../testing";

const firstCharacter = createMockCharacter({ id: "all-or-none-first", cost: 1, name: "First" });
const secondCharacter = createMockCharacter({ id: "all-or-none-second", cost: 1, name: "Second" });
const action = createMockAction({
  id: "all-or-none-action",
  cost: 1,
  name: "Action",
  text: "An action.",
});
const scout = createMockCharacter({
  id: "all-or-none-scout",
  cost: 1,
  name: "Scout",
  abilities: [
    {
      type: "activated",
      cost: { exert: true },
      effect: {
        type: "scry",
        amount: 3,
        destinations: [
          {
            zone: "hand",
            min: 0,
            max: 3,
            allOrNone: true,
            filters: [{ type: "card-type", cardType: "character" }],
          },
          { zone: "deck-bottom", remainder: true, ordering: "player-choice" },
        ],
      },
    },
  ],
});

function activate() {
  const game = LorcanaMultiplayerTestEngine.createWithFixture({
    play: [scout],
    deck: [firstCharacter, secondCharacter, action],
  });
  expect(game.asPlayerOne().activateAbility(scout)).toBeSuccessfulCommand();
  return game;
}

describe("all-or-none scry destination", () => {
  it("rejects a selection of only some matching cards without consuming the choice", () => {
    const game = activate();
    expect(
      game.asPlayerOne().resolveNextPending({
        destinations: [
          { zone: "hand", cards: [firstCharacter] },
          { zone: "deck-bottom", cards: [secondCharacter, action] },
        ],
      }),
    ).not.toBeSuccessfulCommand();
    expect(game.asPlayerOne().getCardZone(firstCharacter)).toBe("deck");
    expect(
      game.asPlayerOne().resolveNextPending({
        destinations: [
          { zone: "hand", cards: [firstCharacter, secondCharacter] },
          { zone: "deck-bottom", cards: [action] },
        ],
      }),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getCardZone(firstCharacter)).toBe("hand");
    expect(game.asPlayerOne().getCardZone(secondCharacter)).toBe("hand");
    expect(game.asPlayerOne().getCardZone(action)).toBe("deck");
  });

  it("accepts taking none of the matching cards", () => {
    const game = activate();
    expect(
      game.asPlayerOne().resolveNextPending({
        destinations: [
          { zone: "hand", cards: [] },
          { zone: "deck-bottom", cards: [firstCharacter, secondCharacter, action] },
        ],
      }),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getCardZone(firstCharacter)).toBe("deck");
    expect(game.asPlayerOne().getCardZone(secondCharacter)).toBe("deck");
  });
});
