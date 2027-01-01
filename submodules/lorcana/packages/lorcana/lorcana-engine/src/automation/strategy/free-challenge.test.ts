// Plan 404: a challenge that costs nothing goes before a quest, unless the quest is worth more.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  type TestFixtureCardEntry,
} from "../../testing";
import { bestDeckAwareLoreRaceAutomatedActionStrategy } from "../deck-aware-strategy";
import {
  aggressiveBoardControlLoreRaceAutomatedActionStrategy,
  boardControlLoreRaceAutomatedActionStrategy,
} from "../default-strategy";

const attacker = createMockCharacter({
  id: "free-attacker",
  name: "Attacker",
  cost: 4,
  strength: 4,
  willpower: 5,
  lore: 2,
});
const star = createMockCharacter({
  id: "free-star",
  name: "Star",
  cost: 6,
  strength: 4,
  willpower: 6,
  lore: 4,
});
const defender = createMockCharacter({
  id: "free-defender",
  name: "Defender",
  cost: 3,
  strength: 2,
  willpower: 3,
  lore: 2,
});
const prize = createMockCharacter({
  id: "free-prize",
  name: "Prize",
  cost: 5,
  strength: 3,
  willpower: 4,
  lore: 3,
});
const plain = createMockCharacter({
  id: "free-plain",
  name: "Plain",
  cost: 2,
  strength: 2,
  willpower: 3,
  lore: 1,
});
const token = createMockCharacter({
  id: "free-token",
  name: "Token",
  cost: 1,
  strength: 1,
  willpower: 1,
  lore: 1,
});
const killer = createMockCharacter({
  id: "free-killer",
  name: "Killer",
  cost: 4,
  strength: 5,
  willpower: 3,
  lore: 1,
});

const ready = (card: TestFixtureCardEntry) => ({ card, isDrying: false }) as TestFixtureCardEntry;
const exerted = (card: TestFixtureCardEntry) => ({ card, exerted: true }) as TestFixtureCardEntry;

type Fixture = NonNullable<Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0]>;

for (const strategy of [
  boardControlLoreRaceAutomatedActionStrategy,
  aggressiveBoardControlLoreRaceAutomatedActionStrategy,
  bestDeckAwareLoreRaceAutomatedActionStrategy,
]) {
  describe(`${strategy.name}: free challenges`, () => {
    function firstMove(mine: Fixture, opposing: NonNullable<Fixture["play"]>): string {
      const server = LorcanaMultiplayerTestEngine.createWithFixture(
        { deck: 5, ...mine },
        { deck: 5, play: opposing },
      ).asServer();
      const [move] = server.enumerateAutomatedActionsForCurrentActor({
        ordering: "strategy",
        strategy,
      }).candidates;
      const nameOf = (id: unknown) => server.getBoard().cards[String(id)]?.fullName;
      return move?.family === "challenge"
        ? `${nameOf(move.attackerId)} challenges ${nameOf(move.defenderId)}`
        : move?.family === "quest"
          ? `${nameOf(move.cardId)} quests`
          : (move?.family ?? "none");
    }

    it("banishes a character for free before it quests", () => {
      expect(firstMove({ play: [ready(attacker)] }, [exerted(defender)])).toBe(
        "Attacker challenges Defender",
      );
    });

    it("banishes a small character for free while it leads, and the better one of two", () => {
      // Ahead on lore, where the styles used to quest past it.
      expect(firstMove({ lore: 5, play: [ready(attacker)] }, [exerted(plain)])).toBe(
        "Attacker challenges Plain",
      );
      expect(
        firstMove({ lore: 5, play: [ready(attacker)] }, [exerted(token), exerted(plain)]),
      ).toBe("Attacker challenges Plain");
    });

    it("quests when the quest is worth more than the character it could banish", () => {
      expect(firstMove({ play: [ready(star)] }, [exerted(token)])).toBe("Star quests");
    });

    it("quests when that wins the game", () => {
      expect(firstMove({ lore: 18, play: [ready(attacker)] }, [exerted(prize)])).toBe(
        "Attacker quests",
      );
    });

    it("does not count a challenge that loses the attacker as free", () => {
      expect(firstMove({ play: [ready(attacker)] }, [exerted(killer)])).toBe("Attacker quests");
    });
  });
}
