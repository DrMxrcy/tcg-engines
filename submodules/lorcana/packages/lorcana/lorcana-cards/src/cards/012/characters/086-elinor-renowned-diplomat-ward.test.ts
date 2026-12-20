import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { ward } from "../../../helpers/abilities/ward";
import { elinorRenownedDiplomat } from "./086-elinor-renowned-diplomat";

// Handoff 3 item 2. "deal 1 damage to chosen opposing character, gain 1 lore, and
// draw a card." Not sequential (CR 6.1.5); if no legal choice exists the damage
// resolves with no effect and the rest still happens (CR 1.7.7, CR 1.2.3).
// The empty-board case is covered in 086-elinor-renowned-diplomat.test.ts; this
// covers an opposing board whose only character can't be chosen (Ward, CR 8.15.1).
const exertedAlly1 = createMockCharacter({ id: "elinor-ward-ally-1", name: "Ally 1", cost: 1 });
const exertedAlly2 = createMockCharacter({ id: "elinor-ward-ally-2", name: "Ally 2", cost: 1 });
const deckCard = createMockCharacter({ id: "elinor-ward-deck-card", name: "Deck Card", cost: 1 });
const wardedOpponent = createMockCharacter({
  id: "elinor-ward-opponent",
  name: "Warded Opponent",
  cost: 2,
  strength: 1,
  willpower: 4,
  abilities: [ward],
});

describe("Elinor - Renowned Diplomat - only an unchoosable opposing character", () => {
  it("still gains 1 lore and draws a card when the only opposing character has Ward", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [
          { card: elinorRenownedDiplomat, exerted: true, isDrying: false },
          { card: exertedAlly1, exerted: true, isDrying: false },
          { card: exertedAlly2, exerted: true, isDrying: false },
        ],
        deck: [deckCard],
      },
      {
        play: [{ card: wardedOpponent, isDrying: false }],
        deck: 2,
      },
    );

    const playerOne = testEngine.asPlayerOne();
    const loreBefore = playerOne.getLore("player_one");

    expect(playerOne.passTurn()).toBeSuccessfulCommand();

    expect(playerOne.getBagCount()).toBe(0);
    expect(testEngine.asPlayerTwo().getDamage(wardedOpponent)).toBe(0);
    expect(playerOne.getLore("player_one")).toBe(loreBefore + 1);
    expect(playerOne.getCardZone(deckCard)).toBe("hand");
  });
});
