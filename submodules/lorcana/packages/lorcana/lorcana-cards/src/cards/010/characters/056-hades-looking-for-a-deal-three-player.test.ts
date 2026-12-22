// "draw 2 cards unless that character's player puts that card on the bottom of
// their deck": the chosen character belongs to player three, who decides.
import { describe, expect, it } from "bun:test";
import { createMockCharacter, LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { hadesLookingForADeal } from "./056-hades-looking-for-a-deal";

const third = "player_three";

const victim = createMockCharacter({
  id: "hades-deal-three-victim",
  name: "Victim",
  cost: 2,
  strength: 2,
  willpower: 6,
  lore: 1,
});

function chooseVictim() {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [hadesLookingForADeal], inkwell: hadesLookingForADeal.cost, deck: 10 },
    { deck: 5 },
    { additionalPlayers: { [third]: { play: [victim], deck: 5 } } },
  );
  const victimId = g.findCardInstanceId(victim, "play", third);
  expect(g.asPlayerOne().playCard(hadesLookingForADeal)).toBeSuccessfulCommand();
  expect(
    g.asPlayerOne().resolvePendingByCard(hadesLookingForADeal, {
      resolveOptional: true,
      targets: [victimId],
    }),
  ).toBeSuccessfulCommand();
  return { g, victimId };
}

describe("Hades - Looking for a Deal - three players", () => {
  it("WHAT D'YA SAY?: that character's player puts it on the bottom of their deck", () => {
    const { g, victimId } = chooseVictim();
    expect(g.asLorcanaPlayer(third).respondWithChoice(0)).toBeSuccessfulCommand();

    expect(g.getCardInstanceIdsInZone("deck", third)).toContain(victimId);
    expect(g.asPlayerOne().getZonesCardCount().hand).toBe(0);
  });

  it("WHAT D'YA SAY?: that character's player refuses and Hades's controller draws 2", () => {
    const { g, victimId } = chooseVictim();
    expect(g.asLorcanaPlayer(third).respondWithChoice(1)).toBeSuccessfulCommand();

    expect(g.getCardInstanceIdsInZone("play", third)).toContain(victimId);
    expect(g.asPlayerOne().getZonesCardCount().hand).toBe(2);
  });

  it("WHAT D'YA SAY?: that character's player leaves at the prompt and Hades's controller draws 2", () => {
    const { g } = chooseVictim();
    expect(g.asLorcanaPlayer(third).concede(third as never)).toBeSuccessfulCommand();

    expect(g.asPlayerOne().getZonesCardCount().hand).toBe(2);
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  });
});
