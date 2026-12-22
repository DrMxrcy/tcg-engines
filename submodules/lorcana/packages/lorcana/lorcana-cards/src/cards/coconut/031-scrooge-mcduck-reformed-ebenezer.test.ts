// Coconut Scrooge McDuck - Reformed Ebenezer (Beta 3): "If a player would put a
// facedown card from under a character or location into their discard, they may put
// it into their hand instead." "A player" is every player, and each owner chooses.
// Characters under a shifted character are faceup, so they are not covered.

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
import { mickeyMouseBobCratchit } from "../011/characters/159-mickey-mouse-bob-cratchit";
import { coconutEngineCard } from "./coconut-card";
import { scroogeMcduckReformedEbenezerCoconut } from "./031-scrooge-mcduck-reformed-ebenezer";

const scrooge = coconutEngineCard(scroogeMcduckReformedEbenezerCoconut);
const P3 = "player_three";

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];
type PlayEntry = Exclude<NonNullable<Seat["play"]>, number>[number];

function threePlayers(p1: Seat, p2: Seat = {}, p3: Seat = {}) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...p1 },
    { deck: 10, ...p2 },
    { additionalPlayers: { [P3]: { deck: 10, ...p3 } } },
  );
}

const banishAll = createMockAction({
  id: "coco-scrooge-banish-all",
  name: "Banish All",
  cost: 0,
  abilities: [{ type: "action", effect: { type: "banish", target: "ALL_CHARACTERS" } }],
});
const host = createMockCharacter({
  id: "coco-scrooge-host",
  name: "Host",
  cost: 2,
  strength: 1,
  willpower: 2,
  abilities: [{ type: "keyword", keyword: "Boost", value: 1, text: "Boost 1 {I}" }],
});
const wall = createMockCharacter({
  id: "coco-scrooge-wall",
  name: "Wall",
  cost: 5,
  strength: 5,
  willpower: 9,
});
const gift = (n: number) =>
  createMockCharacter({ id: `coco-scrooge-gift-${n}`, name: `Gift ${n}`, cost: 1 });
const down = (n: number) => ({ card: gift(n), publicFaceState: "faceDown" as const });
const up = (n: number) => ({ card: gift(n), publicFaceState: "faceUp" as const });
const hostWith = (...cardsUnder: ReturnType<typeof down | typeof up>[]): PlayEntry => ({
  card: host,
  isDrying: false,
  cardsUnder,
});

function cards(game: LorcanaMultiplayerTestEngine, zone: "hand" | "discard", playerId: string) {
  return game.getCardInstanceIdsInZone(zone, playerId);
}

function pendingChooser(game: LorcanaMultiplayerTestEngine): string | undefined {
  return game.getAuthoritativeState().G.pendingEffects[0]?.chooserId;
}

function discardedThisTurn(game: LorcanaMultiplayerTestEngine, playerId: string): number {
  const counts = game.getAuthoritativeState().G.turnMetadata
    .cardsPutIntoDiscardThisTurnByOwner as Record<string, number>;
  return counts[playerId] ?? 0;
}

describe("Coconut: Scrooge McDuck - Reformed Ebenezer", () => {
  it("each owner, active player first, picks which facedown cards go to hand", () => {
    const game = threePlayers(
      { coconut: scrooge, hand: [banishAll], play: [hostWith(down(1), down(2))] },
      { play: [hostWith(down(3))] },
      { play: [hostWith(down(4))] },
    );
    const [hostId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [one, two] = game.getCardsUnder(hostId!);
    const [three] = game.getCardsUnder(game.getCardInstanceIdsInZone("play", PLAYER_TWO)[0]!);
    const [four] = game.getCardsUnder(game.getCardInstanceIdsInZone("play", P3)[0]!);

    expect(game.asPlayerOne().playCard(banishAll)).toBeSuccessfulCommand();
    expect(pendingChooser(game)).toBe(PLAYER_ONE);
    // Another player's card is not on offer.
    expect(game.asPlayerOne().resolveNextPending({ targets: [three!] }).success).toBe(false);
    expect(game.asPlayerOne().resolveNextPending({ targets: [one!] })).toBeSuccessfulCommand();
    expect(cards(game, "hand", PLAYER_ONE)).toEqual([one!]);
    expect(cards(game, "discard", PLAYER_ONE)).toContain(two!);

    // The replacement is for every player, not only the Coconut's owner.
    expect(pendingChooser(game)).toBe(PLAYER_TWO);
    expect(game.asPlayerTwo().resolveNextPending({ targets: [three!] })).toBeSuccessfulCommand();
    expect(cards(game, "hand", PLAYER_TWO)).toEqual([three!]);

    // "May": declining leaves the card in the discard.
    expect(pendingChooser(game)).toBe(P3);
    expect(game.asLorcanaPlayer(P3).resolveNextPending({ targets: [] })).toBeSuccessfulCommand();
    expect(cards(game, "hand", P3)).toEqual([]);
    expect(cards(game, "discard", P3)).toContain(four!);
    expect(pendingChooser(game)).toBeUndefined();

    // A card taken to hand was never put into the discard, and never left it.
    expect(discardedThisTurn(game, PLAYER_TWO)).toBe(1);
    expect(discardedThisTurn(game, P3)).toBe(2);
    expect(game.getAuthoritativeState().G.turnMetadata.discardCardsLeftThisTurn).toBe(0);
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  });

  it("covers a card put under with Boost, on a character banished in a challenge", () => {
    const game = threePlayers(
      {
        coconut: scrooge,
        inkwell: 1,
        deck: [gift(1), gift(2)],
        play: [{ card: host, isDrying: false }],
      },
      { play: [{ card: wall, isDrying: false, exerted: true }] },
    );
    const [hostId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [wallId] = game.getCardInstanceIdsInZone("play", PLAYER_TWO);
    expect(game.asPlayerOne().activateAbility(host)).toBeSuccessfulCommand();
    const [boosted] = game.getCardsUnder(hostId!);
    expect(boosted).toBeDefined();
    expect(game.asPlayerOne().challenge(hostId!, wallId!)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().resolveNextPending({ targets: [boosted!] })).toBeSuccessfulCommand();
    expect(cards(game, "hand", PLAYER_ONE)).toEqual([boosted!]);
    expect(cards(game, "discard", PLAYER_ONE)).toEqual([hostId!]);
  });

  it("covers a location; not a faceup card, and not a card under an item", () => {
    const banish = createMockAction({
      id: "coco-scrooge-banish-any",
      name: "Banish Any",
      cost: 0,
      abilities: [
        {
          type: "action",
          effect: {
            type: "banish",
            target: { selector: "chosen", count: 1, owner: "any", zones: ["play"] },
          },
        } as never,
      ],
    });
    const place = createMockLocation({ id: "coco-scrooge-place", name: "Place", cost: 1 });
    const box = createMockItem({ id: "coco-scrooge-box", name: "Box", cost: 1 });
    const game = threePlayers({
      coconut: scrooge,
      hand: [banish, banish, banish],
      play: [
        { card: place, cardsUnder: [down(1)] },
        { card: box, cardsUnder: [down(2)] },
        hostWith(up(3)),
      ],
    });
    const [placeId, boxId, hostId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [underPlace] = game.getCardsUnder(placeId!);
    const banishIds = cards(game, "hand", PLAYER_ONE);

    expect(
      game.asPlayerOne().playCard(banishIds[0]!, { targets: [boxId!] }),
    ).toBeSuccessfulCommand();
    expect(pendingChooser(game)).toBeUndefined();
    expect(
      game.asPlayerOne().playCard(banishIds[1]!, { targets: [hostId!] }),
    ).toBeSuccessfulCommand();
    expect(pendingChooser(game)).toBeUndefined();
    expect(
      game.asPlayerOne().playCard(banishIds[2]!, { targets: [placeId!] }),
    ).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().resolveNextPending({ targets: [underPlace!] }),
    ).toBeSuccessfulCommand();
    expect(cards(game, "hand", PLAYER_ONE)).toEqual([underPlace!]);
  });

  it("after a Shift: the boosted card is still facedown, the character under it is not", () => {
    const shifted = createMockCharacter({
      id: "coco-scrooge-shifted",
      name: "Host",
      version: "Shifted",
      cost: 5,
      abilities: [{ type: "keyword", keyword: "Shift", cost: { ink: 1 }, text: "Shift 1 {I}" }],
    });
    const game = threePlayers({
      coconut: scrooge,
      inkwell: 2,
      deck: [gift(1), gift(2)],
      hand: [shifted, banishAll],
      play: [{ card: host, isDrying: false }],
    });
    const [hostId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    expect(game.asPlayerOne().activateAbility(host)).toBeSuccessfulCommand();
    const [boosted] = game.getCardsUnder(hostId!);
    expect(
      game.asPlayerOne().playCard(shifted, { cost: { cost: "shift", shiftTarget: hostId! } }),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerOne().playCard(banishAll)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().resolveNextPending({ targets: [hostId!] }).success).toBe(false);
    expect(game.asPlayerOne().resolveNextPending({ targets: [boosted!] })).toBeSuccessfulCommand();
    expect(cards(game, "hand", PLAYER_ONE)).toEqual([boosted!]);
  });

  it("the choice comes before the bag, and a card taken to hand is not moved by it", () => {
    const game = threePlayers(
      {
        coconut: scrooge,
        play: [
          {
            card: mickeyMouseBobCratchit,
            isDrying: false,
            damage: 1,
            cardsUnder: [down(1), down(2)],
          },
          { card: wall, isDrying: false },
        ],
      },
      { play: [{ card: wall, isDrying: false, exerted: true }] },
    );
    const [bobId, mineId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [wallId] = game.getCardInstanceIdsInZone("play", PLAYER_TWO);
    const [one, two] = game.getCardsUnder(bobId!);
    expect(game.asPlayerOne().challenge(bobId!, wallId!)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getBagEffects()).toHaveLength(1);
    expect(
      game.asPlayerOne().resolveNextBag({ resolveOptional: true, targets: [mineId!] }).success,
    ).toBe(false);
    expect(game.asPlayerOne().resolveNextPending({ targets: [one!] })).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().resolveNextBag({ resolveOptional: true, targets: [mineId!] }),
    ).toBeSuccessfulCommand();
    expect(cards(game, "hand", PLAYER_ONE)).toEqual([one!]);
    expect(game.getCardsUnder(mineId!)).toEqual([two!]);
  });

  it("a banish at the end of the turn: the choice comes before the next turn starts", () => {
    const ability = (effect: object) => [{ type: "action", effect } as never];
    const chosen = {
      selector: "chosen",
      count: 1,
      owner: "any",
      zones: ["play"],
      cardTypes: ["character"],
    };
    const bless = createMockAction({
      id: "coco-scrooge-bless",
      name: "Bless",
      cost: 0,
      abilities: ability({
        type: "modify-stat",
        stat: "willpower",
        modifier: 2,
        duration: "this-turn",
        target: chosen,
      }),
    });
    const hurt = createMockAction({
      id: "coco-scrooge-hurt",
      name: "Hurt",
      cost: 0,
      abilities: ability({ type: "deal-damage", amount: 2, target: chosen }),
    });
    const game = threePlayers({
      coconut: scrooge,
      hand: [bless, hurt],
      play: [hostWith(down(1))],
    });
    const [hostId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [under] = game.getCardsUnder(hostId!);
    expect(game.asPlayerOne().playCard(bless, { targets: [hostId!] })).toBeSuccessfulCommand();
    expect(game.asPlayerOne().playCard(hurt, { targets: [hostId!] })).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("play", PLAYER_ONE)).toEqual([hostId!]);

    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(pendingChooser(game)).toBe(PLAYER_ONE);
    expect(game.getBoard("authoritative").turnPlayer).toBe(PLAYER_ONE);
    expect(cards(game, "hand", PLAYER_TWO)).toHaveLength(0);
    expect(game.asPlayerOne().resolveNextPending({ targets: [under!] })).toBeSuccessfulCommand();
    expect(cards(game, "hand", PLAYER_ONE)).toEqual([under!]);
    expect(game.getBoard("authoritative").turnPlayer).toBe(PLAYER_TWO);
    expect(cards(game, "hand", PLAYER_TWO)).toHaveLength(1);
    expect(discardedThisTurn(game, PLAYER_ONE)).toBe(0);
  });

  it("a banish while a challenge is declared: the choice comes before the damage", () => {
    const bully = createMockCharacter({
      id: "coco-scrooge-bully",
      name: "Bully",
      cost: 3,
      strength: 3,
      willpower: 9,
      abilities: [
        {
          id: "coco-scrooge-bully-1",
          type: "triggered",
          trigger: { event: "challenge", on: "SELF", timing: "whenever" },
          effect: {
            type: "banish",
            target: {
              selector: "chosen",
              count: 1,
              owner: "you",
              zones: ["play"],
              cardTypes: ["character"],
            },
          },
        } as never,
      ],
    });
    const game = threePlayers(
      { coconut: scrooge, play: [{ card: bully, isDrying: false }, hostWith(down(1))] },
      { play: [{ card: wall, isDrying: false, exerted: true }] },
    );
    const [bullyId, hostId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [wallId] = game.getCardInstanceIdsInZone("play", PLAYER_TWO);
    const [under] = game.getCardsUnder(hostId!);
    expect(game.asPlayerOne().challenge(bullyId!, wallId!)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().resolveNextBag({ targets: [hostId!] })).toBeSuccessfulCommand();
    expect(pendingChooser(game)).toBe(PLAYER_ONE);
    expect(game.asServer().getDamage(wallId!)).toBe(0);
    expect(game.asPlayerOne().resolveNextPending({ targets: [under!] })).toBeSuccessfulCommand();
    expect(cards(game, "hand", PLAYER_ONE)).toEqual([under!]);
    expect(game.asServer().getDamage(wallId!)).toBe(3);
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  });

  it("the player who is asked during a challenge leaves: the challenge goes on at once", () => {
    const bully = createMockCharacter({
      id: "coco-scrooge-bully-any",
      name: "Bully",
      cost: 3,
      strength: 3,
      willpower: 9,
      abilities: [
        {
          id: "coco-scrooge-bully-any-1",
          type: "triggered",
          trigger: { event: "challenge", on: "SELF", timing: "whenever" },
          effect: {
            type: "banish",
            target: {
              selector: "chosen",
              count: 1,
              owner: "any",
              zones: ["play"],
              cardTypes: ["character"],
            },
          },
        } as never,
      ],
    });
    const game = threePlayers(
      { coconut: scrooge, play: [{ card: bully, isDrying: false }] },
      { play: [hostWith(down(1))] },
      { play: [{ card: wall, isDrying: false, exerted: true }] },
    );
    const [bullyId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [hostId] = game.getCardInstanceIdsInZone("play", PLAYER_TWO);
    const [wallId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().challenge(bullyId!, wallId!)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().resolveNextBag({ targets: [hostId!] })).toBeSuccessfulCommand();
    expect(pendingChooser(game)).toBe(PLAYER_TWO);

    expect(game.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
    expect(pendingChooser(game)).toBeUndefined();
    expect(game.getAuthoritativeState().G.challengeState).toBeUndefined();
    expect(game.asServer().getDamage(wallId!)).toBe(3);
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  });

  it("the challenged player's trigger banished the card: the turn player can go on after the leave", () => {
    const guard = createMockCharacter({
      id: "coco-scrooge-guard",
      name: "Guard",
      cost: 3,
      strength: 1,
      willpower: 9,
      abilities: [
        {
          id: "coco-scrooge-guard-1",
          type: "triggered",
          trigger: { event: "challenged", on: "SELF", timing: "whenever" },
          effect: {
            type: "banish",
            target: {
              selector: "chosen",
              count: 1,
              owner: "any",
              zones: ["play"],
              cardTypes: ["character"],
            },
          },
        } as never,
      ],
    });
    const game = threePlayers(
      { coconut: scrooge, play: [{ card: wall, isDrying: false }] },
      { play: [hostWith(down(1))] },
      { play: [{ card: guard, isDrying: false, exerted: true }] },
    );
    const [wallId] = game.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const [hostId] = game.getCardInstanceIdsInZone("play", PLAYER_TWO);
    const [guardId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().challenge(wallId!, guardId!)).toBeSuccessfulCommand();
    expect(game.asLorcanaPlayer(P3).resolveNextBag({ targets: [hostId!] })).toBeSuccessfulCommand();
    expect(pendingChooser(game)).toBe(PLAYER_TWO);

    expect(game.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
    expect(game.asServer().getDamage(guardId!)).toBe(5);
    expect(game.getAuthoritativeState().ctx.priority.holder).toBe(PLAYER_ONE);
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  });

  it("without the Coconut, or after its player left, nobody is asked", () => {
    const without = threePlayers({ hand: [banishAll], play: [hostWith(down(1))] });
    expect(without.asPlayerOne().playCard(banishAll)).toBeSuccessfulCommand();
    expect(pendingChooser(without)).toBeUndefined();
    expect(cards(without, "hand", PLAYER_ONE)).toEqual([]);

    const left = threePlayers(
      { hand: [banishAll], play: [hostWith(down(1))] },
      { coconut: scrooge },
    );
    expect(left.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
    expect(left.asPlayerOne().playCard(banishAll)).toBeSuccessfulCommand();
    expect(pendingChooser(left)).toBeUndefined();
  });
});
