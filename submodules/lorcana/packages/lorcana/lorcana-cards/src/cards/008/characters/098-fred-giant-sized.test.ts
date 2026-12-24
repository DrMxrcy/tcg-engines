import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { fredGiantsized } from "./098-fred-giant-sized";

const nonFloodbornTopCard = createMockCharacter({
  id: "fred-giant-sized-non-floodborn-top",
  name: "Non-Floodborn Top Card",
  cost: 2,
  classifications: ["Storyborn", "Hero"],
});

const floodbornHit = createMockCharacter({
  id: "fred-giant-sized-floodborn-hit",
  name: "Floodborn Hit",
  cost: 5,
  classifications: ["Floodborn", "Hero"],
});

const deeperDeckCard = createMockCharacter({
  id: "fred-giant-sized-deeper-card",
  name: "Deeper Deck Card",
  cost: 4,
  classifications: ["Dreamborn", "Ally"],
});

describe("Fred - Giant-Sized", () => {
  it("puts the first revealed Floodborn character into your hand when he quests", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: fredGiantsized, isDrying: false }],
      deck: [deeperDeckCard, floodbornHit, nonFloodbornTopCard],
    });

    expect(testEngine.asPlayerOne().quest(fredGiantsized)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);

    expect(testEngine.asPlayerOne().getCardZone(floodbornHit)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(nonFloodbornTopCard)).toBe("deck");
    expect(testEngine.asPlayerOne().getCardZone(deeperDeckCard)).toBe("deck");
  });
});

const revealWindowFillers = [1, 2, 3].map((n) =>
  createMockCharacter({
    id: `fred-giant-sized-reveal-filler-${n}`,
    name: `Reveal Filler ${n}`,
    cost: 1,
  }),
);

function definitionIdsVisible(board: {
  cards: Record<string, { definitionId?: string } | undefined>;
}) {
  return Object.values(board.cards).map((card) => card?.definitionId);
}

describe("Fred - Giant-Sized - reveal window", () => {
  it("logs the revealed cards and hides the ones shuffled back into the deck", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        { card: fredGiantsized, isDrying: false },
        ...revealWindowFillers.map((card) => ({ card, isDrying: false })),
      ],
      deck: [floodbornHit, nonFloodbornTopCard],
    });

    expect(testEngine.asPlayerOne().quest(fredGiantsized)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(floodbornHit)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(nonFloodbornTopCard)).toBe("deck");

    // Everyone saw both cards; nobody can tell where the shuffled one went.
    const [logEntry] = testEngine.getServerEngine().getRuntime().getMoveLogHistory().slice(-1);
    const revealed = logEntry?.public.filter(
      (message) => message.key === "lorcana.outcome.revealedCard",
    );
    expect(revealed).toHaveLength(2);
    const boardAfterReveal = testEngine.getBoard("playerTwo");
    expect(boardAfterReveal.players[PLAYER_ONE].deckTop).toBeUndefined();
    expect(definitionIdsVisible(boardAfterReveal)).not.toContain(nonFloodbornTopCard.id);

    for (const filler of revealWindowFillers) {
      expect(testEngine.asPlayerOne().quest(filler)).toBeSuccessfulCommand();
    }

    expect(testEngine.asPlayerOne().getCardZone(nonFloodbornTopCard)).toBe("deck");
    const boardLater = testEngine.getBoard("playerTwo");
    expect(boardLater.players[PLAYER_ONE].deckTop).toBeUndefined();
    expect(definitionIdsVisible(boardLater)).not.toContain(nonFloodbornTopCard.id);
  });
});
