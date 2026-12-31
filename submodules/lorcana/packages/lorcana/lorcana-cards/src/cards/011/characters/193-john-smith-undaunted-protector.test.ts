import { describe, expect, it } from "bun:test";
import type { CommandFailure } from "@tcg/lorcana-engine";
import type { CharacterCard } from "@tcg/lorcana-types";
import {
  createMockAction,
  createMockCharacter,
  LorcanaMultiplayerTestEngine,
  LorcanaTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
} from "@tcg/lorcana-engine/testing";
import { mickeyMouseTrueFriend } from "../../001";
import { plasmaBlaster } from "../../001/items/204-plasma-blaster";
import { dragonFire } from "../../010/actions/133-dragon-fire";
import { begone } from "../../010/actions/061-begone";
import { ragingStorm } from "../actions/028-raging-storm";
import { strengthOfARagingFire } from "../../002/actions/201-strength-of-a-raging-fire";
import { goliathClanLeader } from "../../010/characters/173-goliath-clan-leader";
import { almaMadrigalHeartOfTheFamily } from "../../012/characters/045-alma-madrigal-heart-of-the-family";
import { mimsMalice } from "../../014/actions/061-mims-malice";
import { mysticalRose } from "../../004/items/064-mystical-rose";
import { amethystCoil } from "../../007/items/084-amethyst-coil";
import { violetParrLearningNewPowers } from "../../012/characters/048-violet-parr-learning-new-powers";
import { hadesLookingForADeal } from "../../010/characters/056-hades-looking-for-a-deal";
import { johnSmithUndauntedProtector } from "./193-john-smith-undaunted-protector";

const johnSmithWithWard: CharacterCard = {
  ...johnSmithUndauntedProtector,
  id: "h1O-ward",
  canonicalId: "ci_h1O_ward",
  abilities: [
    ...(johnSmithUndauntedProtector.abilities ?? []),
    {
      id: "h1O-ward-1",
      keyword: "Ward",
      text: "Ward",
      type: "keyword",
    },
  ],
};

describe("John Smith - Undaunted Protector", () => {
  it("has Bodyguard", () => {
    const testEngine = new LorcanaTestEngine({
      play: [johnSmithUndauntedProtector],
    });

    expect(testEngine.getCardModel(johnSmithUndauntedProtector).hasBodyguard()).toBe(true);
  });

  it("forces opponents to target him with action cards if able", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [dragonFire],
        inkwell: dragonFire.cost,
      },
      {
        play: [johnSmithUndauntedProtector, mickeyMouseTrueFriend],
      },
    );

    const rejectedResult = testEngine.asPlayerOne().playCard(dragonFire, {
      targets: [mickeyMouseTrueFriend],
    }) as CommandFailure;

    expect(rejectedResult.success).toBe(false);
    expect(rejectedResult.errorCode).toBe("TARGET_DO_YOUR_WORST_RESTRICTION");
    expect(testEngine.asPlayerTwo().getCardZone(mickeyMouseTrueFriend)).toBe("play");

    expect(
      testEngine.asPlayerOne().playCard(dragonFire, {
        targets: [johnSmithUndauntedProtector],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getCardZone(johnSmithUndauntedProtector)).toBe("discard");
    expect(testEngine.asPlayerTwo().getCardZone(mickeyMouseTrueFriend)).toBe("play");
  });

  it("forces opponents to target him with activated abilities if able", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [plasmaBlaster],
        inkwell: 2,
      },
      {
        play: [johnSmithUndauntedProtector, mickeyMouseTrueFriend],
      },
    );

    const rejectedResult = testEngine.asPlayerOne().activateAbility(plasmaBlaster, {
      targets: [mickeyMouseTrueFriend],
    }) as CommandFailure;

    expect(rejectedResult.success).toBe(false);
    expect(rejectedResult.errorCode).toBe("TARGET_DO_YOUR_WORST_RESTRICTION");
    expect(testEngine.asPlayerTwo().getDamage(mickeyMouseTrueFriend)).toBe(0);

    expect(
      testEngine.asPlayerOne().activateAbility(plasmaBlaster, {
        targets: [johnSmithUndauntedProtector],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getDamage(johnSmithUndauntedProtector)).toBe(1);
  });

  it("allows choosing either John Smith when multiple are in play", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [dragonFire],
        inkwell: dragonFire.cost,
      },
      {
        play: [johnSmithUndauntedProtector, johnSmithUndauntedProtector, mickeyMouseTrueFriend],
      },
    );

    const johnSmithIds = testEngine
      .getCardInstanceIdsInZone("play", PLAYER_TWO)
      .filter(
        (cardId) => testEngine.getCardDefinitionId(cardId) === johnSmithUndauntedProtector.id,
      );

    expect(
      testEngine.asPlayerOne().playCard(dragonFire, {
        targets: [johnSmithIds[0]!],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getCardZone(mickeyMouseTrueFriend)).toBe("play");
  });

  it("does not affect the card owner's own targeting choices", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [dragonFire],
      inkwell: dragonFire.cost,
      play: [johnSmithUndauntedProtector, mickeyMouseTrueFriend],
    });

    expect(
      testEngine.asPlayerOne().playCard(dragonFire, {
        targets: [mickeyMouseTrueFriend],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(mickeyMouseTrueFriend)).toBe("discard");
    expect(testEngine.asPlayerOne().getCardZone(johnSmithUndauntedProtector)).toBe("play");
  });

  it("does not affect non-chosen effects", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [ragingStorm],
        inkwell: ragingStorm.cost,
      },
      {
        play: [johnSmithUndauntedProtector, mickeyMouseTrueFriend],
      },
    );

    expect(testEngine.asPlayerOne().playCard(ragingStorm)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getCardZone(johnSmithUndauntedProtector)).toBe("discard");
    expect(testEngine.asPlayerTwo().getCardZone(mickeyMouseTrueFriend)).toBe("discard");
  });

  // Regression: John Smith's DO YOUR WORST was not preventing Strength of a Raging Fire
  // from targeting Goliath - Clan Leader when John Smith was in play (fixed Feb 23)
  it("regression: prevents Strength of a Raging Fire from targeting Goliath when John Smith is in play", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [strengthOfARagingFire],
        inkwell: strengthOfARagingFire.cost,
        play: [mickeyMouseTrueFriend, goliathClanLeader],
      },
      {
        play: [johnSmithUndauntedProtector, goliathClanLeader],
      },
    );

    // Attempting to target opponent's Goliath should fail because John Smith must be chosen
    const rejectedResult = testEngine.asPlayerOne().playCard(strengthOfARagingFire, {
      targets: [testEngine.findCardInstanceId(goliathClanLeader, "play", PLAYER_TWO)],
    }) as CommandFailure;

    expect(rejectedResult.success).toBe(false);
    expect(rejectedResult.errorCode).toBe("TARGET_DO_YOUR_WORST_RESTRICTION");

    // Targeting John Smith should succeed
    expect(
      testEngine.asPlayerOne().playCard(strengthOfARagingFire, {
        targets: [johnSmithUndauntedProtector],
      }),
    ).toBeSuccessfulCommand();
  });

  it("allows other targets when John Smith has Ward and is not legal", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [plasmaBlaster],
        inkwell: 2,
      },
      {
        play: [johnSmithWithWard, mickeyMouseTrueFriend],
      },
    );

    expect(
      testEngine.asPlayerOne().activateAbility(plasmaBlaster, {
        targets: [mickeyMouseTrueFriend],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getDamage(mickeyMouseTrueFriend)).toBe(1);
    expect(testEngine.asPlayerTwo().getDamage(johnSmithWithWard)).toBe(0);
  });

  // Wilds Unknown release notes — rules 6.1.3 and 6.7.3:
  //   The "choose" instruction in an ability's text is the requirement.
  //   Anything that restricts the choice pool (e.g. "with X strength or less") is a limiter.
  //   DO YOUR WORST forces opponents to choose John Smith *if able* — i.e., only when
  //   he satisfies both the requirement AND any limiter.
  describe("release notes ruling — requirement vs limiter", () => {
    it("satisfies an unrestricted 'chosen character' requirement: opponent is forced to target John Smith", () => {
      // dragonFire: "Banish chosen character." — no limiter, both characters legal.
      // John Smith must be chosen due to DO YOUR WORST.
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [dragonFire],
          inkwell: dragonFire.cost,
        },
        {
          play: [johnSmithUndauntedProtector, mickeyMouseTrueFriend],
        },
      );

      const rejected = testEngine.asPlayerOne().playCard(dragonFire, {
        targets: [mickeyMouseTrueFriend],
      }) as CommandFailure;
      expect(rejected.success).toBe(false);
      expect(rejected.errorCode).toBe("TARGET_DO_YOUR_WORST_RESTRICTION");

      expect(
        testEngine.asPlayerOne().playCard(dragonFire, {
          targets: [johnSmithUndauntedProtector],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(johnSmithUndauntedProtector)).toBe("discard");
      expect(testEngine.asPlayerTwo().getCardZone(mickeyMouseTrueFriend)).toBe("play");
    });

    it("limiter excludes John Smith (cost 5 vs cost 3 or less): opponent freely chooses another character", () => {
      // Begone!: "Return chosen character, item, or location with cost 3 or less to their player's hand."
      // John Smith costs 5 — not a legal target. The "if able" clause means John Smith is NOT able,
      // so DO YOUR WORST does not constrain the choice. Opponent may target Mickey freely.
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [begone],
          inkwell: begone.cost,
        },
        {
          play: [johnSmithUndauntedProtector, mickeyMouseTrueFriend],
        },
      );

      expect(
        testEngine.asPlayerOne().playCard(begone, {
          targets: [mickeyMouseTrueFriend],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(mickeyMouseTrueFriend)).toBe("hand");
      expect(testEngine.asPlayerTwo().getCardZone(johnSmithUndauntedProtector)).toBe("play");
    });

    it("limiter includes John Smith (strength 3 vs strength 3 or less): opponent must choose John Smith", () => {
      // Mock action: "Banish chosen character with 3 strength or less."
      // John Smith (strength 3) and Mickey True Friend (strength 3) both satisfy the limiter.
      // DO YOUR WORST applies because John Smith is "able", so opponent must choose him.
      const banishStrengthThreeOrLess = createMockAction({
        id: "do-your-worst-strength-limiter-action",
        name: "Test Strength Limiter",
        cost: 3,
        text: "Banish chosen character with 3 {S} or less.",
        abilities: [
          {
            id: "do-your-worst-strength-limiter-action-1",
            type: "action",
            text: "Banish chosen character with 3 {S} or less.",
            effect: {
              type: "banish",
              target: {
                cardTypes: ["character"],
                count: 1,
                filter: [
                  {
                    type: "strength-comparison",
                    comparison: "less-or-equal",
                    value: 3,
                  },
                ],
                owner: "any",
                selector: "chosen",
                zones: ["play"],
              },
            },
          },
        ],
      });

      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [banishStrengthThreeOrLess],
          inkwell: banishStrengthThreeOrLess.cost,
        },
        {
          play: [johnSmithUndauntedProtector, mickeyMouseTrueFriend],
        },
      );

      const rejected = testEngine.asPlayerOne().playCard(banishStrengthThreeOrLess, {
        targets: [mickeyMouseTrueFriend],
      }) as CommandFailure;
      expect(rejected.success).toBe(false);
      expect(rejected.errorCode).toBe("TARGET_DO_YOUR_WORST_RESTRICTION");

      expect(
        testEngine.asPlayerOne().playCard(banishStrengthThreeOrLess, {
          targets: [johnSmithUndauntedProtector],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().getCardZone(johnSmithUndauntedProtector)).toBe("discard");
    });
  });

  // CR 6.7.3.3 (examples A and B): plan 304.
  describe("several choices, and characters of your own", () => {
    const banish = (id: string, target: object) =>
      createMockAction({
        id,
        name: id,
        cost: 1,
        abilities: [
          {
            type: "action",
            effect: {
              type: "banish",
              target: { selector: "chosen", owner: "any", zones: ["play"], ...target },
            },
          },
        ] as never,
      });
    const banishTwo = banish("banish-two", { count: 2, cardTypes: ["character"] });
    const banishAny = banish("banish-any", { count: 1, cardTypes: ["character", "item"] });
    const banishYours = banish("banish-yours", {
      count: 1,
      owner: "you",
      cardTypes: ["character"],
    });

    const setup = (johns: number) => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [banishTwo, banishAny, banishYours],
          inkwell: 3,
          play: [goliathClanLeader, plasmaBlaster],
        },
        {
          play: [
            ...Array.from({ length: johns }, () => johnSmithUndauntedProtector),
            mickeyMouseTrueFriend,
            goliathClanLeader,
          ],
        },
      );
      const theirs = engine.getCardInstanceIdsInZone("play", PLAYER_TWO);
      const mine = engine.getCardInstanceIdsInZone("play", PLAYER_ONE);
      const play = (card: typeof banishTwo, targets: string[]) =>
        engine.asPlayerOne().playCard(card, { targets } as never).success;
      return { theirs, mine, play };
    };

    it("leaves the second choice free once John Smith is chosen", () => {
      const { theirs, play } = setup(1);
      const [john, mickey, goliath] = theirs as unknown as [string, string, string];
      expect(play(banishTwo, [mickey, goliath])).toBe(false);
      expect(play(banishTwo, [mickey, john])).toBe(true);
    });

    it("asks for both copies when two characters are chosen", () => {
      const { theirs, play } = setup(2);
      const [first, second, mickey] = theirs as unknown as [string, string, string];
      expect(play(banishTwo, [first, mickey])).toBe(false);
      expect(play(banishTwo, [first, second])).toBe(true);
    });

    it("can't be avoided with a card of your own, unless only yours can be chosen", () => {
      const { theirs, mine, play } = setup(1);
      for (const own of mine) expect(play(banishAny, [own])).toBe(false);
      expect(play(banishYours, [mine[0]!])).toBe(true);
      expect(play(banishAny, [theirs[0]!])).toBe(true);
    });
  });
});

// Plan 375. The bot looks at 8 targets at most, and John Smith makes all others illegal.
describe("the bot against John Smith and many other characters", () => {
  for (const card of [dragonFire, hadesLookingForADeal]) {
    it(`chooses John Smith for ${card.name}`, () => {
      const others = Array.from({ length: 12 }, (_, index) => ({
        ...goliathClanLeader,
        id: `big-${index}`,
        name: `Big ${index}`,
        cost: 9,
        lore: 4,
        abilities: [],
      })) as CharacterCard[];
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [card], inkwell: card.cost, deck: 5 },
        { play: [...others, johnSmithUndauntedProtector], deck: 5 },
      );
      const server = game.asServer();
      const john = game.findCardInstanceId(johnSmithUndauntedProtector, "play", PLAYER_TWO);
      let targets: readonly string[] | undefined;
      for (let step = 0; step < 4 && !targets; step += 1) {
        const offer = server
          .enumerateAutomatedActionsForCurrentActor()
          .candidates.find(
            (candidate) =>
              candidate.family !== "putCardIntoInkwell" &&
              !("resolveOptional" in candidate && candidate.resolveOptional === false),
          );
        expect(offer).toBeDefined();
        targets = (offer as { targets?: readonly string[] }).targets;
        expect(server.executeAutomatedActionCandidateForCurrentActor(offer!).success).toBe(true);
      }
      expect(targets).toEqual([john]);
    });
  }
});

// RAV_Kyle, 2026-02-20: he is chosen for every choice he is legal for, the source first, and
// moved damage needs two different characters. Plan 390.
describe("moving damage from a chosen character to a chosen opposing character", () => {
  const character = (id: string) =>
    createMockCharacter({ id, name: id, cost: 2, strength: 2, willpower: 6 });
  const own = character("john-smith-own");
  const enemy = character("john-smith-enemy");
  const otherEnemy = character("john-smith-other-enemy");
  const LEFT_OUT = { success: false, errorCode: "TARGET_DO_YOUR_WORST_RESTRICTION" };

  const setup = (enemies: unknown[]) => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [mimsMalice], inkwell: 2, play: [{ card: own, damage: 3 }], deck: 2 },
      { play: enemies, deck: 2 } as never,
    );
    const theirs = game.getCardInstanceIdsInZone("play", PLAYER_TWO) as string[];
    const [mine] = game.getCardInstanceIdsInZone("play", PLAYER_ONE) as string[];
    const slots = (from: string, to: string) =>
      game.asPlayerOne().playCard(mimsMalice, {
        targets: { kind: "move-damage", from: [from], to: [to] },
      } as never);
    const flat = (first: string, second: string) =>
      game.asPlayerOne().playCard(mimsMalice, { targets: [first, second] } as never);
    return { game, theirs, mine: mine!, slots, flat };
  };

  it("takes the damage from him, to another character", () => {
    const { game, theirs, mine, slots } = setup([
      { card: johnSmithUndauntedProtector, damage: 2 },
      enemy,
    ]);
    const [john, victim] = theirs as [string, string];
    expect(slots(mine, john)).toMatchObject(LEFT_OUT);
    expect(slots(mine, victim)).toMatchObject(LEFT_OUT);
    expect(slots(victim, john)).toMatchObject(LEFT_OUT);
    expect(slots(john, john).success).toBe(false);
    expect(slots(john, victim)).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getDamage(johnSmithUndauntedProtector)).toBe(0);
    expect(game.asPlayerTwo().getDamage(enemy)).toBe(2);
    expect(game.asPlayerOne().getDamage(own)).toBe(3);
  });

  it("reads a list as source, destination, and does not turn it around to fit him in", () => {
    const { game, theirs, mine, flat } = setup([johnSmithUndauntedProtector, enemy]);
    const [john, victim] = theirs as [string, string];
    expect(flat(mine, john).success).toBe(false);
    expect(flat(john, mine).success).toBe(false);
    expect(flat(victim, john).success).toBe(false);
    // He is the source even with no damage on him, so nothing moves.
    expect(flat(john, victim)).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getDamage(enemy)).toBe(0);
    expect(game.asPlayerOne().getDamage(own)).toBe(3);
  });

  it("two of him: either one for either choice, and nobody else", () => {
    for (const [from, to] of [
      [0, 1],
      [1, 0],
    ] as const) {
      const { theirs, mine, slots } = setup([
        johnSmithUndauntedProtector,
        johnSmithUndauntedProtector,
        enemy,
      ]);
      expect(slots(theirs[from]!, theirs[2]!)).toMatchObject(LEFT_OUT);
      expect(slots(mine, theirs[to]!)).toMatchObject(LEFT_OUT);
      expect(slots(theirs[from]!, theirs[to]!)).toBeSuccessfulCommand();
    }
  });

  it("moves nothing when he is the only opposing character", () => {
    const { game } = setup([{ card: johnSmithUndauntedProtector, damage: 1 }]);
    expect(game.asPlayerOne().playCard(mimsMalice)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(game.asPlayerOne().getCardZone(mimsMalice)).toBe("discard");
    expect(game.asPlayerTwo().getDamage(johnSmithUndauntedProtector)).toBe(1);
    expect(game.asPlayerOne().getDamage(own)).toBe(3);
  });

  it("is the destination when only your characters can be the source", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [almaMadrigalHeartOfTheFamily, { card: own, damage: 3 }], deck: 2 },
      { play: [johnSmithUndauntedProtector, enemy], deck: 2 },
    );
    const one = game.asPlayerOne();
    expect(one.quest(almaMadrigalHeartOfTheFamily)).toBeSuccessfulCommand();
    const move = (to: typeof enemy) =>
      one.resolvePendingByCard(almaMadrigalHeartOfTheFamily, {
        targets: { kind: "move-damage", from: [own], to: [to] },
      });
    expect(move(enemy).success).toBe(false);
    expect(move(johnSmithUndauntedProtector)).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getDamage(johnSmithUndauntedProtector)).toBe(1);
  });

  it("is the source without damage on Violet Parr and Amethyst Coil, so nothing moves", () => {
    const inkable = createMockCharacter({ id: "john-ink", name: "Ink Me", cost: 1, inkable: true });
    for (const card of [violetParrLearningNewPowers, amethystCoil]) {
      const isCoil = card === amethystCoil;
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: isCoil ? [inkable] : [violetParrLearningNewPowers],
          play: [{ card: own, damage: 3 }, ...(isCoil ? [amethystCoil] : [])],
          inkwell: violetParrLearningNewPowers.cost,
          deck: 2,
        } as never,
        { play: [johnSmithUndauntedProtector, enemy], deck: 2 },
      );
      const one = game.asPlayerOne();
      expect(
        isCoil ? one.ink(inkable) : one.playCard(card as CharacterCard),
      ).toBeSuccessfulCommand();
      const move = (from: CharacterCard, to: CharacterCard) =>
        one.resolvePendingByCard(card, {
          resolveOptional: true,
          targets: { kind: "move-damage", from: [from], to: [to] },
        });
      expect(move(own, johnSmithUndauntedProtector).success).toBe(false);
      expect(move(own, enemy).success).toBe(false);
      expect(move(johnSmithUndauntedProtector, enemy)).toBeSuccessfulCommand();
      expect(game.asPlayerTwo().getDamage(johnSmithUndauntedProtector)).toBe(0);
      expect(game.asPlayerTwo().getDamage(enemy)).toBe(0);
      expect(one.getDamage(own)).toBe(3);
    }
  });

  describe("Mystical Rose, which also chooses a Beast", () => {
    const beast = createMockCharacter({ id: "john-beast", name: "Beast", cost: 4, lore: 1 });
    const belle = createMockCharacter({ id: "john-belle", name: "Belle", cost: 4 });
    const rose = (theirs: Parameters<typeof setup>[0], withBelle = true) =>
      LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [mysticalRose, beast, ...(withBelle ? [belle] : []), { card: own, damage: 3 }],
          deck: 2,
        },
        { play: theirs, deck: 2 } as never,
      );

    it("takes the damage from him", () => {
      const game = rose([{ card: johnSmithUndauntedProtector, damage: 2 }, enemy]);
      const use = (...targets: CharacterCard[]) =>
        game.asPlayerOne().activateAbility(mysticalRose, { targets });
      expect(use(beast, own, johnSmithUndauntedProtector).success).toBe(false);
      expect(use(beast, own, enemy).success).toBe(false);
      expect(use(beast, johnSmithUndauntedProtector, enemy)).toBeSuccessfulCommand();
      expect(game.asPlayerTwo().getDamage(johnSmithUndauntedProtector)).toBe(0);
      expect(game.asPlayerTwo().getDamage(enemy)).toBe(2);
    });

    it("moves nothing onto him when he is the only opposing character", () => {
      const game = rose([johnSmithUndauntedProtector]);
      const one = game.asPlayerOne();
      expect(
        one.activateAbility(mysticalRose, { targets: [beast, own, johnSmithUndauntedProtector] })
          .success,
      ).toBe(false);
      expect(one.activateAbility(mysticalRose, { targets: [beast] })).toBeSuccessfulCommand();
      expect(one.getPendingEffects()).toHaveLength(0);
      expect(one.getCardLore(beast)).toBe(3);
      expect(game.asPlayerTwo().getDamage(johnSmithUndauntedProtector)).toBe(0);
    });

    it("without Belle only the Beast is chosen", () => {
      const game = rose([johnSmithUndauntedProtector, enemy], false);
      const one = game.asPlayerOne();
      expect(one.activateAbility(mysticalRose, { targets: [beast] })).toBeSuccessfulCommand();
      expect(one.getPendingEffects()).toHaveLength(0);
      expect(one.getCardLore(beast)).toBe(3);
    });
  });

  it("the bot offers only moves from him", () => {
    const { game, theirs } = setup([enemy, otherEnemy, johnSmithUndauntedProtector]);
    const john = theirs[2]!;
    const offers = game
      .asServer()
      .enumerateAutomatedActionsForCurrentActor()
      .candidates.flatMap((candidate) =>
        candidate.family === "playCard" && "targets" in candidate && candidate.targets
          ? [candidate.targets as readonly string[]]
          : [],
      );
    expect(offers.length).toBeGreaterThan(0);
    for (const [source, destination] of offers) {
      expect(source).toBe(john);
      expect([theirs[0], theirs[1]]).toContain(destination);
    }
  });
});
