// Coconut Judy Hopps - Uncovering Clues (Beta 2.1): "Whenever you play a Detective
// character, you may look at the top card of your deck. Put it on either the top or the
// bottom of your deck."
// A Coconut is outside the game (ruling Q1, plan 152): the fixture puts it in its
// player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { judyHoppsUncoveringCluesCoconut } from "./029-judy-hopps-uncovering-clues";

const judy = coconutEngineCard(judyHoppsUncoveringCluesCoconut);

const P3 = "player_three";

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }, p3: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture({ deck: 10, ...p1 }, p2, {
    additionalPlayers: { [P3]: { deck: 10, ...p3 } },
  });
}

type Answer = Parameters<
  ReturnType<LorcanaMultiplayerTestEngine["asPlayerOne"]>["resolveNextBag"]
>[0];

/** Resolves player one's triggered abilities and choices with the same answer. */
function answer(game: LorcanaMultiplayerTestEngine, opts: Answer = {}) {
  const p1 = game.asPlayerOne();
  // The cards are placed only once the look has shown them.
  const { destinations: _placed, ...accept } = opts ?? {};
  for (let i = 0; i < 10; i += 1) {
    if (p1.getBagEffects().some((bag) => bag.controllerId === PLAYER_ONE)) {
      expect(p1.resolveNextBag(accept)).toBeSuccessfulCommand();
    } else if (p1.getPendingEffects().length > 0) {
      expect(p1.resolveNextPending(opts)).toBeSuccessfulCommand();
    } else {
      return;
    }
  }
}

function nothingWaiting(game: LorcanaMultiplayerTestEngine) {
  expect(game.asPlayerOne().getBagEffects()).toHaveLength(0);
  expect(game.asPlayerOne().getPendingEffects()).toHaveLength(0);
}

const detective = createMockCharacter({
  id: "coco-judy-detective",
  name: "Detective",
  cost: 2,
  classifications: ["Storyborn", "Detective"],
});
const plain = createMockCharacter({ id: "coco-judy-plain", name: "Plain", cost: 2 });
const bottomCard = createMockCharacter({ id: "coco-judy-bottom", name: "Bottom Card", cost: 1 });
const topCard = createMockCharacter({ id: "coco-judy-top", name: "Top Card", cost: 1 });

describe("Coconut: Judy Hopps - Uncovering Clues", () => {
  it("you play a Detective: look at the top card and put it on the bottom", () => {
    const game = threePlayers({
      coconut: judy,
      hand: [detective],
      inkwell: 2,
      deck: [bottomCard, topCard],
    });
    expect(game.asPlayerOne().playCard(detective)).toBeSuccessfulCommand();
    answer(game, {
      resolveOptional: true,
      destinations: [
        { zone: "deck-top", cards: [] },
        { zone: "deck-bottom", cards: [topCard] },
      ],
    });
    expect(game.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      topCard.id,
      bottomCard.id,
    ]);
  });

  it("you play a character that is not a Detective: nothing happens", () => {
    const game = threePlayers({
      coconut: judy,
      hand: [plain],
      inkwell: 2,
      deck: [bottomCard, topCard],
    });
    expect(game.asPlayerOne().playCard(plain)).toBeSuccessfulCommand();
    nothingWaiting(game);
    expect(game.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      bottomCard.id,
      topCard.id,
    ]);
  });

  it("you may put the card back on top", () => {
    const game = threePlayers({
      coconut: judy,
      hand: [detective],
      inkwell: 2,
      deck: [bottomCard, topCard],
    });
    expect(game.asPlayerOne().playCard(detective)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getBagEffects()).toHaveLength(1);
    answer(game, {
      resolveOptional: true,
      destinations: [
        { zone: "deck-top", cards: [topCard] },
        { zone: "deck-bottom", cards: [] },
      ],
    });
    nothingWaiting(game);
    expect(game.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      bottomCard.id,
      topCard.id,
    ]);
  });

  it("you may decline to look: the deck stays as it is", () => {
    const game = threePlayers({
      coconut: judy,
      hand: [detective],
      inkwell: 2,
      deck: [bottomCard, topCard],
    });
    expect(game.asPlayerOne().playCard(detective)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getBagEffects()).toHaveLength(1);
    answer(game, { resolveOptional: false });
    nothingWaiting(game);
    expect(game.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      bottomCard.id,
      topCard.id,
    ]);
  });
});
