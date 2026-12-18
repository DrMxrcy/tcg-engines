import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { dragonFire, heiheiBoatSnack, mickeyMouseTrueFriend, simbaProtectiveCub } from "../../001";
import { jasmineSteadyStrategist } from "../../008";
import { colorsOfTheWind } from "./064-colors-of-the-wind";

describe("Colors of the Wind", () => {
  it("draws for each distinct single ink type revealed", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [colorsOfTheWind],
        inkwell: colorsOfTheWind.cost,
        deck: [heiheiBoatSnack, mickeyMouseTrueFriend, dragonFire],
      },
      {
        deck: [simbaProtectiveCub],
      },
    );

    expect(testEngine.asPlayerOne().playCard(colorsOfTheWind)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(2);
  });

  it("counts both ink types on a dual-ink revealed card", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [colorsOfTheWind],
        inkwell: colorsOfTheWind.cost,
        deck: [heiheiBoatSnack, mickeyMouseTrueFriend, simbaProtectiveCub, jasmineSteadyStrategist],
      },
      {
        deck: [dragonFire],
      },
    );

    expect(testEngine.asPlayerOne().playCard(colorsOfTheWind)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(3);
  });

  it("regression: works correctly when sung (played via singing) instead of paying ink", () => {
    const singer = createMockCharacter({
      id: "colors-test-singer",
      name: "Singer",
      cost: 4,
      strength: 2,
      willpower: 3,
      lore: 1,
    });

    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [colorsOfTheWind],
        play: [singer],
        deck: [heiheiBoatSnack, mickeyMouseTrueFriend, dragonFire],
      },
      {
        deck: [simbaProtectiveCub],
      },
    );

    const singerId = testEngine.findCardInstanceId(singer, "play", "p1");

    // Sing Colors of the Wind instead of paying ink
    expect(testEngine.asPlayerOne().singSong(colorsOfTheWind, singer)).toBeSuccessfulCommand();

    // Should still reveal and draw cards based on distinct ink types
    // heiheiBoatSnack is amber, simbaProtectiveCub is amber = 1 distinct type
    // But the top card is heiheiBoatSnack and opponent's top is simbaProtectiveCub
    // Both amber = 1 type = draw 1 card
    expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBeGreaterThanOrEqual(1);
  });
});

const revealWindowFillers = [1, 2, 3].map((n) =>
  createMockCharacter({
    id: `colors-of-the-wind-reveal-filler-${n}`,
    name: `Reveal Filler ${n}`,
    cost: 1,
  }),
);

function definitionIdsVisible(board: {
  cards: Record<string, { definitionId?: string } | undefined>;
}) {
  return Object.values(board.cards).map((card) => card?.definitionId);
}

describe("Colors of the Wind - reveal window", () => {
  it("shows the opponent's revealed top card right after, then hides it while it stays in their deck", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [colorsOfTheWind],
        inkwell: colorsOfTheWind.cost,
        play: revealWindowFillers.map((card) => ({ card, isDrying: false })),
        deck: [heiheiBoatSnack, mickeyMouseTrueFriend, dragonFire],
      },
      {
        deck: [simbaProtectiveCub],
      },
    );

    expect(testEngine.asPlayerOne().playCard(colorsOfTheWind)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getCardZone(simbaProtectiveCub)).toBe("deck");

    // Right after the effect, the revealed card is still shown on top of the opponent's deck.
    const boardAfterReveal = testEngine.getBoard("playerOne");
    const revealedTop = boardAfterReveal.players[PLAYER_TWO].deckTop as string;
    expect(boardAfterReveal.cards[revealedTop]?.definitionId).toBe(simbaProtectiveCub.id);

    for (const filler of revealWindowFillers) {
      expect(testEngine.asPlayerOne().quest(filler)).toBeSuccessfulCommand();
    }

    // The card never left the deck: once the reveal window ends, its identity is hidden again.
    expect(testEngine.asPlayerTwo().getCardZone(simbaProtectiveCub)).toBe("deck");
    const boardLater = testEngine.getBoard("playerOne");
    expect(boardLater.players[PLAYER_TWO].deckTop).toBeUndefined();
    expect(definitionIdsVisible(boardLater)).not.toContain(simbaProtectiveCub.id);
  });
});
