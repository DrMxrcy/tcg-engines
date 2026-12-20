import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { youCameBack } from "../../006/actions/097-you-came-back";
import { demonaImperiousSpellcaster } from "./056-demona-imperious-spellcaster";

// Handoff 3 item 8. Stone by Day: "If you have 3 or more cards in your hand, this
// character can't ready." A ready effect is blocked too, not only the Ready step.
const handCard = createMockCharacter({ id: "demona-sbd-hand-card", name: "Hand Card", cost: 9 });

describe("Demona - Imperious Spellcaster - Stone by Day vs ready effects", () => {
  it("You Came Back can't ready her with 3 cards in hand", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [youCameBack, handCard, handCard, handCard],
        inkwell: youCameBack.cost,
        play: [{ card: demonaImperiousSpellcaster, exerted: true, isDrying: false }],
        deck: 5,
      },
      { deck: 5 },
    );

    expect(
      g.asPlayerOne().playCard(youCameBack, { targets: [demonaImperiousSpellcaster] }),
    ).toBeSuccessfulCommand();
    expect(g.asPlayerOne().isExerted(demonaImperiousSpellcaster)).toBe(true);
  });

  it("You Came Back readies her with 2 cards in hand", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [youCameBack, handCard, handCard],
        inkwell: youCameBack.cost,
        play: [{ card: demonaImperiousSpellcaster, exerted: true, isDrying: false }],
        deck: 5,
      },
      { deck: 5 },
    );

    expect(
      g.asPlayerOne().playCard(youCameBack, { targets: [demonaImperiousSpellcaster] }),
    ).toBeSuccessfulCommand();
    expect(g.asPlayerOne().isExerted(demonaImperiousSpellcaster)).toBe(false);
  });
});
