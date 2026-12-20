// "Chosen opposing character can't quest during their next turn" lasts for the
// next turn of that character's owner (CR 6.1.13), even when another opponent
// takes a turn first. Three players; player one chooses player three's character.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { jasperCommonCrook } from "./081-jasper-common-crook";

const third = "player_three";
const quester = createMockCharacter({ id: "jasper-3p-quester", name: "Quester", cost: 1 });

describe("Jasper - Common Crook - three players", () => {
  it("the chosen character can't quest during its owner's next turn, two seats away", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: jasperCommonCrook, isDrying: false }], deck: 8 },
      { deck: 8 },
      { additionalPlayers: { [third]: { play: [{ card: quester, isDrying: false }], deck: 8 } } },
    );
    const target = g.findCardInstanceId(quester, "play", third);

    expect(g.asPlayerOne().quest(jasperCommonCrook)).toBeSuccessfulCommand();
    expect(
      g.asPlayerOne().resolvePendingByCard(jasperCommonCrook, { targets: [target] }),
    ).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(third).quest(quester)).not.toBeSuccessfulCommand();
  });

  it("the restriction ends with that turn: the character quests on its owner's following turn", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: jasperCommonCrook, isDrying: false }], deck: 8 },
      { deck: 8 },
      { additionalPlayers: { [third]: { play: [{ card: quester, isDrying: false }], deck: 8 } } },
    );
    const target = g.findCardInstanceId(quester, "play", third);

    expect(g.asPlayerOne().quest(jasperCommonCrook)).toBeSuccessfulCommand();
    expect(
      g.asPlayerOne().resolvePendingByCard(jasperCommonCrook, { targets: [target] }),
    ).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();

    expect(g.asLorcanaPlayer(third).quest(quester)).toBeSuccessfulCommand();
  });
});
