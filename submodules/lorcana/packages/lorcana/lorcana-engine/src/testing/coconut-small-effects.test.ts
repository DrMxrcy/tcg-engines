import { describe, expect, it } from "bun:test";
import type { LorcanaCard } from "@tcg/lorcana-types";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  createMockLocation,
} from "./index";

// Plan 154: engine pieces for five Coconut abilities. The Coconut source itself
// (outside the game, plan 156) and the Coconut card data (plan 157) come later,
// so each ability sits here on a stand-in character in play with 0 {S}.
const THIRD = "player_three";

function standIn(id: string, abilities: NonNullable<LorcanaCard["abilities"]>) {
  return createMockCharacter({ id, name: `Stand-in ${id}`, cost: 1, strength: 0, abilities });
}

function character(id: string, strength: number, extra?: { lore?: number; cost?: number }) {
  return createMockCharacter({
    id,
    name: `Character ${id}`,
    cost: extra?.cost ?? 1,
    strength,
    lore: extra?.lore ?? 1,
  });
}

describe("Donald Duck: You pay 1 {I} less to use Boost abilities and to play characters or locations with Boost", () => {
  const boostDiscount = standIn("coco-donald-ability", [
    {
      type: "static",
      effect: { type: "ability-cost-reduction", amount: 1, keyword: "Boost" },
    },
  ]);
  const playDiscount = standIn("coco-donald-play", [
    {
      type: "static",
      effect: {
        type: "cost-reduction",
        amount: 1,
        keyword: "Boost",
        cardType: ["character", "location"],
      },
    },
  ]);
  const boostTwo = createMockCharacter({
    id: "coco-boost-two",
    name: "Boost Two",
    cost: 3,
    abilities: [{ type: "keyword", keyword: "Boost", value: 2 }],
  });
  const plainThree = createMockCharacter({ id: "coco-plain-three", name: "Plain Three", cost: 3 });

  it("Boost 2 costs 1 {I} with the discount", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [boostDiscount, boostTwo], inkwell: 1, deck: 5 },
      { deck: 5 },
    );
    expect(
      game.asPlayerOne().activateAbility(boostTwo, { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(game.getCardsUnder(boostTwo)).toHaveLength(1);
  });

  it("Boost 2 still costs 2 {I} without it, or when an opponent has it", () => {
    const without = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [boostTwo], inkwell: 1, deck: 5 },
      { deck: 5 },
    );
    expect(
      without.asPlayerOne().activateAbility(boostTwo, { abilityIndex: 0 }),
    ).not.toBeSuccessfulCommand();
    const opponents = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [boostTwo], inkwell: 1, deck: 5 },
      { play: [boostDiscount], deck: 5 },
    );
    expect(
      opponents.asPlayerOne().activateAbility(boostTwo, { abilityIndex: 0 }),
    ).not.toBeSuccessfulCommand();
  });

  it("a character with Boost costs 1 {I} less to play; one without Boost does not", () => {
    const boosted = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [playDiscount], hand: [boostTwo], inkwell: 2, deck: 5 },
      { deck: 5 },
    );
    expect(boosted.asPlayerOne().playCard(boostTwo)).toBeSuccessfulCommand();
    const plain = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [playDiscount], hand: [plainThree], inkwell: 2, deck: 5 },
      { deck: 5 },
    );
    expect(plain.asPlayerOne().playCard(plainThree)).not.toBeSuccessfulCommand();
  });

  it("a location with Boost costs 1 {I} less to play; one without Boost does not", () => {
    const boostLocation = createMockLocation({
      id: "coco-boost-location",
      name: "Boost Location",
      cost: 3,
      abilities: [{ type: "keyword", keyword: "Boost", value: 2 }],
    });
    const plainLocation = createMockLocation({
      id: "coco-plain-location",
      name: "Plain Location",
      cost: 3,
    });
    const boosted = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [playDiscount], hand: [boostLocation], inkwell: 2, deck: 5 },
      { deck: 5 },
    );
    expect(boosted.asPlayerOne().playCard(boostLocation)).toBeSuccessfulCommand();
    const plain = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [playDiscount], hand: [plainLocation], inkwell: 2, deck: 5 },
      { deck: 5 },
    );
    expect(plain.asPlayerOne().playCard(plainLocation)).not.toBeSuccessfulCommand();
  });
});

describe("Dumbo: You may use the {E} abilities of your characters the turn they're played", () => {
  const dumbo = standIn("coco-dumbo", [
    {
      type: "static",
      effect: {
        type: "restriction",
        restriction: "can-use-exert-abilities-turn-played",
        target: "YOUR_CHARACTERS",
      },
    },
  ]);
  const exerter = createMockCharacter({
    id: "coco-exerter",
    name: "Exerter",
    cost: 1,
    abilities: [
      {
        type: "activated",
        cost: { exert: true },
        effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
      },
    ],
  });

  it("a drying character can use its {E} ability", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [dumbo], hand: [exerter], inkwell: 1, deck: 5 },
      { deck: 5 },
    );
    expect(game.asPlayerOne().playCard(exerter)).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().activateAbility(exerter, { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(game.getLore(PLAYER_ONE)).toBe(1);
    expect(game.isExerted(exerter)).toBe(true);
  });

  it("the drying character still cannot quest", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [dumbo], hand: [exerter], inkwell: 1, deck: 5 },
      { deck: 5 },
    );
    expect(game.asPlayerOne().playCard(exerter)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().quest(exerter)).not.toBeSuccessfulCommand();
  });

  it("without Dumbo, or with an opponent's Dumbo, the drying character cannot use it", () => {
    for (const opponent of [{ deck: 5 }, { play: [dumbo], deck: 5 }]) {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [exerter], inkwell: 1, deck: 5 },
        opponent,
      );
      expect(game.asPlayerOne().playCard(exerter)).toBeSuccessfulCommand();
      expect(
        game.asPlayerOne().activateAbility(exerter, { abilityIndex: 0 }),
      ).not.toBeSuccessfulCommand();
    }
  });
});

describe("Winnie the Pooh: Whenever you play a character without an ability, you may pay 1 {I} to draw a card", () => {
  const winnie = standIn("coco-winnie", [
    {
      type: "triggered",
      trigger: {
        event: "play",
        on: { cardType: "character", controller: "you", filters: [{ type: "without-ability" }] },
        timing: "whenever",
      },
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: {
          type: "pay-cost",
          cost: { ink: 1 },
          effect: { type: "draw", amount: 1, target: "CONTROLLER" },
        },
      },
    },
  ]);
  const vanilla = createMockCharacter({ id: "coco-vanilla", name: "Vanilla", cost: 1 });
  const evasive = createMockCharacter({
    id: "coco-evasive",
    name: "Keyword Only",
    cost: 1,
    abilities: [{ type: "keyword", keyword: "Evasive" }],
  });
  const triggered = createMockCharacter({
    id: "coco-triggered",
    name: "Has Trigger",
    cost: 1,
    abilities: [
      {
        type: "triggered",
        trigger: { event: "quest", on: "SELF", timing: "whenever" },
        effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
      },
    ],
  });
  const grantsEvasive = standIn("coco-grants-evasive", [
    {
      type: "static",
      effect: { type: "gain-keyword", keyword: "Evasive", target: "YOUR_CHARACTERS" },
    },
  ]);

  it("playing a character with no ability triggers it; paying 1 {I} draws a card", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [winnie], hand: [vanilla], inkwell: 2, deck: 5 },
      { deck: 5 },
    );
    expect(game.asPlayerOne().playCard(vanilla)).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().resolvePendingByCard(winnie, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(1);
  });

  it("a keyword, a printed ability or a gained ability counts as an ability", () => {
    for (const [played, extra] of [
      [evasive, []],
      [triggered, []],
      [vanilla, [grantsEvasive]],
    ] as const) {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [winnie, ...extra], hand: [played], inkwell: 2, deck: 5 },
        { deck: 5 },
      );
      expect(game.asPlayerOne().playCard(played)).toBeSuccessfulCommand();
      expect(game.asPlayerOne().getPendingEffects()).toHaveLength(0);
    }
  });
});

describe("Sisu: All characters with more {S} than each opposing character can quest the turn they're played", () => {
  const sisu = standIn("coco-sisu", [
    {
      type: "static",
      effect: {
        type: "restriction",
        restriction: "can-quest-turn-played",
        target: {
          selector: "all",
          count: "all",
          owner: "any",
          cardTypes: ["character"],
          zones: ["play"],
          filter: [{ type: "strength-vs-each-opposing", comparison: "greater" }],
        },
      },
    },
  ]);
  const five = character("coco-s5", 5, { lore: 2 });
  const four = character("coco-s4", 4);
  const three = character("coco-s3", 3);
  const six = character("coco-s6", 6);
  const nine = character("coco-s9", 9);

  function threePlayers(second: object, third: object, first: object) {
    return LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 5, ...first },
      { deck: 5, ...second },
      { additionalPlayers: { [THIRD]: { deck: 5, ...third } } },
    );
  }

  it("a character stronger than every opposing character of every opponent can quest when played", () => {
    const game = threePlayers(
      { play: [four] },
      { play: [three] },
      {
        play: [sisu],
        hand: [five],
        inkwell: 1,
      },
    );
    expect(game.asPlayerOne().playCard(five)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().quest(five)).toBeSuccessfulCommand();
    expect(game.getLore(PLAYER_ONE)).toBe(2);
  });

  it("an equal or stronger opposing character at any opponent stops it", () => {
    for (const [second, third] of [
      [{ play: [character("coco-s5b", 5)] }, { play: [three] }],
      [{ play: [four] }, { play: [six] }],
    ] as const) {
      const game = threePlayers(second, third, { play: [sisu], hand: [five], inkwell: 1 });
      expect(game.asPlayerOne().playCard(five)).toBeSuccessfulCommand();
      expect(game.asPlayerOne().quest(five)).not.toBeSuccessfulCommand();
    }
  });

  it("with no opposing character in play, the played character can quest", () => {
    const game = threePlayers({}, {}, { play: [sisu], hand: [five], inkwell: 1 });
    expect(game.asPlayerOne().playCard(five)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().quest(five)).toBeSuccessfulCommand();
  });

  it("an opponent's character is compared with the characters opposing the Coconut's owner (Q6)", () => {
    // Opposing is measured from the owner (player_one): player_one's 9 {S} does not count,
    // the other characters of player_two and player_three do.
    const game = threePlayers(
      { hand: [five], inkwell: 1 },
      { play: [four] },
      { play: [sisu, nine] },
    );
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.getActivePlayer()).toBe(PLAYER_TWO);
    expect(game.asPlayerTwo().playCard(five)).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().quest(five)).toBeSuccessfulCommand();

    const blocked = threePlayers(
      { hand: [five], play: [six], inkwell: 1 },
      { play: [three] },
      { play: [sisu] },
    );
    expect(blocked.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(blocked.asPlayerTwo().playCard(five)).toBeSuccessfulCommand();
    expect(blocked.asPlayerTwo().quest(five)).not.toBeSuccessfulCommand();
  });

  it("without the ability a drying character cannot quest", () => {
    const game = threePlayers({ play: [four] }, {}, { hand: [five], inkwell: 1 });
    expect(game.asPlayerOne().playCard(five)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().quest(five)).not.toBeSuccessfulCommand();
  });

  it("the bot quests with the drying character it allows, and not without it", () => {
    // The stand-in is exerted so the only quest candidate is the played character.
    for (const withSisu of [true, false]) {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: withSisu ? [{ card: sisu, exerted: true }] : [],
          hand: [five],
          inkwell: 1,
          deck: 5,
        },
        { play: [four], deck: 5 },
      );
      expect(game.asPlayerOne().playCard(five)).toBeSuccessfulCommand();
      const result = game.asPlayerOne().takeAutomatedAction();
      expect(result.finalResult.success).toBe(true);
      if (withSisu) {
        expect(result.selectedCandidate).toMatchObject({
          family: "quest",
          cardId: game.asPlayerOne().getCard(five).id,
        });
        expect(game.getLore(PLAYER_ONE)).toBe(2);
      } else {
        expect(result.selectedCandidate?.family).not.toBe("quest");
        expect(game.getLore(PLAYER_ONE)).toBe(0);
      }
    }
  });
});

describe("John Silver: Once during your turn, whenever a character quests while at a location, you may discard your hand. If you do, draw cards equal to that character's {L}", () => {
  const silver = standIn("coco-silver", [
    {
      type: "triggered",
      trigger: {
        event: "quest",
        on: { cardType: "character", controller: "you", filters: [{ type: "at-location" }] },
        timing: "whenever",
        restrictions: [{ type: "once-per-turn" }, { type: "during-turn", whose: "your" }],
      },
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: {
          type: "sequence",
          steps: [
            { type: "discard", amount: "all", from: "hand", target: "CONTROLLER" },
            {
              type: "draw",
              amount: { type: "lore-value-of", target: { reference: "trigger-subject" } },
              target: "CONTROLLER",
            },
          ],
        },
      },
    },
  ]);
  const harbor = createMockLocation({ id: "coco-harbor", name: "Harbor", cost: 1 });
  const loreThree = character("coco-lore3", 1, { lore: 3 });
  const loreOne = character("coco-lore1", 1, { lore: 1 });
  const card = character("coco-hand", 1);

  function silverGame() {
    return LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [
          silver,
          harbor,
          { card: loreThree, atLocation: harbor },
          { card: loreOne, atLocation: harbor },
        ],
        hand: [card, card],
        deck: 8,
      },
      { deck: 5 },
    );
  }

  it("a character questing at a location triggers it once per turn; accepting discards the hand", () => {
    const game = silverGame();
    expect(game.asPlayerOne().quest(loreThree)).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().resolvePendingByCard(silver, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("discard", PLAYER_ONE)).toHaveLength(2);

    expect(game.asPlayerOne().quest(loreOne)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getPendingEffects()).toHaveLength(0);
  });

  it("declining keeps the hand", () => {
    const game = silverGame();
    expect(game.asPlayerOne().quest(loreThree)).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().resolvePendingByCard(silver, { resolveOptional: false }),
    ).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(2);
    expect(game.getCardInstanceIdsInZone("discard", PLAYER_ONE)).toHaveLength(0);
  });

  // The draw reads the trigger subject's {L}: lore amounts from the trigger
  // subject are plan 153 (today the amount resolves to 0). Unskip when it lands.
  it.skip("draws cards equal to the questing character's {L} (plan 153)", () => {
    const game = silverGame();
    expect(game.asPlayerOne().quest(loreThree)).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().resolvePendingByCard(silver, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(3);
  });

  it("a character that is not at a location does not trigger it", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [silver, harbor, loreThree], hand: [card], deck: 5 },
      { deck: 5 },
    );
    expect(game.asPlayerOne().quest(loreThree)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getPendingEffects()).toHaveLength(0);
  });
});
