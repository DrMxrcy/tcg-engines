import { describe, expect, it } from "bun:test";
import { createMockAction, createMockCharacter } from "./card-mocks";
import { LorcanaMultiplayerTestEngine } from "./index";

const quester = createMockCharacter({ id: "window-quester", name: "Quester", cost: 1, lore: 1 });
const stop = (id: string, restriction: string, duration: string) =>
  createMockAction({
    id,
    name: id,
    cost: 0,
    abilities: [
      {
        type: "action",
        effect: {
          type: "restriction",
          restriction,
          duration,
          target: {
            selector: "all",
            count: "all",
            owner: "you",
            zones: ["play"],
            cardTypes: ["character"],
          },
        },
      },
    ] as never,
  });

// Plan 299: the same restriction for this turn and for a later turn both count.
describe("one restriction in two separate turns", () => {
  for (const reversed of [false, true]) {
    it(`stops quests in both, ${reversed ? "later" : "this"} turn first`, () => {
      const cards = [
        stop("no-quest-now", "cant-quest", "this-turn"),
        stop("no-quest-later", "cant-quest", "their-next-turn"),
      ];
      const engine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [quester], hand: cards, deck: 6 },
        { deck: 6 },
      );
      const [one, two] = [engine.asPlayerOne(), engine.asPlayerTwo()];
      for (const card of reversed ? cards.toReversed() : cards) {
        expect(one.playCard(card)).toBeSuccessfulCommand();
      }
      const nextTurn = () => {
        expect(one.passTurn()).toBeSuccessfulCommand();
        expect(two.passTurn()).toBeSuccessfulCommand();
      };
      expect(one.quest(quester)).not.toBeSuccessfulCommand();
      nextTurn();
      expect(one.quest(quester)).not.toBeSuccessfulCommand();
      nextTurn();
      expect(one.quest(quester)).toBeSuccessfulCommand();
    });
  }
});
