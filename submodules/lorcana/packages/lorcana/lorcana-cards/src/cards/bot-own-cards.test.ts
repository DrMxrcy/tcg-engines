// Plans 404 and 419: the bot does not turn harm on its own cards, or lose a character in a challenge it calls free.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockLocation,
  type TestFixtureCardEntry,
} from "@tcg/lorcana-engine/testing";
import { getSafeAutomatedActionStrategyOption } from "@tcg/lorcana-engine";
import { kuzcosPalaceHomeOfTheEmperor } from "./003/locations/102-kuzcos-palace-home-of-the-emperor";
import { bellwetherMasterManipulator } from "./010/characters/082-bellwether-master-manipulator";
import { scroogeMcduckShushAgent } from "./010/characters/089-scrooge-mcduck-shush-agent";
import { meridaGiftedArcher } from "./012/characters/089-merida-gifted-archer";
import { mauiStubbornTrickster } from "./008/characters/110-maui-stubborn-trickster";
import { megaraSecretKeeper } from "./010/characters/086-megara-secret-keeper";
import { mickeyMouseSnowboardAce } from "./011/characters/091-mickey-mouse-snowboard-ace";
import { wreckitRalphRagingWrecker } from "./011/characters/103-wreck-it-ralph-raging-wrecker";
import { flynnRiderCharmingRogue } from "./001/characters/074-flynn-rider-charming-rogue";
import { belleHiddenArcher } from "./002/characters/072-belle-hidden-archer";
import { hydraDeadlySerpent } from "./003/characters/108-hydra-deadly-serpent";
import { guntherInteriorDesigner } from "./004/characters/072-gunther-interior-designer";
import { tianaRestaurantOwner } from "./006/characters/016-tiana-restaurant-owner";
import { maidMarianBadmintonAce } from "./007/characters/176-maid-marian-badminton-ace";
import { fergusOutpostBuilder } from "./012/characters/194-fergus-outpost-builder";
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

    // Plan 422.
    it("aims damage at the character it banishes, not at a better one that Resist saves", () => {
      const resisting = createMockCharacter({
        id: "own-resisting",
        name: "Resisting",
        cost: 5,
        strength: 2,
        willpower: 2,
        lore: 3,
        abilities: [
          {
            id: "own-resisting-1",
            type: "keyword",
            keyword: "Resist",
            value: 1,
            text: "Resist +1",
          },
        ],
      });
      const result = playTurn({ inkwell: 2, hand: [twinFire] }, { play: [resisting, foe] });
      expect(result.theirs).toEqual(["Resisting"]);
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
  const mock = (id: string, strength: number, willpower: number, lore: number, extra = {}) =>
    createMockCharacter({ id, name: id, cost: 3, strength, willpower, lore, ...extra });
  const tank = mock("own-tank", 4, 20, 2);
  const scout = mock("own-scout", 4, 4, 1);
  const small = mock("own-small", 1, 1, 1);
  const sturdy = mock("own-sturdy", 0, 4, 2);
  const serpent = mock("own-serpent", 6, 5, 2);
  const ally = mock("own-ally", 0, 2, 2, { classifications: ["Storyborn", "Ally"] });
  const inHand = mock("own-in-hand", 1, 1, 1, { cost: 9, inkable: false });
  const firstMove = (
    damage: number,
    theirs: TestFixtureCardEntry[],
    mine: { hand?: Fixture["hand"]; play?: TestFixtureCardEntry[] } = {},
    third?: TestFixtureCardEntry[],
    attackingCard = challenger,
  ) =>
    LorcanaMultiplayerTestEngine.createWithFixture(
      {
        deck: 6,
        // Ahead on lore the style prefers its quests, so only a free challenge comes first.
        lore: 5,
        ...mine,
        play: [
          { card: attackingCard, isDrying: false, damage } as TestFixtureCardEntry,
          ...(mine.play ?? []),
        ],
      },
      { deck: 6, play: theirs },
      third ? { additionalPlayers: { player_three: { deck: 6, play: third } } } : {},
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

  // Plan 421.
  it("adds up the damage of two Meridas", () => {
    const merida = exerted(meridaGiftedArcher);
    expect(firstMove(2, [exerted(weak), merida])).toBe("challenge");
    expect(firstMove(2, [exerted(weak), merida, merida])).toBe("quest");
  });

  it("sees the Merida of a third player, but not their Tiana", () => {
    expect(firstMove(3, [exerted(weak)], {}, [weak])).toBe("challenge");
    expect(firstMove(3, [exerted(weak)], {}, [exerted(meridaGiftedArcher)])).toBe("quest");
    // Tiana answers only for the characters of her own player.
    expect(firstMove(0, [exerted(sturdy)], {}, [exerted(tianaRestaurantOwner)])).toBe("challenge");
  });

  it("Hydra and Maid Marian hit back when the defender is damaged", () => {
    const hurt = (card: TestFixtureCardEntry) =>
      ({ card, exerted: true, damage: 4 }) as TestFixtureCardEntry;
    // The tank survives both, but Hydra finishes the other character.
    expect(firstMove(0, [hurt(serpent)], { play: [ready(tank)] })).toBe("challenge");
    expect(firstMove(0, [hurt(hydraDeadlySerpent)], { play: [ready(tank)] })).toBe("quest");
    expect(firstMove(3, [exerted(ally), maidMarianBadmintonAce])).toBe("quest");
    expect(firstMove(3, [exerted(weak), maidMarianBadmintonAce])).toBe("challenge");
  });

  it("Tiana lets the defender survive only while she is exerted", () => {
    expect(firstMove(0, [exerted(weak), exerted(tianaRestaurantOwner)])).toBe("quest");
    expect(firstMove(0, [exerted(weak), tianaRestaurantOwner])).toBe("challenge");
  });

  it("weighs the cards it has to discard", () => {
    const belle = { card: belleHiddenArcher, exerted: true } as TestFixtureCardEntry;
    const hand = [inHand, inHand, inHand, inHand];
    expect(firstMove(0, [belle], { hand })).toBe("quest");
    expect(firstMove(0, [belle])).toBe("challenge");
    expect(firstMove(0, [exerted(flynnRiderCharmingRogue)], { hand })).toBe("challenge");
  });

  it("Fergus answers only at a location, and only for locations", () => {
    const shed = createMockLocation({
      id: "own-shed",
      name: "Shed",
      cost: 2,
      moveCost: 1,
      willpower: 4,
      lore: 1,
    });
    const fergus = (atLocation?: typeof shed) =>
      [shed, { card: fergusOutpostBuilder, atLocation }] as TestFixtureCardEntry[];
    const mine = { play: [ready(scout)] };
    expect(firstMove(0, fergus(), mine)).toBe("challenge");
    expect(firstMove(0, fergus(shed), mine)).toBe("quest");
    expect(firstMove(3, [exerted(weak), ...fergus(shed)])).toBe("challenge");
  });

  it("Gunther takes the character that is worth the least", () => {
    expect(firstMove(0, [exerted(guntherInteriorDesigner)])).toBe("quest");
    expect(firstMove(0, [exerted(guntherInteriorDesigner)], { play: [exerted(small)] })).toBe(
      "challenge",
    );
  });

  it("does not count what an ability cannot do", () => {
    // Ralph banishes only characters no stronger than he is.
    const giant = mock("own-giant", 5, 9, 2);
    const ralph = [exerted(wreckitRalphRagingWrecker)];
    expect(firstMove(0, ralph, {}, undefined, giant)).toBe("challenge");
    expect(firstMove(0, ralph, { play: [exerted(small)] }, undefined, giant)).toBe("quest");

    // Megara answers only with a card under her.
    const strong = mock("own-strong", 5, 9, 4);
    expect(firstMove(0, [exerted(megaraSecretKeeper)], { hand: [inHand] }, undefined, strong)).toBe(
      "challenge",
    );

    // Hydra cannot choose a character with Ward.
    const warded = mock("own-warded", 1, 1, 1, {
      abilities: [{ id: "own-warded-1", type: "keyword", keyword: "Ward", text: "Ward" }],
    });
    const hydra = [{ card: hydraDeadlySerpent, exerted: true, damage: 4 } as TestFixtureCardEntry];
    expect(firstMove(0, hydra, { play: [exerted(warded)] }, undefined, tank)).toBe("challenge");
    expect(firstMove(0, hydra, { play: [exerted(small)] }, undefined, tank)).toBe("quest");
  });

  // Plan 422.
  it("counts Resist against damage that is dealt, not against damage that is put", () => {
    const resist = {
      abilities: [
        { id: "own-resist-1", type: "keyword", keyword: "Resist", value: 1, text: "Resist +1" },
      ],
    };
    const shielded = mock("own-shielded", 4, 4, 2, resist);
    const merida = exerted(meridaGiftedArcher);
    expect(firstMove(2, [exerted(weak), merida, merida], {}, undefined, shielded)).toBe(
      "challenge",
    );
    // Hydra deals 4 damage: with Resist +1 a character with 4 willpower survives it.
    const hydra = [{ card: hydraDeadlySerpent, exerted: true, damage: 4 } as TestFixtureCardEntry];
    const mine = (willpower: number) => ({
      play: [exerted(mock(`own-guarded-${willpower}`, 1, willpower, 1, resist))],
    });
    expect(firstMove(0, hydra, mine(4), undefined, tank)).toBe("challenge");
    expect(firstMove(0, hydra, mine(3), undefined, tank)).toBe("quest");
    // Bellwether puts her damage, so Resist does not help.
    expect(firstMove(3, [exerted(bellwetherMasterManipulator)], {}, undefined, shielded)).toBe(
      "quest",
    );
  });

  it("Mickey Mouse - Snowboard Ace makes it discard when he leaves play", () => {
    const quester = mock("own-quester", 6, 9, 7);
    const ace = [exerted(mickeyMouseSnowboardAce)];
    expect(firstMove(0, ace, {}, undefined, quester)).toBe("challenge");
    expect(firstMove(0, ace, { hand: [inHand] }, undefined, quester)).toBe("quest");
  });

  it("Maui damages every character when he is banished", () => {
    const mine = { play: [ready(tank)] };
    expect(firstMove(0, [exerted(mauiStubbornTrickster)], mine)).toBe("challenge");
    expect(firstMove(2, [exerted(mauiStubbornTrickster)], mine)).toBe("quest");
  });
});
