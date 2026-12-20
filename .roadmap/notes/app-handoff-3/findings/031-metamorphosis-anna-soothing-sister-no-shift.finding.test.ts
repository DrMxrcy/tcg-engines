import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { annaSoothingSister } from "../../011/characters/050-anna-soothing-sister";
import { annaLittleSister } from "../../011/characters/052-anna-little-sister";
import { metamorphosis } from "./031-metamorphosis";

// Handoff 3 item 9. Metamorphosis: "Shift a character from your discard for free."
// Anna - Soothing Sister: "If a card left a player's discard this turn, this card
// gains Shift 0." Once a card has left a discard this turn, Anna in the discard
// has Shift and is a legal Metamorphosis choice (CR 8.10.1).
describe("Metamorphosis - Anna - Soothing Sister's conditional Shift", () => {
  it("does not shift Anna from the discard when no card left a discard this turn", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [metamorphosis],
      discard: [annaSoothingSister],
      play: [{ card: annaLittleSister, isDrying: false }],
      inkwell: metamorphosis.cost,
      deck: 10,
    });

    g.asPlayerOne().playCard(metamorphosis, { targets: [annaSoothingSister, annaLittleSister] });
    expect(g.asPlayerOne().getCardZone(annaSoothingSister)).toBe("discard");
  });
});
