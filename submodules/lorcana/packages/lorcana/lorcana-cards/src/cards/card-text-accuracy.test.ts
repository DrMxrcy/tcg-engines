// Plans 268 to 278: abilities that did more, or less, than their printed text.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
  createMockItem,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { rapunzelGiftedArtist } from "./002/characters/019-rapunzel-gifted-artist";
import { grandPabbieOldestAndWisest } from "./002/characters/148-grand-pabbie-oldest-and-wisest";
import { chernabogsFollowersCreaturesOfEvil } from "./003/characters/036-chernabogs-followers-creatures-of-evil";
import { plutoRescueDog } from "./004/characters/020-pluto-rescue-dog";
import { imperialProclamation } from "./004/items/131-imperial-proclamation";
import { snugglyDucklingDisreputablePub } from "./004/locations/135-snuggly-duckling-disreputable-pub";
import { winterCampMedicalTent } from "./004/locations/170-winter-camp-medical-tent";
import { minnieMouseDazzlingDancer } from "./005/characters/126-minnie-mouse-dazzling-dancer";
import { tananaWiseWoman } from "./005/characters/156-tanana-wise-woman";
import { sugarRushSpeedwayStartingLine } from "./005/locations/135-sugar-rush-speedway-starting-line";
import { zipperAstuteDecoy } from "./006/characters/141-zipper-astute-decoy";
import { auntCassBiggestFan } from "./006/characters/138-aunt-cass-biggest-fan";
import { nickWildeSoggyFox } from "./006/characters/148-nick-wilde-soggy-fox";
import { wreckitRalphHamHands } from "./006/characters/190-wreck-it-ralph-ham-hands";
import { belleMechanicExtraordinaire } from "./007/characters/126-belle-mechanic-extraordinaire";
import { madameMedusaDeceivingPartner } from "./008/characters/047-madame-medusa-deceiving-partner";
import { hadesRuthlessTyrant } from "./008/characters/048-hades-ruthless-tyrant";
import { louisEndearingAlligator } from "./008/characters/095-louis-endearing-alligator";
import { tinkerBellInsistentFairy } from "./008/characters/136-tinker-bell-insistent-fairy";
import { iagoOutOfReach } from "./008/characters/195-iago-out-of-reach";
import { bellesFavoriteBook } from "./008/items/179-belles-favorite-book";
import { goofySetForAdventure } from "./009/characters/074-goofy-set-for-adventure";
import { genieSupportiveFriend } from "./009/characters/054-genie-supportive-friend";
import { promisingLead } from "./010/actions/162-promising-lead";
import { suddenScare } from "./010/actions/164-sudden-scare";
import { zootopiaPoliceHeadquarters } from "./010/locations/203-zootopia-police-headquarters";
import { sleepyHollowTheBridge } from "./010/locations/136-sleepy-hollow-the-bridge";
import { heroWork } from "./012/actions/132-hero-work";
import { isabelaMadrigalSuchALovelyVoice } from "./012/characters/016-isabela-madrigal-such-a-lovely-voice";
import { isabelaMadrigalCaringCultivator } from "./012/characters/019-isabela-madrigal-caring-cultivator";
import { lennyToyBinoculars } from "./012/characters/079-lenny-toy-binoculars";
import { daisyDuckTrendyTraveler } from "./012/characters/115-daisy-duck-trendy-traveler";
import { ursulaDealMaker } from "./012/characters/161-ursula-deal-maker";
import { tiggerHunnyBarbarian } from "./013/characters/126-tigger-hunny-barbarian";
import { merlinsShopAndSmithyMagicalMarket } from "./014/locations/068-merlins-shop-and-smithy-magical-market";
import { allCards } from "./catalog-data";

const ally = createMockCharacter({
  id: "text-ally",
  name: "Ally",
  cost: 2,
  willpower: 8,
  classifications: ["Storyborn", "Ally"],
});
const buddy = createMockCharacter({ id: "text-buddy", name: "Buddy", cost: 2, willpower: 8 });
const enemy = createMockCharacter({ id: "text-enemy", name: "Enemy", cost: 2, willpower: 8 });
const hero = createMockCharacter({
  id: "text-hero",
  name: "Brave Hero",
  cost: 2,
  strength: 3,
  willpower: 8,
  classifications: ["Storyborn", "Hero"],
});
const giant = createMockCharacter({ id: "text-giant", name: "Giant", cost: 0, strength: 5 });
const spot = createMockLocation({
  id: "text-spot",
  name: "Spot",
  cost: 1,
  moveCost: 0,
  willpower: 9,
});
const spotTwo = createMockLocation({ id: "text-spot-2", name: "Spot 2", cost: 1, moveCost: 0 });
const trinket = createMockItem({ id: "text-trinket", name: "Trinket", cost: 1 });
const freeAction = createMockAction({
  id: "text-free-action",
  name: "Free Action",
  cost: 0,
  abilities: [{ type: "action", effect: { type: "gain-lore", amount: 0, target: "CONTROLLER" } }],
});
const healAny = createMockAction({
  id: "text-heal",
  name: "Heal",
  cost: 0,
  abilities: [
    {
      type: "action",
      effect: {
        type: "remove-damage",
        amount: 2,
        target: {
          selector: "chosen",
          count: 1,
          owner: "any",
          zones: ["play"],
          cardTypes: ["character"],
        },
      },
    },
  ],
});

type Fixture = NonNullable<Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0]>;
const game = (one: Fixture, two: Fixture = {}) =>
  LorcanaMultiplayerTestEngine.createWithFixture({ deck: 9, ...one }, { deck: 9, ...two });
const dry = (card: typeof ally) => ({ card, isDrying: false });

describe('"challenges another character" (plan 268, CR 4.6.8)', () => {
  it("every card with this text looks at the defender", () => {
    const silent: string[] = [];
    const visit = (value: unknown, name: string): void => {
      if (Array.isArray(value)) return value.forEach((entry) => visit(entry, name));
      if (!value || typeof value !== "object") return;
      const { trigger, text } = value as { trigger?: Record<string, unknown>; text?: unknown };
      if (
        trigger?.event === "challenge" &&
        typeof text === "string" &&
        /challenges? another character/i.test(text) &&
        trigger.defender === undefined &&
        !JSON.stringify(trigger.restrictions ?? []).includes("defender-is-character")
      ) {
        silent.push(name);
      }
      Object.values(value).forEach((entry) => visit(entry, name));
    };
    for (const card of allCards)
      visit(card.abilities, `${card.name} ${card.set}-${card.cardNumber}`);
    expect(silent).toEqual([]);
  });

  const challengeBoth = (one: Fixture, attacker: typeof ally, prepare?: typeof heroWork) =>
    [spot, enemy].map((defender) => {
      const g = game(one, {
        play: [
          { card: spot, damage: 0 },
          { card: enemy, exerted: true },
        ],
      });
      if (prepare) expect(g.asPlayerOne().playCard(prepare)).toBeSuccessfulCommand();
      expect(g.asPlayerOne().challenge(attacker, defender)).toBeSuccessfulCommand();
      return g;
    });

  it("Minnie Mouse - Dazzling Dancer", () => {
    const lore = challengeBoth(
      { play: [dry(minnieMouseDazzlingDancer)] },
      minnieMouseDazzlingDancer,
    ).map((g) => g.getLore(PLAYER_ONE));
    expect(lore).toEqual([0, 1]);
  });

  it("Snuggly Duckling - Disreputable Pub", () => {
    const lore = challengeBoth(
      {
        play: [
          snugglyDucklingDisreputablePub,
          { card: hero, isDrying: false, atLocation: snugglyDucklingDisreputablePub },
        ],
      },
      hero,
    ).map((g) => g.getLore(PLAYER_ONE));
    expect(lore).toEqual([0, 1]);
  });

  it("Hero Work, whose text is granted", () => {
    const lore = challengeBoth(
      { play: [dry(hero)], hand: [heroWork], inkwell: heroWork.cost },
      hero,
      heroWork,
    ).map((g) => g.getLore(PLAYER_ONE));
    expect(lore).toEqual([0, 1]);
  });

  it("Imperial Proclamation", () => {
    const pays = challengeBoth(
      { play: [dry(ally), imperialProclamation], hand: [buddy], inkwell: buddy.cost - 1 },
      ally,
    ).map((g) => g.asPlayerOne().playCard(buddy).success);
    expect(pays).toEqual([false, true]);
  });
});

it("Belle - Mechanic Extraordinaire is cheaper only with Shift (plan 269)", () => {
  const g = game({
    hand: [belleMechanicExtraordinaire],
    discard: [trinket, trinket],
    inkwell: belleMechanicExtraordinaire.cost - 1,
  });
  expect(g.asPlayerOne().playCard(belleMechanicExtraordinaire).success).toBe(false);
});

it("Sudden Scare needs an opposing character (plan 270)", () => {
  const setUp = () =>
    game({ hand: [suddenScare], inkwell: suddenScare.cost, play: [ally] }, { play: [enemy] });
  const own = setUp();
  expect(own.asPlayerOne().playCard(suddenScare, { targets: [ally] }).success).toBe(false);
  const opposing = setUp();
  expect(
    opposing.asPlayerOne().playCard(suddenScare, { targets: [enemy] }),
  ).toBeSuccessfulCommand();
  expect(opposing.asPlayerTwo().getZonesCardCount().inkwell).toBe(2);
});

/** Accept every "you may" and answer with `targets` where they are legal. */
function acceptAll(g: LorcanaMultiplayerTestEngine, targets: (typeof ally)[] = []): void {
  const player = g.asPlayerOne();
  for (let i = 0; i < 6; i++) {
    const [bag] = player.getBagEffects();
    const [pending] = player.getPendingEffects();
    if (!bag && !pending) return;
    const answers = [
      ...(targets.length > 0 ? [{ resolveOptional: true, targets }] : []),
      { resolveOptional: true },
      { targets },
      {},
      { resolveOptional: false },
    ];
    const done = answers.some((answer) =>
      pending
        ? player.resolveNextPending(answer).success
        : player.resolveBag(bag!.id, answer).success,
    );
    if (!done) return;
  }
}

describe('"do A to do B" gives nothing when A cannot be done (plan 271, CR 6.1.5.1)', () => {
  it("Hades - Ruthless Tyrant with no other character", () => {
    const g = game({ hand: [hadesRuthlessTyrant], inkwell: hadesRuthlessTyrant.cost });
    expect(g.asPlayerOne().playCard(hadesRuthlessTyrant)).toBeSuccessfulCommand();
    acceptAll(g);
    expect(g.asPlayerOne().getZonesCardCount().hand).toBe(0);
  });

  it("Hades - Ruthless Tyrant: damage that Resist reduces to 0 is still paid", () => {
    const tough = createMockCharacter({
      id: "text-tough",
      name: "Tough",
      cost: 2,
      abilities: [{ type: "keyword", keyword: "Resist", value: 2 }],
    });
    const g = game({
      hand: [hadesRuthlessTyrant],
      inkwell: hadesRuthlessTyrant.cost,
      play: [tough],
    });
    expect(g.asPlayerOne().playCard(hadesRuthlessTyrant)).toBeSuccessfulCommand();
    acceptAll(g, [tough]);
    expect(g.asPlayerOne().getCard(tough).damage).toBe(0);
    expect(g.asPlayerOne().getZonesCardCount().hand).toBe(2);
  });

  it("Madame Medusa - Deceiving Partner with no other character", () => {
    const g = game(
      { hand: [madameMedusaDeceivingPartner], inkwell: madameMedusaDeceivingPartner.cost },
      { play: [enemy] },
    );
    expect(g.asPlayerOne().playCard(madameMedusaDeceivingPartner)).toBeSuccessfulCommand();
    acceptAll(g, [enemy]);
    expect(g.asPlayerTwo().getCardZone(enemy)).toBe("play");
  });

  it("Madame Medusa - Deceiving Partner with another character still returns one", () => {
    const g = game(
      {
        hand: [madameMedusaDeceivingPartner],
        inkwell: madameMedusaDeceivingPartner.cost,
        play: [ally],
      },
      { play: [enemy] },
    );
    const player = g.asPlayerOne();
    expect(player.playCard(madameMedusaDeceivingPartner)).toBeSuccessfulCommand();
    expect(
      player.resolvePendingByCard(madameMedusaDeceivingPartner, {
        resolveOptional: true,
        targets: [ally],
      }),
    ).toBeSuccessfulCommand();
    expect(player.resolveNextPending({ targets: [enemy] })).toBeSuccessfulCommand();
    expect(player.getCard(ally).damage).toBe(2);
    expect(g.asPlayerTwo().getCardZone(enemy)).toBe("hand");
  });

  it("Goofy - Set for Adventure with nobody to move", () => {
    const g = game({ play: [dry(goofySetForAdventure), spot] });
    expect(
      g.asPlayerOne().moveCharacterToLocation(goofySetForAdventure, spot),
    ).toBeSuccessfulCommand();
    acceptAll(g);
    expect(g.asPlayerOne().getZonesCardCount().hand).toBe(0);
  });

  it("Wreck-It Ralph - Ham Hands with nothing to banish", () => {
    const g = game({ play: [dry(wreckitRalphHamHands)] });
    expect(g.asPlayerOne().quest(wreckitRalphHamHands)).toBeSuccessfulCommand();
    acceptAll(g);
    expect(g.getLore(PLAYER_ONE)).toBe(wreckitRalphHamHands.lore);
  });

  it("Sugar Rush Speedway - Starting Line with a character that is already exerted", () => {
    const g = game({
      play: [
        sugarRushSpeedwayStartingLine,
        spot,
        { card: ally, atLocation: sugarRushSpeedwayStartingLine, exerted: true },
      ],
    });
    expect(g.asPlayerOne().activateAbility(sugarRushSpeedwayStartingLine)).toBeSuccessfulCommand();
    acceptAll(g, [ally]);
    expect(g.asPlayerOne().getBagCount() + g.asPlayerOne().getPendingEffects().length).toBe(0);
    expect(g.asPlayerOne().getCard(ally).damage).toBe(0);
    expect(g.asPlayerOne()).toBeAtLocation({ card: ally, location: sugarRushSpeedwayStartingLine });
  });

  // The source is banished while its own ability waits in the bag (CR 7.1.6).
  const reaper = createMockCharacter({
    id: "text-reaper",
    name: "Reaper",
    cost: 2,
    abilities: [
      {
        type: "triggered",
        trigger: { event: "quest", on: "YOUR_CHARACTERS", timing: "whenever" },
        effect: {
          type: "banish",
          target: {
            selector: "chosen",
            count: 1,
            owner: "any",
            zones: ["play"],
            cardTypes: ["character", "location"],
          },
        },
      },
    ],
  });
  const questThenReap = (
    quester: typeof ally,
    victim: typeof ally | typeof sleepyHollowTheBridge,
    play: Extract<Fixture["play"], unknown[]>,
  ) => {
    const g = game({ play: [...play, reaper] });
    const player = g.asPlayerOne();
    expect(player.quest(quester)).toBeSuccessfulCommand();
    const reaperId = g.findCardInstanceId(reaper, "play");
    const reap = player.getBagEffects().find((entry) => entry.sourceId === reaperId);
    expect(player.resolveBag(reap!.id, { targets: [victim] })).toBeSuccessfulCommand();
    acceptAll(g);
    expect(player.getCardZone(victim)).toBe("discard");
    return g;
  };

  for (const card of [genieSupportiveFriend, chernabogsFollowersCreaturesOfEvil]) {
    it(`${card.name} once the character has left play`, () => {
      const g = questThenReap(card, card, [dry(card)]);
      expect(g.asPlayerOne().getZonesCardCount()).toMatchObject({ hand: 0, deck: 9 });
    });
  }

  it("Sleepy Hollow - The Bridge once the location has left play", () => {
    const g = questThenReap(ally, sleepyHollowTheBridge, [
      sleepyHollowTheBridge,
      { card: ally, atLocation: sleepyHollowTheBridge, isDrying: false },
    ]);
    expect(g.getLore(PLAYER_ONE)).toBe(ally.lore);
  });

  it("Tinker Bell - Insistent Fairy: two copies exert the character once", () => {
    const g = game({ play: [tinkerBellInsistentFairy, tinkerBellInsistentFairy], hand: [giant] });
    expect(g.asPlayerOne().playCard(giant)).toBeSuccessfulCommand();
    acceptAll(g);
    expect(g.asPlayerOne().isExerted(giant)).toBe(true);
    expect(g.getLore(PLAYER_ONE)).toBe(2);
  });
});

describe('"whenever you remove damage" (plan 272)', () => {
  const nightNurse = createMockCharacter({
    id: "text-night-nurse",
    name: "Night Nurse",
    cost: 2,
    abilities: [
      {
        type: "triggered",
        trigger: { event: "start-turn", on: "OPPONENT", timing: "at" },
        effect: {
          type: "remove-damage",
          amount: 2,
          target: {
            selector: "all",
            count: "all",
            owner: "you",
            zones: ["play"],
            cardTypes: ["character"],
          },
        },
      },
    ],
  });
  const healers = [
    { card: rapunzelGiftedArtist, reward: "hand" },
    { card: grandPabbieOldestAndWisest, reward: "lore" },
    { card: isabelaMadrigalCaringCultivator, reward: "lore" },
  ] as const;

  for (const { card, reward } of healers) {
    const rewarded = (g: LorcanaMultiplayerTestEngine) =>
      reward === "lore" ? g.getLore(PLAYER_ONE) : g.asPlayerOne().getZonesCardCount().hand;

    it(`${card.name}: your own healing counts, an opponent's does not`, () => {
      const own = game({ play: [card, { card: ally, damage: 3 }], hand: [healAny] });
      expect(own.asPlayerOne().playCard(healAny, { targets: [ally] })).toBeSuccessfulCommand();
      acceptAll(own);
      expect(rewarded(own)).toBe(reward === "lore" ? 2 : 1);

      // A heal of your own counts on an opponent's turn too.
      const theirTurn = game({ play: [card, nightNurse, { card: ally, damage: 3 }] });
      expect(theirTurn.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      acceptAll(theirTurn);
      expect(theirTurn.asPlayerOne().getCard(ally).damage).toBe(1);
      expect(rewarded(theirTurn)).toBe(reward === "lore" ? 2 : 1);

      const other = game({ play: [card, { card: ally, damage: 3 }] }, { hand: [healAny] });
      expect(other.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(other.asPlayerTwo().playCard(healAny, { targets: [ally] })).toBeSuccessfulCommand();
      acceptAll(other);
      expect(other.asPlayerOne().getCard(ally).damage).toBe(1);
      expect(rewarded(other)).toBe(0);
    });
  }
});

describe('declining does not use up "once during your turn" (plan 273, CR 6.1.13.2)', () => {
  const answer = (g: LorcanaMultiplayerTestEngine, resolveOptional: boolean) => {
    const player = g.asPlayerOne();
    const [bag] = player.getBagEffects();
    if (bag) expect(player.resolveBag(bag.id, { resolveOptional })).toBeSuccessfulCommand();
    else expect(player.resolveNextPending({ resolveOptional })).toBeSuccessfulCommand();
  };
  const offers = (g: LorcanaMultiplayerTestEngine) =>
    g.asPlayerOne().getBagCount() + g.asPlayerOne().getPendingEffects().length;

  it("Lenny - Toy Binoculars", () => {
    const g = game({
      play: [{ card: lennyToyBinoculars, exerted: true }],
      hand: [freeAction, freeAction, freeAction],
    });
    const [first, second, third] = g.getCardInstanceIdsInZone("hand", PLAYER_ONE);
    expect(g.asPlayerOne().playCard(first!)).toBeSuccessfulCommand();
    answer(g, false);
    expect(g.asPlayerOne().isExerted(lennyToyBinoculars)).toBe(true);
    expect(g.asPlayerOne().playCard(second!)).toBeSuccessfulCommand();
    answer(g, true);
    expect(g.asPlayerOne().isExerted(lennyToyBinoculars)).toBe(false);
    expect(g.asPlayerOne().playCard(third!)).toBeSuccessfulCommand();
    expect(offers(g)).toBe(0);
  });

  it("Zootopia - Police Headquarters", () => {
    const g = game({ play: [zootopiaPoliceHeadquarters, ally, buddy, enemy], inkwell: 9 });
    const move = (card: typeof ally) =>
      expect(
        g.asPlayerOne().moveCharacterToLocation(card, zootopiaPoliceHeadquarters),
      ).toBeSuccessfulCommand();
    move(ally);
    answer(g, false);
    move(buddy);
    expect(offers(g)).toBe(1);
    answer(g, true);
    const [drawn] = g.getCardInstanceIdsInZone("hand", PLAYER_ONE);
    expect(g.asPlayerOne().resolveNextPending({ targets: [drawn!] })).toBeSuccessfulCommand();
    move(enemy);
    expect(offers(g)).toBe(0);
  });

  it("Goofy - Set for Adventure", () => {
    const g = game({ play: [dry(goofySetForAdventure), ally, spot, spotTwo] });
    const move = (location: typeof spot) =>
      expect(
        g.asPlayerOne().moveCharacterToLocation(goofySetForAdventure, location),
      ).toBeSuccessfulCommand();
    move(spot);
    acceptAll(g, []);
    move(spotTwo);
    acceptAll(g, [ally]);
    expect(g.asPlayerOne().getZonesCardCount().hand).toBe(1);
  });
});

it("Winter Camp - Medical Tent heals a Hero once (plan 274, CR 6.5)", () => {
  for (const [card, healed] of [
    [hero, 4],
    [ally, 2],
  ] as const) {
    const g = game({
      play: [
        winterCampMedicalTent,
        grandPabbieOldestAndWisest,
        { card, atLocation: winterCampMedicalTent, damage: 5, isDrying: false },
      ],
    });
    expect(g.asPlayerOne().quest(card)).toBeSuccessfulCommand();
    acceptAll(g);
    expect(g.asPlayerOne().getCard(card).damage).toBe(5 - healed);
    expect(g.getLore(PLAYER_ONE)).toBe(card.lore + 2);
  }
});

it("Belle's Favorite Book cannot banish itself (plan 275)", () => {
  const alone = game({ play: [bellesFavoriteBook] });
  expect(alone.asPlayerOne().activateAbility(bellesFavoriteBook).success).toBe(false);
  const withOther = game({ play: [bellesFavoriteBook, trinket] });
  const [bookId, trinketId] = withOther.getCardInstanceIdsInZone("play", PLAYER_ONE);
  const banish = (id: string | undefined) =>
    withOther.asPlayerOne().activateAbility(bellesFavoriteBook, { costs: { banishItems: [id!] } });
  expect(banish(bookId).success).toBe(false);
  expect(banish(trinketId)).toBeSuccessfulCommand();
  expect(withOther.asPlayerOne().getZonesCardCount().inkwell).toBe(1);
});

describe("which side and type may be chosen (plan 276)", () => {
  it("Promising Lead can choose an opposing character", () => {
    const g = game({ hand: [promisingLead], inkwell: 9 }, { play: [enemy] });
    expect(g.asPlayerOne().playCard(promisingLead, { targets: [enemy] })).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getCard(enemy).lore).toBe(enemy.lore + 1);
  });

  it("Daisy Duck - Trendy Traveler can ready an opposing character", () => {
    const g = game(
      { play: [dry(daisyDuckTrendyTraveler)], hand: [giant] },
      { play: [{ card: enemy, exerted: true }] },
    );
    expect(g.asPlayerOne().playCard(giant)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().quest(daisyDuckTrendyTraveler)).toBeSuccessfulCommand();
    acceptAll(g, [enemy]);
    expect(g.asPlayerTwo().isExerted(enemy)).toBe(false);
  });

  it("Ursula - Deal Maker must choose, on either side", () => {
    const g = game({ hand: [ursulaDealMaker], inkwell: 9 }, { play: [enemy] });
    const player = g.asPlayerOne();
    expect(player.playCard(ursulaDealMaker)).toBeSuccessfulCommand();
    const [bag] = player.getBagEffects();
    const decline = { resolveOptional: false };
    if (bag) player.resolveBag(bag.id, decline);
    else player.resolveNextPending(decline);
    acceptAll(g, [enemy]);
    expect(g.asPlayerTwo().getCard(enemy).lore).toBe(enemy.lore + 1);
  });

  it("Tanana - Wise Woman can heal a location", () => {
    const g = game({
      hand: [tananaWiseWoman],
      inkwell: 9,
      play: [{ card: spot, damage: 2 }],
    });
    expect(g.asPlayerOne().playCard(tananaWiseWoman)).toBeSuccessfulCommand();
    acceptAll(g, [spot as unknown as typeof ally]);
    expect(g.asPlayerOne().getCard(spot).damage).toBe(1);
  });

  it("Pluto - Rescue Dog heals only a character of yours", () => {
    const g = game({ hand: [plutoRescueDog], inkwell: 9 }, { play: [{ card: enemy, damage: 3 }] });
    expect(g.asPlayerOne().playCard(plutoRescueDog)).toBeSuccessfulCommand();
    acceptAll(g, [enemy]);
    expect(g.asPlayerTwo().getCard(enemy).damage).toBe(3);
  });
});

describe('"another" does not count the card itself (plan 277)', () => {
  const supporter = createMockCharacter({
    id: "text-supporter",
    name: "Supporter",
    cost: 1,
    abilities: [{ type: "keyword", keyword: "Support" }],
  });
  const grantSupport = createMockAction({
    id: "text-grant-support",
    name: "Grant Support",
    cost: 0,
    abilities: [
      {
        type: "action",
        effect: {
          type: "gain-keyword",
          keyword: "Support",
          duration: "this-turn",
          target: "CHOSEN_CHARACTER",
        },
      },
    ],
  });

  it("Nick Wilde - Soggy Fox with his own Support", () => {
    const own = game({ play: [nickWildeSoggyFox], hand: [grantSupport] });
    expect(
      own.asPlayerOne().playCard(grantSupport, { targets: [nickWildeSoggyFox] }),
    ).toBeSuccessfulCommand();
    expect(own.asPlayerOne().getCard(nickWildeSoggyFox).strength).toBe(nickWildeSoggyFox.strength);
    const other = game({ play: [nickWildeSoggyFox, supporter] });
    expect(other.asPlayerOne().getCard(nickWildeSoggyFox).strength).toBe(
      nickWildeSoggyFox.strength + 2,
    );
  });

  it("Iago - Out of Reach needs one other exerted character, whether or not he is exerted", () => {
    for (const [others, protectedFromChallenge] of [
      [[], false],
      [[{ card: enemy, exerted: true }], true],
    ] as const) {
      const g = game(
        { play: [dry(hero)] },
        { play: [{ card: iagoOutOfReach, exerted: true }, ...others] },
      );
      expect(g.asPlayerOne().challenge(hero, iagoOutOfReach).success).toBe(!protectedFromChallenge);
    }
    // Ready himself, with one other exerted character: still "another exerted character".
    const hunter = createMockCharacter({
      id: "text-hunter",
      name: "Hunter",
      cost: 2,
      abilities: [
        {
          type: "static",
          effect: { type: "grant-ability", ability: "can-challenge-ready", target: "SELF" },
        },
      ],
    });
    for (const exerted of [false, true]) {
      const g = game({ play: [dry(hunter)] }, { play: [iagoOutOfReach, { card: enemy, exerted }] });
      expect(g.asPlayerOne().challenge(hunter, iagoOutOfReach).success).toBe(!exerted);
    }
  });
});

describe('effects without "may" cannot be declined (plan 278)', () => {
  const tryToDecline = (g: LorcanaMultiplayerTestEngine) => {
    const player = g.asPlayerOne();
    const [bag] = player.getBagEffects();
    if (bag) player.resolveBag(bag.id, { resolveOptional: false });
    else player.resolveNextPending({ resolveOptional: false });
    return player.getBagCount() + player.getPendingEffects().length;
  };

  it("Louis - Endearing Alligator", () => {
    const g = game({ hand: [louisEndearingAlligator], inkwell: 9 }, { play: [enemy, ally] });
    expect(g.asPlayerOne().playCard(louisEndearingAlligator)).toBeSuccessfulCommand();
    expect(tryToDecline(g)).toBe(1);
  });

  it("Zipper - Astute Decoy", () => {
    const g = game({ play: [zipperAstuteDecoy, ally, buddy], hand: [enemy] });
    expect(g.asPlayerOne().ink(enemy)).toBeSuccessfulCommand();
    expect(tryToDecline(g)).toBe(1);
  });
});

/** Every ability of the catalog with its text: its own, or the card's when it has none. */
const catalogAbilities = () =>
  allCards.flatMap((card) =>
    ("abilities" in card ? (card.abilities ?? []) : []).map((ability) => ({
      name: `${card.name} (${card.id})`,
      effect: "effect" in ability ? ability.effect : undefined,
      text: (("text" in ability && ability.text) || JSON.stringify(card.text ?? "")).replace(
        /\([^)]*\)/g,
        "",
      ),
    })),
  );
const effectNodes = (value: unknown): Record<string, unknown>[] => {
  if (!value || typeof value !== "object") return [];
  const nested = Object.values(value).flatMap(effectNodes);
  return Array.isArray(value) ? nested : [value as Record<string, unknown>, ...nested];
};

describe("the whole catalog (plan 333)", () => {
  it('no effect without "may" can be declined', () => {
    // "Up to" lets a player choose 0, which is the same as declining.
    const wrong = catalogAbilities().filter(
      ({ text, effect }) =>
        !/\b(may|can(?!'t)|choose|up to)\b/i.test(text) &&
        effectNodes(effect).some((node) => node.type === "optional"),
    );
    expect(wrong.map(({ name }) => name)).toEqual([]);
  });

  it('"chosen Inventor character" is not limited to your own characters', () => {
    const wrong = catalogAbilities().filter(
      ({ text, effect }) =>
        /chosen [A-Z]\w+ character/.test(text) &&
        !/\byours?\b/i.test(text.replace(/during your turn|your (next turn|discard|hand)/gi, "")) &&
        effectNodes(effect).some(
          (node) =>
            node.selector === "chosen" &&
            node.owner === "you" &&
            (node.filter ?? node.filters) !== undefined,
        ),
    );
    expect(wrong.map(({ name }) => name)).toEqual([]);
  });
});

describe("chosen characters on either side (plan 333)", () => {
  const typed = (classification: "Inventor" | "Hunny") =>
    createMockCharacter({
      id: `text-${classification}`,
      name: classification,
      cost: 2,
      willpower: 8,
      classifications: ["Storyborn", classification],
    });

  it("Aunt Cass - Biggest Fan can choose an opposing Inventor", () => {
    const inventor = typed("Inventor");
    const g = game({ play: [dry(auntCassBiggestFan)] }, { play: [inventor] });
    expect(g.asPlayerOne().quest(auntCassBiggestFan)).toBeSuccessfulCommand();
    acceptAll(g, [inventor]);
    expect(g.asPlayerTwo().getCard(inventor).lore).toBe(inventor.lore + 1);
  });

  it("Tigger - Hunny Barbarian can ready an opposing Hunny", () => {
    const hunny = typed("Hunny");
    const g = game(
      { play: [dry(tiggerHunnyBarbarian)] },
      {
        play: [
          { card: enemy, exerted: true },
          { card: hunny, exerted: true },
        ],
      },
    );
    expect(g.asPlayerOne().challenge(tiggerHunnyBarbarian, enemy)).toBeSuccessfulCommand();
    acceptAll(g, [hunny]);
    expect(g.asPlayerTwo().isExerted(hunny)).toBe(false);
  });
});

describe("Isabela Madrigal - Such a Lovely Voice (plan 333)", () => {
  const loreAfterHealing = (mine: boolean) => {
    const hurt = { card: ally, damage: 3 };
    const g = game(
      {
        hand: [healAny, isabelaMadrigalSuchALovelyVoice],
        inkwell: 9,
        play: mine ? [hurt] : [],
      },
      { play: mine ? [] : [hurt] },
    );
    expect(g.asPlayerOne().playCard(healAny, { targets: [ally] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().playCard(isabelaMadrigalSuchALovelyVoice)).toBeSuccessfulCommand();
    acceptAll(g);
    return g.getLore(PLAYER_ONE);
  };

  it("counts only damage removed from one of your characters", () => {
    expect(loreAfterHealing(true)).toBe(1);
    expect(loreAfterHealing(false)).toBe(0);
  });
});

it("Starting Line does not move a character its damage banished (plan 331, CR 7.1.6)", () => {
  const frail = createMockCharacter({ id: "text-frail", name: "Frail", cost: 1, willpower: 1 });
  const g = game({
    play: [
      sugarRushSpeedwayStartingLine,
      merlinsShopAndSmithyMagicalMarket,
      { card: frail, isDrying: false, atLocation: sugarRushSpeedwayStartingLine },
    ],
  });
  const player = g.asPlayerOne();
  const frailId = g.findCardInstanceId(frail, "play", PLAYER_ONE);
  const shopId = g.findCardInstanceId(merlinsShopAndSmithyMagicalMarket, "play", PLAYER_ONE);
  const handBefore = player.getZonesCardCount().hand;
  expect(player.activateAbility(sugarRushSpeedwayStartingLine)).toBeSuccessfulCommand();
  expect(
    player.resolveNextPending({ resolveOptional: true, targets: [frail] }),
  ).toBeSuccessfulCommand();
  expect(player.getCardZone(frailId)).toBe("discard");
  if (player.getPendingEffects().length > 0) {
    player.resolveNextPending({
      resolveOptional: true,
      targets: { kind: "move-to-location", subject: [frailId], location: [shopId] },
    });
  }
  acceptAll(g);
  expect(g.getLore(PLAYER_ONE)).toBe(0);
  expect(player.getZonesCardCount().hand).toBe(handBefore);
  expect(player.getPendingEffects()).toHaveLength(0);
});
