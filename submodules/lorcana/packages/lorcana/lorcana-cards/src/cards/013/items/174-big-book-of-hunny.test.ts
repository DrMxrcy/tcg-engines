import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { bigBookOfHunny } from "./174-big-book-of-hunny";

const hunnyPage = createMockCharacter({
  id: "big-book-of-hunny-page",
  name: "Hunny Page",
  cost: 1,
  classifications: ["Storyborn", "Hunny"],
});

const storyPage = createMockCharacter({
  id: "big-book-of-hunny-story-page",
  name: "Story Page",
  cost: 1,
  classifications: ["Storyborn", "Hero"],
});

describe("Big Book of Hunny", () => {
  it("reveals a Hunny card from the top of your deck and puts it into your hand", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      deck: [hunnyPage],
      inkwell: 2,
      play: [bigBookOfHunny],
    });

    expect(testEngine.asPlayerOne().activateAbility(bigBookOfHunny)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(hunnyPage)).toBe("hand");
  });

  it("puts the top card on the bottom of your deck when it is not a Hunny card", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      deck: [hunnyPage, storyPage],
      inkwell: 2,
      play: [bigBookOfHunny],
    });

    expect(testEngine.asPlayerOne().activateAbility(bigBookOfHunny)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 2 });
    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      storyPage.id,
      hunnyPage.id,
    ]);
  });
});

const revealWindowFillers = [1, 2, 3].map((n) =>
  createMockCharacter({
    id: `big-book-of-hunny-reveal-filler-${n}`,
    name: `Reveal Filler ${n}`,
    cost: 1,
  }),
);

function definitionIdsVisible(board: {
  cards: Record<string, { definitionId?: string } | undefined>;
}) {
  return Object.values(board.cards).map((card) => card?.definitionId);
}

describe("Big Book of Hunny - reveal window", () => {
  it("shows the bottomed card right after, then hides it from the opponent while it stays in the deck", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      deck: [hunnyPage, storyPage],
      inkwell: 2,
      play: [bigBookOfHunny, ...revealWindowFillers.map((card) => ({ card, isDrying: false }))],
    });

    expect(testEngine.asPlayerOne().activateAbility(bigBookOfHunny)).toBeSuccessfulCommand();
    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)[0]).toBe(storyPage.id);

    // Right after the effect, the opponent still sees the revealed card at the deck bottom.
    const boardAfterReveal = testEngine.getBoard("playerTwo");
    const revealedBottom = boardAfterReveal.players[PLAYER_ONE].deckBottom as string;
    expect(boardAfterReveal.cards[revealedBottom]?.definitionId).toBe(storyPage.id);

    for (const filler of revealWindowFillers) {
      expect(testEngine.asPlayerOne().quest(filler)).toBeSuccessfulCommand();
    }

    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)[0]).toBe(storyPage.id);
    const boardLater = testEngine.getBoard("playerTwo");
    expect(boardLater.players[PLAYER_ONE].deckBottom).toBeUndefined();
    expect(definitionIdsVisible(boardLater)).not.toContain(storyPage.id);
  });
});
