// Plans 404 and 419: the bot does not turn harm on its own cards, or lose a character in a challenge it calls free.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  type TestFixtureCardEntry,
} from "@tcg/lorcana-engine/testing";
import { getSafeAutomatedActionStrategyOption } from "@tcg/lorcana-engine";
import { kuzcosPalaceHomeOfTheEmperor } from "./003/locations/102-kuzcos-palace-home-of-the-emperor";
import { bellwetherMasterManipulator } from "./010/characters/082-bellwether-master-manipulator";
import { scroogeMcduckShushAgent } from "./010/characters/089-scrooge-mcduck-shush-agent";
import { meridaGiftedArcher } from "./012/characters/089-merida-gifted-archer";
import { cheshireCatNotAllThere } from "./001/characters/071-cheshire-cat-not-all-there";
import { twinFire } from "./006/actions/197-twin-fire";
import { walkThePlank } from "./008/actions/118-walk-the-plank";

const pirate = createMockCharacter({
  id: "own-pirate",
  name: "Pirate",
  cost: 2,
  strength: 1,
  willpower: 3,
  lore: 1,
  classifications: ["Storyborn", "Pirate"],
  // Cannot quest, so it is free for the ability.
  abilities: [{ id: "own-pirate-1", type: "keyword", keyword: "Reckless", text: "Reckless" }],
});
const own = createMockCharacter({
  id: "own-character",
  name: "Own",
  cost: 4,
  strength: 1,
  willpower: 2,
  lore: 2,
});
const foe = createMockCharacter({
  id: "own-foe",
  name: "Foe",
  cost: 4,
  strength: 2,
  willpower: 2,
  lore: 2,
});
const secondFoe = createMockCharacter({
  id: "own-second-foe",
  name: "Second Foe",
  cost: 4,
  strength: 2,
  willpower: 2,
  lore: 2,
});
const fodder = createMockCharacter({
  id: "own-fodder",
  name: "Fodder",
  cost: 9,
  strength: 1,
  willpower: 1,
  lore: 1,
});
const attacker = createMockCharacter({
  id: "own-attacker",
  name: "Attacker",
  cost: 5,
  strength: 4,
  willpower: 6,
  lore: 3,
});
// The same size as Cheshire Cat - Not All There, without the ability.
const plainCat = createMockCharacter({
  id: "own-plain-cat",
  name: "Plain Cat",
  cost: 3,
  strength: 0,
  willpower: 3,
  lore: 2,
});

const ready = (card: TestFixtureCardEntry) => ({ card, isDrying: false }) as TestFixtureCardEntry;
type Fixture = NonNullable<Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0]>;

for (const id of [
  "board-control-lore-race",
  "aggressive-board-control-lore-race",
  "best-deck-aware-lore-race",
]) {
  describe(`${id}: its own cards`, () => {
    const { strategy } = getSafeAutomatedActionStrategyOption(id);

    /** The moves of one turn, and what is left in play on each side. */
    function playTurn(mine: Fixture, theirs: Fixture) {
      const server = LorcanaMultiplayerTestEngine.createWithFixture(
        { deck: 6, ...mine },
        { deck: 6, ...theirs },
      ).asServer();
      const turn = server.getTurnNumber();
      const moves: string[] = [];
      for (let step = 0; step < 12 && server.getTurnNumber() === turn; step += 1) {
        const { selectedCandidate: move } = server.takeAutomatedActionForCurrentActor({ strategy });
        if (move) moves.push(move.family);
      }
      const inPlay = (player: string) =>
        Object.values(server.getBoard().cards)
          .filter(({ ownerId, zone }) => String(ownerId) === player && zone === "play")
          .map(({ fullName }) => fullName)
          .sort();
      return { mine: inPlay("player_one"), moves, theirs: inPlay("player_two") };
    }

    it("aims an ability that Walk the Plank! gives at the opposing character", () => {
      const result = playTurn(
        {
          inkwell: 3,
          hand: [walkThePlank],
          play: [ready(pirate), { card: own, isDrying: false, damage: 1 }],
        },
        { play: [{ card: foe, damage: 1 }] },
      );
      expect(result.moves).toContain("activateAbility");
      expect(result.mine).toEqual(["Own", "Pirate"]);
      expect(result.theirs).toEqual([]);
    });

    it("keeps Twin Fire in hand when only its own character can be hit", () => {
      const result = playTurn({ inkwell: 2, hand: [twinFire], play: [ready(own)] }, {});
      expect(result.moves).not.toContain("playCard");
      expect(result.mine).toEqual(["Own"]);
    });

    it("declines the second part of Twin Fire when only its own character is left to hit", () => {
      const result = playTurn(
        { inkwell: 2, hand: [twinFire, fodder], play: [ready(own)] },
        { play: [foe] },
      );
      expect(result.moves).toContain("playCard");
      expect(result.mine).toEqual(["Own"]);
      expect(result.theirs).toEqual([]);
    });

    it("uses both parts of Twin Fire on two opposing characters", () => {
      const result = playTurn(
        { inkwell: 2, hand: [twinFire, fodder], play: [ready(own)] },
        { play: [foe, secondFoe] },
      );
      expect(result.mine).toEqual(["Own"]);
      expect(result.theirs).toEqual([]);
    });

    it("still challenges the same character without the ability", () => {
      const result = playTurn(
        { play: [ready(attacker)] },
        { play: [{ card: plainCat, exerted: true }] },
      );
      expect(result.moves[0]).toBe("challenge");
      expect(result.theirs).toEqual([]);
    });
  });
}

// The aggressive style makes this trade by its own ranking, before the free-challenge step.
it("board-control-lore-race: quests instead of a challenge that Cheshire Cat answers by banishing the attacker", () => {
  const { strategy } = getSafeAutomatedActionStrategyOption("board-control-lore-race");
  const server = LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 6, play: [ready(attacker)] },
    { deck: 6, play: [{ card: cheshireCatNotAllThere, exerted: true }] },
  ).asServer();
  const { selectedCandidate } = server.takeAutomatedActionForCurrentActor({ strategy });
  expect(selectedCandidate?.family).toBe("quest");
});

describe("board-control-lore-race: a challenge that an ability answers is not free", () => {
  const { strategy } = getSafeAutomatedActionStrategyOption("board-control-lore-race");
  const challenger = createMockCharacter({
    id: "own-challenger",
    name: "Challenger",
    cost: 3,
    strength: 4,
    willpower: 4,
    lore: 2,
  });
  const weak = createMockCharacter({
    id: "own-weak",
    name: "Weak",
    cost: 3,
    strength: 0,
    willpower: 2,
    lore: 2,
  });
  const firstMove = (damage: number, theirs: NonNullable<Fixture["play"]>) =>
    LorcanaMultiplayerTestEngine.createWithFixture(
      {
        deck: 6,
        // Ahead on lore the style prefers its quests, so only a free challenge comes first.
        lore: 5,
        play: [{ card: challenger, isDrying: false, damage } as TestFixtureCardEntry],
      },
      { deck: 6, play: theirs },
    )
      .asServer()
      .takeAutomatedActionForCurrentActor({ strategy }).selectedCandidate?.family;
  const exerted = (card: TestFixtureCardEntry) => ({ card, exerted: true }) as TestFixtureCardEntry;

  it("Merida - Gifted Archer finishes a damaged attacker", () => {
    expect(firstMove(3, [exerted(weak), exerted(meridaGiftedArcher)])).toBe("quest");
    // She does nothing while ready, and one damage does not banish a healthy attacker.
    expect(firstMove(3, [exerted(weak), meridaGiftedArcher])).toBe("challenge");
    expect(firstMove(0, [exerted(weak), exerted(meridaGiftedArcher)])).toBe("challenge");
  });

  it("Scrooge McDuck - S.H.U.S.H. Agent returns to hand", () => {
    expect(firstMove(0, [exerted(scroogeMcduckShushAgent)])).toBe("quest");
  });

  it("Bellwether - Master Manipulator puts the last damage on the attacker", () => {
    expect(firstMove(3, [exerted(bellwetherMasterManipulator)])).toBe("quest");
  });

  it("Kuzco's Palace answers only for the characters there", () => {
    expect(firstMove(0, [exerted(weak), kuzcosPalaceHomeOfTheEmperor])).toBe("challenge");
  });
});
