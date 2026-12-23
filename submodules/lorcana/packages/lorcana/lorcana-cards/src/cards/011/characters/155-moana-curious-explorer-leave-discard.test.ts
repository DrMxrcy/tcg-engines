import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { moanaCuriousExplorer } from "./155-moana-curious-explorer";
import { kristoffIcyExplorer } from "./051-kristoff-icy-explorer";
import { annaSoothingSister } from "./050-anna-soothing-sister";

const inkableInDiscard = createMockCharacter({
  id: "ink-discard-inkable",
  name: "Inkable In Discard",
  cost: 2,
  strength: 1,
  willpower: 1,
  lore: 1,
});
const annaBase = createMockCharacter({ id: "ink-discard-anna-base", name: "Anna", cost: 1 });

describe("putCardIntoInkwell from discard is a card leaving the discard", () => {
  it("inking a card from the hand does not trigger Kristoff - Icy Explorer", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        { card: moanaCuriousExplorer, isDrying: false },
        { card: kristoffIcyExplorer, isDrying: false },
      ],
      hand: [inkableInDiscard],
      deck: 5,
    });

    expect(testEngine.asPlayerOne().ink(inkableInDiscard)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getZonesCardCount("player_one").hand).toBe(0);
  });

  it("Kristoff - Icy Explorer STROKE OF LUCK draws when a card is inked from the discard", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        { card: moanaCuriousExplorer, isDrying: false },
        { card: kristoffIcyExplorer, isDrying: false },
      ],
      discard: [inkableInDiscard],
      deck: 5,
    });
    const handBefore = testEngine.asPlayerOne().getZonesCardCount("player_one").hand;

    expect(testEngine.asPlayerOne().ink(inkableInDiscard)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(inkableInDiscard)).toBe("inkwell");

    // Expected: +1 (once during your turn, whenever a card leaves your discard, draw a card).
    expect(testEngine.asPlayerOne().getZonesCardCount("player_one").hand).toBe(handBefore + 1);
  });

  it("Anna - Soothing Sister gains Shift 0 after a card is inked from the discard", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: moanaCuriousExplorer, isDrying: false }, annaBase],
      hand: [annaSoothingSister],
      discard: [inkableInDiscard],
      inkwell: 0,
      deck: 5,
    });
    expect(testEngine.asPlayerOne().ink(inkableInDiscard)).toBeSuccessfulCommand();
    const shiftTarget = testEngine.findCardInstanceId(annaBase, "play", PLAYER_ONE);

    // The inked card is exerted-free ink (1 ready ink), Shift costs 0 either way.
    expect(
      testEngine.asPlayerOne().playCard(annaSoothingSister, {
        cost: { cost: "shift", shiftTarget },
      }),
    ).toBeSuccessfulCommand();
  });
});
