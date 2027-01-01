// Plan 405: a strategy played below full strength, the way a person does.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  type TestFixtureCardEntry,
} from "../../testing";
import type { LorcanaMatchState } from "../../types";
import { boardControlLoreRaceAutomatedActionStrategy as strategy } from "../default-strategy";
import {
  knownToActor,
  midGame,
  moveHiddenCards,
  serverWithState,
  template,
} from "../hidden-cards.test-helpers";
import type { AutomatedActionStrategy } from "../types";
import { createHumanLikeStrategy, type HumanLikeHabits } from "./human-like";

type Side = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];
type Fixture = [mine: Side, theirs?: Side];

const quester = createMockCharacter({ id: "human-quester", name: "Quester", cost: 3, lore: 3 });
const base = createMockCharacter({ id: "human-base", name: "Hero", version: "Young", cost: 2 });
const shifted = createMockCharacter({
  id: "human-shifted",
  name: "Hero",
  version: "Grown",
  cost: 6,
  lore: 2,
  abilities: [{ type: "keyword", keyword: "Shift", cost: { ink: 3 }, text: "Shift 3" }],
});
const spare = createMockCharacter({ id: "human-spare", name: "Spare", cost: 8 });
const cheap = createMockCharacter({ id: "human-cheap", name: "Cheap", cost: 2 });
const dearer = createMockCharacter({ id: "human-dearer", name: "Dearer", cost: 3 });
const reckless = createMockCharacter({
  id: "human-reckless",
  name: "Reckless",
  cost: 2,
  strength: 1,
  willpower: 1,
  abilities: [{ type: "keyword", keyword: "Reckless", text: "Reckless" }],
});
const wall = createMockCharacter({
  id: "human-wall",
  name: "Wall",
  cost: 6,
  strength: 9,
  willpower: 9,
});
const ready = (card: TestFixtureCardEntry) => ({ card, isDrying: false }) as TestFixtureCardEntry;

/** The moves a strategy offers in a position, best first; none means it ends the turn. */
function offered(own: AutomatedActionStrategy, [mine, theirs]: Fixture) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 5, ...mine },
    { deck: 5, ...theirs },
  )
    .asServer()
    .enumerateAutomatedActionsForCurrentActor({ ordering: "strategy", strategy: own }).candidates;
}

function playGame(one: AutomatedActionStrategy, seed: string) {
  const server = template.createServer({ seed, matchID: seed });
  expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
  const moves: string[] = [];
  const game = server.fastRollout({
    seed,
    maxSteps: 900,
    policy: {
      kind: "custom",
      choose({ actorId }) {
        const [move = "pass" as const] = server.enumerateAutomatedActionsForCurrentActor({
          ordering: "strategy",
          strategy: actorId === PLAYER_ONE ? one : strategy,
        }).candidates;
        moves.push(JSON.stringify(move));
        return move;
      },
    },
  });
  return { moves, winner: game.winner };
}

describe("human-like play", () => {
  it("is the strategy itself at full strength, move for move", () => {
    const own = playGame(strategy, "human-full");
    expect(own.winner).toBeDefined();
    expect(
      playGame(createHumanLikeStrategy(strategy, { seed: 1, strength: 1 }), "human-full"),
    ).toEqual(own);
  });

  it("gives the same game for the same seed and other mistakes for another", () => {
    const play = (seed: number) =>
      playGame(createHumanLikeStrategy(strategy, { seed, strength: 0.3 }), "human-seed");
    const first = play(1);
    expect(first.winner).toBeDefined();
    expect(play(1)).toEqual(first);
    expect(play(2).moves).not.toEqual(first.moves);
  });

  it("goes wrong more often when it is weaker, and more often for a small loss than a big one", () => {
    const close: Fixture = [
      { inkwell: 2, hand: [cheap, { ...cheap, id: "human-cheap-b", name: "Alike", lore: 0 }] },
    ];
    const clear: Fixture = [{ play: [ready(quester)], hand: [spare], inkwell: 9 }];
    const wrong = (fixture: Fixture, strength: number) => {
      const own = JSON.stringify(offered(strategy, fixture)[0]);
      return Array.from({ length: 60 }, (_, seed) =>
        JSON.stringify(offered(createHumanLikeStrategy(strategy, { seed, strength }), fixture)[0]),
      ).filter((move) => move !== own).length;
    };
    expect(wrong(close, 0.8)).toBeGreaterThan(wrong(clear, 0.8));
    expect(wrong(close, 0.2)).toBeGreaterThan(wrong(close, 0.95));
  });

  it("never misses a quest that wins", () => {
    const winning: Fixture = [{ lore: 17, play: [ready(quester)], hand: [cheap], inkwell: 5 }];
    for (let seed = 0; seed < 40; seed += 1) {
      const habits = { inkLate: 1, missShift: 1, questFirst: 1 };
      const weak = createHumanLikeStrategy(strategy, { habits, seed, strength: 0 });
      expect(offered(weak, winning)[0]?.family).toBe("quest");
    }
  });

  it("always answers a prompt as the strategy does", () => {
    const server = template.createServer({ seed: "human-prompt", matchID: "human-prompt" });
    expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
    const list = (own: AutomatedActionStrategy) =>
      server.enumerateAutomatedActionsForCurrentActor({ ordering: "strategy", strategy: own })
        .candidates;
    expect(list(strategy)[0]?.family).toBe("alterHand");
    for (let seed = 0; seed < 10; seed += 1) {
      expect(list(createHumanLikeStrategy(strategy, { seed, strength: 0 }))).toEqual(
        list(strategy),
      );
    }
  });

  it("does not end the turn while a Reckless character still has to challenge", () => {
    const fixture: Fixture = [
      { play: [ready(reckless)] },
      { play: [{ card: wall, exerted: true } as TestFixtureCardEntry] },
    ];
    for (let seed = 0; seed < 40; seed += 1) {
      expect(
        offered(createHumanLikeStrategy(strategy, { seed, strength: 0 }), fixture).length,
      ).toBeGreaterThan(0);
    }
  });

  it("never reads hidden cards: moving them leaves the offered moves unchanged", () => {
    const real = midGame("human-hidden", "human-hidden", 4);
    const actorId = real.getCurrentActorId()!;
    const other = serverWithState(
      moveHiddenCards(
        real.getState() as LorcanaMatchState,
        actorId,
        actorId === PLAYER_ONE ? PLAYER_TWO : PLAYER_ONE,
        knownToActor(real, actorId),
      ),
      "human-hidden-moved",
    );
    for (let seed = 0; seed < 10; seed += 1) {
      const weak = createHumanLikeStrategy(strategy, { seed, strength: 0.3 });
      const [one, two] = [real, other].map(
        (server) =>
          server.enumerateAutomatedActionsForCurrentActor({ ordering: "strategy", strategy: weak })
            .candidates,
      );
      expect(two).toEqual(one!);
    }
  });

  describe("habits of a beginner, each with its own switch", () => {
    const withHabit = (habits: HumanLikeHabits) =>
      createHumanLikeStrategy(strategy, { habits, seed: 1, strength: 1 });

    it("inks after playing", () => {
      const fixture: Fixture = [{ inkwell: 2, hand: [cheap, dearer, spare] }];
      expect(offered(strategy, fixture)[0]?.family).toBe("putCardIntoInkwell");
      expect(offered(withHabit({ inkLate: 1 }), fixture)[0]?.family).toBe("playCard");
      expect(offered(withHabit({ inkLate: 0 }), fixture)).toEqual(offered(strategy, fixture));
    });

    it("does not see a Shift", () => {
      const fixture: Fixture = [{ inkwell: 3, play: [ready(base)], hand: [shifted] }];
      const shifts = (own: AutomatedActionStrategy) =>
        offered(own, fixture).filter((move) => move.family === "playCard").length;
      expect(shifts(strategy)).toBe(1);
      expect(shifts(withHabit({ missShift: 1 }))).toBe(0);
    });

    it("quests before it looks at anything else", () => {
      const fixture: Fixture = [
        { inkwell: 2, play: [ready(quester)], hand: [cheap, dearer, spare] },
      ];
      expect(offered(strategy, fixture)[0]?.family).not.toBe("quest");
      expect(offered(withHabit({ questFirst: 1 }), fixture)[0]?.family).toBe("quest");
    });
  });

  it("keeps the habits about the order of a turn below full strength", () => {
    const hand: Fixture = [{ inkwell: 2, play: [ready(quester)], hand: [cheap, dearer, spare] }];
    let inksLate = 0;
    let questsFirst = 0;
    for (let seed = 0; seed < 40; seed += 1) {
      const moves = (habits: HumanLikeHabits) =>
        offered(createHumanLikeStrategy(strategy, { habits, seed, strength: 0.8 }), hand).map(
          ({ family }) => family,
        );
      const late = moves({ inkLate: 1 });
      const ink = late.indexOf("putCardIntoInkwell");
      if (ink !== -1 && late.some((family) => family !== "putCardIntoInkwell")) {
        expect(late.slice(ink).every((family) => family === "putCardIntoInkwell")).toBe(true);
        inksLate += 1;
      }
      const first = moves({ questFirst: 1 });
      if (first.includes("quest")) {
        expect(first[0]).toBe("quest");
        questsFirst += 1;
      }
    }
    expect(inksLate).toBeGreaterThan(20);
    expect(questsFirst).toBeGreaterThan(20);
  });

  it("refuses a strength outside 0 to 1", () => {
    expect(() => createHumanLikeStrategy(strategy, { seed: 1, strength: 1.5 })).toThrow("strength");
    expect(() => createHumanLikeStrategy(strategy, { seed: 1, strength: Number.NaN })).toThrow(
      "strength",
    );
  });
});
