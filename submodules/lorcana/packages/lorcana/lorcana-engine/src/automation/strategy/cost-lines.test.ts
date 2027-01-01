// Plan 403: a Shift counts at the ink it costs, and a Shift or a sung song goes first when it pays.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockSong,
  type TestFixtureCardEntry,
} from "../../testing";
import { bestDeckAwareLoreRaceAutomatedActionStrategy } from "../deck-aware-strategy";
import {
  aggressiveBoardControlLoreRaceAutomatedActionStrategy,
  boardControlLoreRaceAutomatedActionStrategy,
} from "../default-strategy";

const base = createMockCharacter({ id: "cost-base", name: "Hero", version: "Young", cost: 2 });
const otherBase = createMockCharacter({ id: "cost-base-b", name: "Hero", version: "Kid", cost: 1 });
const shifted = createMockCharacter({
  id: "cost-shifted",
  name: "Hero",
  version: "Grown",
  cost: 6,
  lore: 2,
  abilities: [{ type: "keyword", keyword: "Shift", cost: { ink: 3 }, text: "Shift 3" }],
});
const plain = createMockCharacter({ id: "cost-plain", name: "Plain", cost: 3, lore: 1 });
const spare = createMockCharacter({ id: "cost-spare", name: "Spare", cost: 8, lore: 1 });
const singer = createMockCharacter({ id: "cost-singer", name: "Singer", cost: 4, lore: 1 });
const star = createMockCharacter({ id: "cost-star", name: "Star", cost: 4, lore: 3 });
const song = createMockSong({
  id: "cost-song",
  name: "A Song",
  cost: 3,
  text: "Draw a card.",
  abilities: [{ type: "action", effect: { type: "draw", amount: 1, target: "CONTROLLER" } }],
});

const ready = (card: TestFixtureCardEntry) => ({ card, isDrying: false }) as TestFixtureCardEntry;
const exerted = (card: TestFixtureCardEntry) =>
  ({ card, isDrying: false, exerted: true }) as TestFixtureCardEntry;

type Fixture = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

const strategies = [
  boardControlLoreRaceAutomatedActionStrategy,
  aggressiveBoardControlLoreRaceAutomatedActionStrategy,
  bestDeckAwareLoreRaceAutomatedActionStrategy,
];

for (const strategy of strategies) {
  describe(`${strategy.name}: Shift and songs`, () => {
    /** The strategy's first `count` actions: "family card (how it is paid, with which character)". */
    function firstActions(fixture: Fixture, count = 1): string[] {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 5, ...fixture });
      const server = engine.asServer();
      const nameOf = (id: string) => server.getBoard().cards[id]?.fullName ?? id;
      return Array.from({ length: count }, () => {
        const [candidate] = server.enumerateAutomatedActionsForCurrentActor({
          ordering: "strategy",
          strategy,
        }).candidates;
        if (!candidate || !("cardId" in candidate)) {
          return candidate?.family ?? "none";
        }
        const cost = candidate.family === "playCard" ? candidate.cost : undefined;
        const paid =
          typeof cost !== "object"
            ? ""
            : cost.cost === "shift"
              ? ` (shift ${nameOf(cost.shiftTarget)})`
              : cost.cost === "sing"
                ? ` (sing ${nameOf(cost.singer)})`
                : "";
        const action = `${candidate.family} ${nameOf(candidate.cardId)}${paid}`;
        expect(server.executeAutomatedActionCandidateForCurrentActor(candidate).success).toBe(true);
        return action;
      });
    }

    it("shifts first when the ink pays for the Shift or a plain play", () => {
      const [first] = firstActions({ inkwell: 3, play: [ready(base)], hand: [plain, shifted] });
      expect(first).toMatch(/^playCard Hero - Grown \(shift Hero - Young\)/);
    });

    it("inks first when the Shift is one ink short", () => {
      const actions = firstActions({ inkwell: 2, play: [ready(base)], hand: [shifted, spare] }, 2);
      expect(actions[0]).toMatch(/^putCardIntoInkwell Spare/);
      expect(actions[1]).toMatch(/^playCard Hero - Grown \(shift/);
    });

    it("sings the song and keeps the ink for another card", () => {
      const actions = firstActions({ inkwell: 3, play: [ready(singer)], hand: [song, plain] }, 2);
      expect(actions[0]).toMatch(/^playCard A Song.*\(sing Singer/);
      expect(actions[1]).toMatch(/^playCard Plain/);
    });

    it("shifts onto the ready character, not the exerted one that costs less", () => {
      const [first] = firstActions({
        inkwell: 3,
        play: [exerted(otherBase), ready(base)],
        hand: [plain, shifted],
      });
      expect(first).toMatch(/\(shift Hero - Young\)/);
    });

    it("plays the plain card when the ink buys more that way", () => {
      const bigBase = createMockCharacter({
        id: "cost-big",
        name: "Hero",
        version: "Big",
        cost: 5,
      });
      const [first] = firstActions({
        inkwell: 3,
        play: [exerted(bigBase)],
        hand: [plain, shifted],
      });
      expect(first).toMatch(/^playCard Plain/);
    });

    it("quests instead of singing when the quest wins the game", () => {
      const [first] = firstActions({
        inkwell: 3,
        lore: 17,
        play: [ready(star)],
        hand: [song, plain],
      });
      expect(first).toMatch(/^quest Star/);
    });
  });
}
