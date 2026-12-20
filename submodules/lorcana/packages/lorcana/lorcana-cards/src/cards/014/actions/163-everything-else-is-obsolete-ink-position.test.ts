import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { everythingElseIsObsolete } from "./163-everything-else-is-obsolete";

// Handoff 3 item 7. "Look at the top 3 cards of your deck. Put one into your inkwell
// facedown and exerted, one on the top of your deck, and one on the bottom of your
// deck." Each looked-at card goes where the player assigned it, whatever its
// position among the three; the uninked cards never both end on top.
// Fixture deck: index 0 = bottom, last = top.
const below = createMockCharacter({ id: "eeio-pos-below", name: "Below", cost: 1 });
const deepest = createMockCharacter({ id: "eeio-pos-deepest", name: "Deepest", cost: 2 });
const middle = createMockCharacter({ id: "eeio-pos-middle", name: "Middle", cost: 3 });
const topmost = createMockCharacter({ id: "eeio-pos-topmost", name: "Topmost", cost: 4 });

function setup() {
  return LorcanaMultiplayerTestEngine.createWithFixture({
    hand: [everythingElseIsObsolete],
    inkwell: everythingElseIsObsolete.cost,
    deck: [below, deepest, middle, topmost],
  });
}

describe("Everything Else Is Obsolete - inkwell card from any position", () => {
  it("inks the topmost looked-at card; the deepest goes on top, the middle on the bottom", () => {
    const g = setup();
    expect(
      g.asPlayerOne().playCard(everythingElseIsObsolete, {
        destinations: [
          { zone: "inkwell", cards: [topmost] },
          { zone: "deck-top", cards: [deepest] },
          { zone: "deck-bottom", cards: [middle] },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(g.asPlayerOne().getCardZone(topmost)).toBe("inkwell");
    expect(g.isExerted(topmost)).toBe(true);
    expect(g.isCardFaceDown(topmost, "inkwell", PLAYER_ONE)).toBe(true);
    expect(g.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      middle.id,
      below.id,
      deepest.id,
    ]);
  });

  it("inks the deepest looked-at card; the topmost goes to the bottom, the middle on top", () => {
    const g = setup();
    expect(
      g.asPlayerOne().playCard(everythingElseIsObsolete, {
        destinations: [
          { zone: "inkwell", cards: [deepest] },
          { zone: "deck-top", cards: [middle] },
          { zone: "deck-bottom", cards: [topmost] },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(g.asPlayerOne().getCardZone(deepest)).toBe("inkwell");
    expect(g.isExerted(deepest)).toBe(true);
    expect(g.isCardFaceDown(deepest, "inkwell", PLAYER_ONE)).toBe(true);
    expect(g.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      topmost.id,
      below.id,
      middle.id,
    ]);
  });

  it("inks the deepest card through the pending prompt with the same routing", () => {
    const g = setup();
    expect(g.asPlayerOne().playCard(everythingElseIsObsolete)).toBeSuccessfulCommand();
    expect(
      g.asPlayerOne().resolveNextPending({
        destinations: [
          { zone: "inkwell", cards: [deepest] },
          { zone: "deck-top", cards: [topmost] },
          { zone: "deck-bottom", cards: [middle] },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(g.asPlayerOne().getCardZone(deepest)).toBe("inkwell");
    expect(g.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      middle.id,
      below.id,
      topmost.id,
    ]);
  });
});
