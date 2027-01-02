// Plan 251: the bot quests with Support first when that makes damage equal to a character's strength lethal.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  type TestFixtureCardEntry,
} from "@tcg/lorcana-engine/testing";
import { getSafeAutomatedActionStrategyOption } from "@tcg/lorcana-engine";
import { belleHiddenArcher } from "./002/characters/072-belle-hidden-archer";
import { ambush } from "./006/actions/198-ambush";
import { mickeyMouseLeaderOfTheBand } from "./004/characters/015-mickey-mouse-leader-of-the-band";
import { wasabiCalledIntoBattle } from "./014/characters/125-wasabi-called-into-battle";

// Mickey Mouse - Leader of the Band: 2 strength, 5 willpower, 1 lore, Support.
const hitter = createMockCharacter({
  id: "strike-hitter",
  name: "Hitter",
  cost: 3,
  strength: 3,
  willpower: 4,
  lore: 1,
});
const threat = createMockCharacter({
  id: "strike-threat",
  name: "Threat",
  cost: 6,
  strength: 2,
  willpower: 5,
  lore: 3,
});
const wall = createMockCharacter({
  id: "strike-wall",
  name: "Wall",
  cost: 6,
  strength: 2,
  willpower: 9,
  lore: 3,
});
const weak = createMockCharacter({
  id: "strike-weak",
  name: "Weak",
  cost: 2,
  strength: 1,
  willpower: 3,
  lore: 1,
});
const bully = createMockCharacter({
  id: "strike-bully",
  name: "Bully",
  cost: 7,
  strength: 6,
  willpower: 9,
  lore: 1,
});
const cheap = createMockCharacter({
  id: "strike-cheap",
  name: "Cheap",
  cost: 2,
  strength: 1,
  willpower: 5,
  lore: 0,
});

const ready = (card: TestFixtureCardEntry) => ({ card, isDrying: false }) as TestFixtureCardEntry;
const exerted = (card: TestFixtureCardEntry) => ({ card, exerted: true }) as TestFixtureCardEntry;

type Fixture = NonNullable<Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0]>;

for (const id of [
  "board-control-lore-race",
  "aggressive-board-control-lore-race",
  "best-deck-aware-lore-race",
]) {
  describe(`${id}: Support before a strike`, () => {
    const { strategy } = getSafeAutomatedActionStrategyOption(id);

    /** The moves of one turn, and the opposing characters left in play. */
    function playTurn(mine: Fixture, theirs: Fixture) {
      const server = LorcanaMultiplayerTestEngine.createWithFixture(
        { deck: 6, ...mine },
        { deck: 6, ...theirs },
      ).asServer();
      const turn = server.getTurnNumber();
      const nameOf = (cardId: unknown) => server.getBoard().cards[String(cardId)]?.fullName ?? "";
      const moves: string[] = [];
      for (let step = 0; step < 12 && server.getTurnNumber() === turn; step += 1) {
        const { selectedCandidate: move } = server.takeAutomatedActionForCurrentActor({ strategy });
        if (move) {
          const cards = [
            "cardId" in move ? move.cardId : undefined,
            move.family === "challenge" ? move.attackerId : undefined,
            move.family === "challenge" ? move.defenderId : undefined,
            ...("targets" in move ? (move.targets ?? []) : []),
          ];
          moves.push([move.family, ...cards.filter(Boolean).map(nameOf)].join(" / "));
        }
      }
      const left = Object.values(server.getBoard().cards)
        .filter(({ ownerId, zone }) => String(ownerId) === "player_two" && zone === "play")
        .map(({ fullName }) => fullName);
      return { left, moves };
    }

    it("quests with Support onto the remover, then banishes the target with Ambush!", () => {
      const { left, moves } = playTurn(
        { inkwell: 3, hand: [ambush], play: [ready(mickeyMouseLeaderOfTheBand), ready(hitter)] },
        { play: [threat] },
      );
      expect(moves.slice(0, 4)).toEqual([
        "quest / Mickey Mouse - Leader of the Band",
        "resolveBag / Hitter",
        "playCard / Ambush! / Hitter",
        "resolveEffect / Threat",
      ]);
      expect(left).toEqual([]);
    });

    it("quests with Support onto Wasabi, then his challenge banishes the other character", () => {
      // 4 strength: lethal for the exerted Weak, and for Threat (5 willpower) only with Support.
      const { left, moves } = playTurn(
        { play: [ready(mickeyMouseLeaderOfTheBand), ready(wasabiCalledIntoBattle)] },
        { play: [exerted(weak), threat] },
      );
      expect(moves.slice(0, 4)).toEqual([
        "quest / Mickey Mouse - Leader of the Band",
        "resolveBag / Wasabi - Called into Battle",
        "challenge / Wasabi - Called into Battle / Weak",
        "resolveBag / Threat",
      ]);
      expect(left).toEqual([]);
    });

    it("does not wait for Support when the removal is already lethal", () => {
      const { left, moves } = playTurn(
        { inkwell: 3, hand: [ambush], play: [ready(mickeyMouseLeaderOfTheBand), ready(hitter)] },
        { play: [weak] },
      );
      expect(moves.slice(0, 2)).toEqual(["playCard / Ambush! / Hitter", "resolveEffect / Weak"]);
      expect(left).toEqual([]);
    });

    it("does not quest first when Support stays short of lethal", () => {
      const { moves } = playTurn(
        { inkwell: 3, hand: [ambush], play: [ready(mickeyMouseLeaderOfTheBand), ready(hitter)] },
        { play: [wall] },
      );
      expect(moves[0]).not.toBe("quest / Mickey Mouse - Leader of the Band");
    });

    it("does not quest first when the quest exposes a better character than the one it banishes", () => {
      // Bully (6 strength) banishes an exerted Mickey Mouse; Cheap is worth less than he is.
      const { moves } = playTurn(
        { inkwell: 3, hand: [ambush], play: [ready(mickeyMouseLeaderOfTheBand), ready(hitter)] },
        { play: [cheap, bully] },
      );
      expect(moves[0]).not.toBe("quest / Mickey Mouse - Leader of the Band");
    });

    // Plan 423. Belle: "Whenever this character is challenged, the challenging character's player discards all cards in their hand."
    it("weighs the cards Belle - Hidden Archer makes it discard against the strike", () => {
      const inHand = createMockCharacter({
        id: "strike-in-hand",
        name: "In Hand",
        cost: 9,
        strength: 1,
        willpower: 1,
        lore: 1,
        inkable: false,
      });
      const firstMoves = (cards: number) => {
        const { moves } = playTurn(
          {
            hand: Array.from({ length: cards }, () => inHand),
            play: [ready(mickeyMouseLeaderOfTheBand), ready(wasabiCalledIntoBattle)],
          },
          { play: [exerted(belleHiddenArcher), threat] },
        );
        return moves;
      };
      const plan = [
        "quest / Mickey Mouse - Leader of the Band",
        "resolveBag / Wasabi - Called into Battle",
        "challenge / Wasabi - Called into Battle / Belle - Hidden Archer",
      ];
      expect(firstMoves(1).slice(0, 3)).toEqual(plan);
      expect(firstMoves(10).slice(0, 3)).not.toEqual(plan);
    });

    it("does not plan on a character with Ward", () => {
      const warded = createMockCharacter({
        id: "strike-warded",
        name: "Warded",
        cost: 6,
        strength: 2,
        willpower: 5,
        lore: 3,
        abilities: [{ type: "keyword", keyword: "Ward", text: "Ward" }],
      });
      const { moves } = playTurn(
        { inkwell: 3, hand: [ambush], play: [ready(mickeyMouseLeaderOfTheBand), ready(hitter)] },
        { play: [warded, wall] },
      );
      expect(moves[0]).not.toBe("quest / Mickey Mouse - Leader of the Band");
    });
  });
}
