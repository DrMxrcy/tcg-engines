// "Chosen opposing character can't quest during their next turn" lasts for
// the next turn of that character's owner (CR 6.1.13), with four players too.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { heffalumpsAndWoozles } from "./095-heffalumps-and-woozles";

const third = "player_three";
const fourth = "player_four";
const quester = createMockCharacter({ id: "hw-4p-quester", name: "Quester", cost: 1 });

describe("Heffalumps and Woozles - four players", () => {
  it("the chosen character can't quest during its owner's next turn, two seats away", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [heffalumpsAndWoozles], inkwell: heffalumpsAndWoozles.cost, deck: 8 },
      { deck: 8 },
      {
        additionalPlayers: {
          [third]: { play: [{ card: quester, isDrying: false }], deck: 8 },
          [fourth]: { deck: 8 },
        },
      },
    );
    const target = g.findCardInstanceId(quester, "play", third);
    expect(
      g.asPlayerOne().playCard(heffalumpsAndWoozles, { targets: [target] }),
    ).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(third).quest(quester)).not.toBeSuccessfulCommand();
  });
});
