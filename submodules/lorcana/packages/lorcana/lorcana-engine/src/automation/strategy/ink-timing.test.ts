// Plan 401: the bot inks before it plays when the extra ink pays for a dearer card.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "../../testing";
import { bestDeckAwareLoreRaceAutomatedActionStrategy } from "../deck-aware-strategy";
import {
  aggressiveBoardControlLoreRaceAutomatedActionStrategy,
  boardControlLoreRaceAutomatedActionStrategy,
} from "../default-strategy";
import type { AutomatedActionCandidate } from "../types";

const one = createMockCharacter({ id: "timing-one", name: "One", cost: 1, lore: 1 });
const three = createMockCharacter({ id: "timing-three", name: "Three", cost: 3, lore: 1 });
const four = createMockCharacter({ id: "timing-four", name: "Four", cost: 4, lore: 1 });
const otherFour = createMockCharacter({ id: "timing-four-b", name: "Other Four", cost: 4 });
const five = createMockCharacter({ id: "timing-five", name: "Five", cost: 5, lore: 1 });
const spare = createMockCharacter({ id: "timing-spare", name: "Spare", cost: 7, lore: 1 });
const lockedThree = createMockCharacter({
  id: "timing-locked-three",
  name: "Locked Three",
  cost: 3,
  inkable: false,
});
const quester = createMockCharacter({ id: "timing-quester", name: "Quester", cost: 2, lore: 2 });

type Fixture = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

const strategies = [
  boardControlLoreRaceAutomatedActionStrategy,
  aggressiveBoardControlLoreRaceAutomatedActionStrategy,
  bestDeckAwareLoreRaceAutomatedActionStrategy,
];

for (const strategy of strategies) {
  describe(`${strategy.name}: when to ink`, () => {
    const start = (fixture: Fixture, opponent: Fixture = {}) =>
      LorcanaMultiplayerTestEngine.createWithFixture(
        { deck: 5, ...fixture },
        { deck: 5, ...opponent },
      );

    /** Plays the strategy's first choice until it passes; "family name" per action. */
    function playTurn(engine: LorcanaMultiplayerTestEngine, limit = 8): string[] {
      const played: string[] = [];
      while (played.length < limit) {
        const server = engine.asServer();
        const [candidate] = server.enumerateAutomatedActionsForCurrentActor({
          ordering: "strategy",
          strategy,
        }).candidates;
        if (!candidate) {
          break;
        }
        played.push(describeAction(engine, candidate));
        expect(server.executeAutomatedActionCandidateForCurrentActor(candidate).success).toBe(true);
      }
      return played;
    }

    function describeAction(
      engine: LorcanaMultiplayerTestEngine,
      candidate: AutomatedActionCandidate,
    ): string {
      return "cardId" in candidate
        ? `${candidate.family} ${engine.asServer().getBoard().cards[candidate.cardId]?.fullName?.split(" - ")[0]}`
        : candidate.family;
    }

    it("inks the spare card, then plays the card the extra ink pays for", () => {
      const engine = start({ inkwell: 3, hand: [three, four, spare] });
      expect(playTurn(engine)).toEqual(["putCardIntoInkwell Spare", "playCard Four"]);
    });

    it("inks before questing when the extra ink pays for a dearer card", () => {
      const engine = start({ inkwell: 3, hand: [four, spare], play: [quester] });
      expect(playTurn(engine)[0]).toBe("putCardIntoInkwell Spare");
    });

    it("does not ink the only copy of the card it wants to play", () => {
      const engine = start({ inkwell: 3, hand: [four] });
      expect(playTurn(engine)).toEqual(["putCardIntoInkwell Four"]);

      // With a payable card to ink instead, the wanted card is kept.
      expect(playTurn(start({ inkwell: 3, hand: [three, four] }))).toEqual([
        "putCardIntoInkwell Three",
        "playCard Four",
      ]);
    });

    it("inks one of two wanted cards and plays the other", () => {
      const actions = playTurn(start({ inkwell: 3, hand: [four, otherFour] }));
      expect(actions.map((action) => action.split(" ")[0])).toEqual([
        "putCardIntoInkwell",
        "playCard",
      ]);
    });

    it("plays first when one more ink buys nothing dearer", () => {
      const engine = start({ inkwell: 3, hand: [three, five, spare] });
      expect(playTurn(engine)[0]).toBe("playCard Three");
    });

    it("plays first when the only card to ink is the wanted one", () => {
      expect(playTurn(start({ inkwell: 3, hand: [lockedThree, four] }))[0]).toBe(
        "playCard Locked Three",
      );
    });

    it("answers the mulligan before it inks", () => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture(
        { deck: [one, one, one, spare, spare, spare, spare] },
        { deck: [one, one, one, spare, spare, spare, spare] },
        { skipPreGame: false },
      );
      const families = playTurn(engine, 3).map((action) => action.split(" ")[0]);
      expect(families).toEqual(["chooseWhoGoesFirst", "alterHand", "alterHand"]);
    });

    it("quests first when questing wins the game", () => {
      const engine = start({ inkwell: 3, hand: [four, spare], play: [quester], lore: 18 });
      expect(playTurn(engine, 1)).toEqual(["quest Quester"]);
    });

    it("does not look at the opponent's hand", () => {
      const choice = (hand: Fixture["hand"]) =>
        playTurn(start({ inkwell: 3, hand: [three, five, spare] }, { hand }), 1);
      expect(choice([four, four])).toEqual(choice([five, five]));
    });
  });
}
