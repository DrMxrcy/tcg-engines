// CR 2.2.0: 7.1.4 (a player may fail to find a card in a private zone).
import { describe, expect, it } from "bun:test";
import type { Effect } from "@tcg/lorcana-types";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from ".";

const search: Effect = { type: "search-deck", cardType: "character", putInto: "hand" };
const searcher = createMockCharacter({
  id: "conditional-searcher",
  name: "Conditional Searcher",
  cost: 0,
  abilities: [
    {
      type: "triggered",
      trigger: { event: "play", on: "SELF", timing: "when" },
      effect: {
        type: "optional",
        effect: {
          type: "conditional",
          condition: {
            type: "resource-count",
            what: "cards-in-hand",
            controller: "you",
            comparison: "less-than",
            value: 5,
          },
          then: search,
        },
      },
    },
  ],
});
const [first, second] = [1, 2].map((i) =>
  createMockCharacter({ id: `conditional-find-${i}`, name: `Find ${i}`, cost: i }),
);

describe("you may search your deck, inside a condition", () => {
  for (const deck of [[first!], [first!, second!]]) {
    const play = () => {
      const g = LorcanaMultiplayerTestEngine.createWithFixture({ hand: [searcher], deck });
      expect(g.asPlayerOne().playCard(searcher)).toBeSuccessfulCommand();
      return { g, bagId: g.asPlayerOne().getBagEffects()[0]!.id };
    };

    it(`asks once and accepts finding nothing (${deck.length} matching)`, () => {
      const { g, bagId } = play();
      expect(g.asPlayerOne().resolveBag(bagId, { resolveOptional: true })).toBeSuccessfulCommand();
      expect(g.asPlayerOne().getPendingEffects()).toHaveLength(1);
      expect(g.asPlayerOne().resolveNextPending({ targets: [] })).toBeSuccessfulCommand();
      expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
      expect(g.asPlayerOne().getCardZone(first!)).toBe("deck");
    });

    it(`takes the pick together with the yes (${deck.length} matching)`, () => {
      const { g, bagId } = play();
      const targets = [g.findCardInstanceId(first!, "deck")];
      expect(
        g.asPlayerOne().resolveBag(bagId, { resolveOptional: true, targets }),
      ).toBeSuccessfulCommand();
      expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
      expect(g.asPlayerOne().getCardZone(first!)).toBe("hand");
    });
  }
});
