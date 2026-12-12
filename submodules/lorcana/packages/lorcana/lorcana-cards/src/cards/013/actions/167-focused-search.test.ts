import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { focusedSearch } from "./167-focused-search";

const kevin = createMockCharacter({
  id: "focused-search-kevin",
  name: "Kevin",
  cost: 2,
  lore: 1,
});
const notKevin = createMockCharacter({
  id: "focused-search-not-kevin",
  name: "Russell",
  cost: 2,
  lore: 3,
});
const item = createMockItem({ id: "focused-search-item", name: "Search Item", cost: 1 });
const action = createMockAction({ id: "focused-search-action", name: "Search Action", cost: 1 });

function setup() {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
    hand: [focusedSearch],
    inkwell: focusedSearch.cost,
    deck: [notKevin, kevin, item, action],
  });
  expect(testEngine.asPlayerOne().playCard(focusedSearch)).toBeSuccessfulCommand();
  return testEngine;
}

describe("Focused Search", () => {
  describe("Look at the top 4 cards of your deck. You may reveal a character card named Kevin or an item card and put it into your hand. Put the rest on the bottom of your deck in any order.", () => {
    it("puts a character card named Kevin into hand", () => {
      const testEngine = setup();
      expect(
        testEngine.asPlayerOne().resolveNextPending({
          destinations: [
            { zone: "hand", cards: [kevin] },
            { zone: "deck-bottom", cards: [notKevin, item, action] },
          ],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(kevin)).toBe("hand");
    });

    it("puts an item card into hand", () => {
      const testEngine = setup();
      expect(
        testEngine.asPlayerOne().resolveNextPending({
          destinations: [
            { zone: "hand", cards: [item] },
            { zone: "deck-bottom", cards: [notKevin, kevin, action] },
          ],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(item)).toBe("hand");
    });

    it("refuses a character card not named Kevin", () => {
      const testEngine = setup();
      expect(
        testEngine.asPlayerOne().resolveNextPending({
          destinations: [
            { zone: "hand", cards: [notKevin] },
            { zone: "deck-bottom", cards: [kevin, item, action] },
          ],
        }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(notKevin)).toBe("deck");
    });

    it("automated destinations never put a character not named Kevin into hand", () => {
      const testEngine = setup();
      const kevinId = testEngine.findCardInstanceId(kevin, "deck", PLAYER_ONE);
      const notKevinId = testEngine.findCardInstanceId(notKevin, "deck", PLAYER_ONE);
      const handPicks = testEngine
        .asPlayerOne()
        .enumerateAutomatedActions()
        .candidates.flatMap((candidate) =>
          candidate.family === "resolveEffect" && "destinations" in candidate
            ? (candidate.destinations ?? [])
            : [],
        )
        .filter((destination) => destination.zone === "hand")
        .flatMap((destination) => [...destination.cards]);
      expect(handPicks.length).toBeGreaterThan(0);
      expect(handPicks).not.toContain(notKevinId);
      expect(handPicks).toContain(kevinId);
    });
  });
});
