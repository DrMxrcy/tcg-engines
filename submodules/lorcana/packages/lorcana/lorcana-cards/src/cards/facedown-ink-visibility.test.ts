// Plans 284 and 285. Nobody can look at a card in an inkwell or facedown under another
// card, not even its owner (CR 7.5.4, 8.4.2), and nobody can look at a deck (CR 7.2.2).
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { letItGo } from "./001/actions/163-let-it-go";
import { oneJumpAhead } from "./001/actions/164-one-jump-ahead";
import { theFatesOnlyOneEye } from "./004/characters/089-the-fates-only-one-eye";
import { kuzcoTemporaryWhale } from "./007/characters/045-kuzco-temporary-whale";
import { trainingStaff } from "./007/items/204-training-staff";
import { cheshireCatInexplicable } from "./010/characters/060-cheshire-cat-inexplicable";
import { visitingChristmasPast } from "./011/actions/162-visiting-christmas-past";
import { jiminyCricketGhostOfChristmasPast } from "./011/characters/146-jiminy-cricket-ghost-of-christmas-past";

const secret = createMockCharacter({ id: "facedown-ink-secret", name: "Secret", cost: 1 });

type TestEngine = LorcanaMultiplayerTestEngine;
type Viewer = Parameters<
  ReturnType<ReturnType<TestEngine["getServerEngine"]>["getRuntime"]>["getFilteredView"]
>[0];

const idle = createMockAction({
  id: "facedown-ink-idle",
  name: "Idle",
  cost: 0,
  abilities: [
    { type: "action", text: "Gain 1 lore.", effect: { type: "gain-lore", amount: 1 } },
  ] as never,
});
const IDLES = [idle, idle, idle, idle, idle];
/** A revealed card stays visible for four more moves. */
const closeReveals = (g: TestEngine) => {
  for (const action of IDLES) expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
};

const VIEWERS: Viewer[] = [
  { role: "player", playerID: PLAYER_ONE },
  { role: "player", playerID: PLAYER_TWO },
  { role: "spectator" },
];

const boardFor = (g: TestEngine, viewer: Viewer) =>
  g
    .getServerEngine()
    .getRuntime()
    .getProjectedBoardView(viewer, { serverTimestamp: 0 }) as unknown as ReturnType<
    TestEngine["getBoard"]
  >;
const viewFor = (g: TestEngine, viewer: Viewer) =>
  g.getServerEngine().getRuntime().getFilteredView(viewer);

describe("cards nobody can look at", () => {
  it("a card put into the inkwell from the deck is named to no viewer", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [oneJumpAhead], inkwell: oneJumpAhead.cost, deck: [secret] },
      { deck: 1 },
    );
    const [inkedId] = g.getCardInstanceIdsInZone("deck", PLAYER_ONE);
    expect(g.asPlayerOne().playCard(oneJumpAhead)).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("inkwell", PLAYER_ONE)).toContain(inkedId!);

    for (const viewer of VIEWERS) {
      expect(JSON.stringify(viewFor(g, viewer))).not.toContain(`"${inkedId}"`);
      // "Cards you've put into your inkwell this turn" can still be counted for its owner.
      const { G, ctx } = viewFor(g, viewer);
      const [countedId, ...others] = G.turnMetadata.cardsPutIntoInkwellThisTurn;
      expect(others).toEqual([]);
      expect(ctx.zones.private?.cardIndex[countedId!]).toMatchObject({ ownerID: PLAYER_ONE });
      expect(JSON.stringify(boardFor(g, viewer))).not.toContain(secret.id);
    }
    // Its owner never saw it either.
    for (const viewer of VIEWERS) {
      const board = boardFor(g, viewer);
      expect(JSON.stringify(board)).not.toContain(`"${inkedId}"`);
    }
    for (const viewer of VIEWERS.slice(1)) {
      const board = boardFor(g, viewer);
      const slots = board.players[PLAYER_ONE]!.inkwell;
      expect(slots).toEqual(
        slots.map((_, index) => `hidden:inkwell:${PLAYER_ONE}:${index}`) as typeof slots,
      );
      // Which ink is exerted stays public.
      expect(slots.map((id) => board.cards[id]?.exerted)).toContain(true);
    }
  });

  it("a player finds the ink they saw on their board, and all of it once the game is over", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [oneJumpAhead, secret], inkwell: oneJumpAhead.cost, deck: [secret, secret] },
      { deck: 1 },
    );
    const [handId] = g.getCardInstanceIdsInZone("hand", PLAYER_ONE).slice(-1);
    expect(g.asPlayerOne().ink(handId!)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().playCard(oneJumpAhead)).toBeSuccessfulCommand();
    const blindId = g.getCardInstanceIdsInZone("inkwell", PLAYER_ONE).at(-1)!;

    const during = boardFor(g, VIEWERS[0]!).players[PLAYER_ONE]!.inkwell;
    expect(during).toContain(handId!);
    expect(during).not.toContain(blindId);

    expect(g.asPlayerOne().concede(PLAYER_ONE)).toBeSuccessfulCommand();
    expect(boardFor(g, VIEWERS[0]!).players[PLAYER_ONE]!.inkwell).toContain(blindId);
  });

  it("a card revealed on its way into the inkwell is known to its owner, whatever it was before", () => {
    const effects = {
      back: { type: "return-random-from-inkwell", count: 9 },
      top: {
        type: "put-on-top",
        target: {
          selector: "chosen",
          count: 1,
          owner: "you",
          zones: ["hand"],
          cardTypes: ["character"],
        },
      },
      route: {
        type: "reveal-and-route",
        target: "CONTROLLER",
        routes: [],
        fallback: { zone: "inkwell" },
      },
    };
    const [back, top, route] = Object.entries(effects).map(([name, effect]) =>
      createMockAction({
        id: `facedown-ink-${name}`,
        name,
        cost: 0,
        abilities: [{ type: "action", text: name, effect }] as never,
      }),
    );
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [oneJumpAhead, back!, top!, route!, ...IDLES],
        inkwell: oneJumpAhead.cost,
        deck: [secret],
      },
      { deck: 1 },
    );
    const [secretId] = g.getCardInstanceIdsInZone("deck", PLAYER_ONE);
    const ownInk = () => boardFor(g, VIEWERS[0]!).players[PLAYER_ONE]!.inkwell;
    expect(g.asPlayerOne().playCard(oneJumpAhead)).toBeSuccessfulCommand();
    expect(ownInk()).not.toContain(secretId!);

    expect(g.asPlayerOne().playCard(back!)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().playCard(top!, { targets: [secretId!] })).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toEqual([secretId!]);
    expect(g.asPlayerOne().playCard(route!)).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("inkwell", PLAYER_ONE)).toEqual([secretId!]);
    expect(ownInk()).toContain(secretId!);
    // Also once the reveal is over (plan 349).
    closeReveals(g);
    expect(ownInk()).toContain(secretId!);
  });

  // Plan 349
  for (const visibility of ["owner", "all"]) {
    it(`ink shown by a card stays known to its owner only (shown to ${visibility})`, () => {
      const look = createMockAction({
        id: "facedown-ink-look",
        name: "Look",
        cost: 0,
        abilities: [
          {
            type: "action",
            text: "Look at the cards in your inkwell.",
            effect: {
              type: "reveal-inkwell",
              target: "CONTROLLER",
              ...(visibility === "all" ? { visibility } : {}),
            },
          },
        ] as never,
      });
      const g = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [oneJumpAhead, look, ...IDLES], inkwell: oneJumpAhead.cost, deck: [secret] },
        { deck: 1 },
      );
      const [secretId] = g.getCardInstanceIdsInZone("deck", PLAYER_ONE);
      const seenBy = () =>
        VIEWERS.map((viewer) =>
          boardFor(g, viewer).players[PLAYER_ONE]!.inkwell.includes(secretId!),
        );
      expect(g.asPlayerOne().playCard(oneJumpAhead)).toBeSuccessfulCommand();
      expect(seenBy()).toEqual([false, false, false]);
      expect(g.asPlayerOne().playCard(look)).toBeSuccessfulCommand();
      closeReveals(g);
      expect(seenBy()).toEqual([true, false, false]);
    });
  }

  it("a lasting effect does not name its source once that is back in a hidden zone", () => {
    const shuffleItem = createMockAction({
      id: "facedown-ink-shuffle-item",
      name: "Shuffle Item",
      cost: 0,
      abilities: [
        {
          type: "action",
          text: "Shuffle chosen item into its player's deck.",
          effect: {
            type: "shuffle-into-deck",
            target: {
              selector: "chosen",
              count: 1,
              owner: "any",
              zones: ["play"],
              cardTypes: ["item"],
            },
          },
        },
      ],
    });
    const cases = [
      { hand: [secret], zone: "hand", hiddenFrom: VIEWERS.slice(1) },
      { hand: [shuffleItem], zone: "deck", hiddenFrom: VIEWERS },
    ] as const;
    // An ability granted for the turn names the card that granted it.
    const grantItem = createMockItem({
      id: "facedown-ink-grant-item",
      name: "Grant Item",
      cost: 0,
      abilities: [
        {
          type: "activated",
          cost: { exert: true },
          text: "Chosen character gains an ability this turn.",
          effect: {
            type: "grant-ability",
            duration: "this-turn",
            ability: {
              type: "activated",
              name: "GRANTED",
              text: "Gain 1 lore.",
              cost: { exert: true },
              effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
            } as never,
            target: {
              selector: "chosen",
              count: 1,
              owner: "you",
              zones: ["play"],
              cardTypes: ["character"],
            },
          },
        },
      ],
    });
    {
      const g = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: secret, isDrying: false }, grantItem], hand: [shuffleItem], deck: 5 },
        { deck: 1 },
      );
      const secretId = g.findCardInstanceId(secret, "play", PLAYER_ONE);
      const itemId = g.findCardInstanceId(grantItem, "play", PLAYER_ONE);
      expect(
        g.asPlayerOne().activateAbility(grantItem, { targets: [secret] }),
      ).toBeSuccessfulCommand();
      expect(
        g.asPlayerOne().playCard(shuffleItem, { targets: [grantItem] }),
      ).toBeSuccessfulCommand();
      for (const viewer of VIEWERS) {
        const board = boardFor(g, viewer);
        expect(board.cards[secretId]!.grantedAbilityTextEntries).toHaveLength(1);
        expect(JSON.stringify(board)).not.toContain(`"${itemId}"`);
        expect(JSON.stringify(viewFor(g, viewer))).not.toContain(`"${itemId}"`);
      }
    }
    for (const { hand, zone, hiddenFrom } of cases) {
      const g = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: kuzcoTemporaryWhale, isDrying: false }, trainingStaff],
          hand: [...hand],
          inkwell: 5,
          deck: 5,
        },
        { deck: 1 },
      );
      const kuzcoId = g.findCardInstanceId(kuzcoTemporaryWhale, "play", PLAYER_ONE);
      const staffId = g.findCardInstanceId(trainingStaff, "play", PLAYER_ONE);
      expect(
        g.asPlayerOne().activateAbility(trainingStaff, { targets: [kuzcoTemporaryWhale] }),
      ).toBeSuccessfulCommand();
      if (zone === "hand") {
        expect(g.asPlayerOne().ink(secret)).toBeSuccessfulCommand();
        expect(
          g.asPlayerOne().resolvePendingByCard(kuzcoTemporaryWhale, {
            resolveOptional: true,
            targets: [trainingStaff],
          }),
        ).toBeSuccessfulCommand();
      } else {
        expect(
          g.asPlayerOne().playCard(shuffleItem, { targets: [trainingStaff] }),
        ).toBeSuccessfulCommand();
      }
      expect(g.getCardInstanceIdsInZone(zone, PLAYER_ONE)).toContain(staffId);

      for (const viewer of hiddenFrom) {
        const board = boardFor(g, viewer);
        expect(board.cards[kuzcoId]!.keywords).toContain("Challenger");
        expect(board.activeEffects.map((effect) => effect.targetCardId)).toContain(kuzcoId);
        expect(JSON.stringify(board)).not.toContain(`"${staffId}"`);
        expect(JSON.stringify(viewFor(g, viewer))).not.toContain(`"${staffId}"`);
      }
    }
  });

  it("a Boost card is named to no viewer, and its place is kept", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: jiminyCricketGhostOfChristmasPast, isDrying: false }],
        inkwell: 10,
        deck: [secret],
      },
      { deck: 1 },
    );
    const parentId = g.findCardInstanceId(jiminyCricketGhostOfChristmasPast, "play", PLAYER_ONE);
    expect(
      g.asPlayerOne().activateAbility(jiminyCricketGhostOfChristmasPast, { ability: "Boost" }),
    ).toBeSuccessfulCommand();
    const [underId] = g.getCardInstanceIdsInZone("limbo", PLAYER_ONE);

    for (const viewer of VIEWERS) {
      expect(JSON.stringify(viewFor(g, viewer))).not.toContain(`"${underId}"`);
      expect(viewFor(g, viewer).G.turnMetadata.cardsUnderThisTurn?.[parentId]).toHaveLength(1);
      const board = boardFor(g, viewer);
      expect(JSON.stringify(board)).not.toContain(`"${underId}"`);
      const [slot, ...others] = board.cards[parentId]!.cardsUnder!;
      expect(others).toEqual([]);
      expect(board.cards[slot!]).toMatchObject({ zone: "limbo", hidden: true });
    }
  });

  it("a waiting Boost trigger does not name the card to its owner", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: cheshireCatInexplicable, isDrying: false, damage: 1 }],
        inkwell: 10,
        deck: [secret],
      },
      { play: [secret], deck: 1 },
    );
    expect(
      g.asPlayerOne().activateAbility(cheshireCatInexplicable, { ability: "Boost" }),
    ).toBeSuccessfulCommand();
    const [underId] = g.getCardInstanceIdsInZone("limbo", PLAYER_ONE);
    expect(g.asPlayerOne().getBagCount()).toBe(1);

    for (const viewer of VIEWERS) {
      expect(JSON.stringify(boardFor(g, viewer))).not.toContain(`"${underId}"`);
    }
  });

  it("the chooser can tell which offered facedown card is under which character", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: jiminyCricketGhostOfChristmasPast, isDrying: false }],
        hand: [visitingChristmasPast],
        inkwell: 10,
        deck: [secret],
      },
      { deck: 1 },
    );
    const parentId = g.findCardInstanceId(jiminyCricketGhostOfChristmasPast, "play", PLAYER_ONE);
    expect(
      g.asPlayerOne().activateAbility(jiminyCricketGhostOfChristmasPast, { ability: "Boost" }),
    ).toBeSuccessfulCommand();
    const [underId] = g.getCardInstanceIdsInZone("limbo", PLAYER_ONE);
    expect(g.asPlayerOne().playCard(visitingChristmasPast)).toBeSuccessfulCommand();

    const [chooser, ...others] = VIEWERS;
    const board = boardFor(g, chooser!);
    expect(board.cards[parentId]!.cardsUnder).toEqual([underId!]);
    expect(board.cards[underId!]).toMatchObject({ zone: "limbo", hidden: true });
    expect(JSON.stringify(board)).not.toContain(secret.id);
    for (const viewer of others) {
      expect(JSON.stringify(boardFor(g, viewer))).not.toContain(`"${underId}"`);
    }
  });

  it("a player's own view still counts the card they inked after its reveal has ended", () => {
    const free = createMockCharacter({ id: "facedown-ink-free", name: "Free", cost: 0 });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [secret, free, free, free, free, free], deck: 1 },
      { deck: 1 },
    );
    expect(g.asPlayerOne().ink(secret)).toBeSuccessfulCommand();
    for (const cardId of g.getCardInstanceIdsInZone("hand", PLAYER_ONE)) {
      expect(g.asPlayerOne().playCard(cardId)).toBeSuccessfulCommand();
    }

    for (const viewer of VIEWERS) {
      expect(viewFor(g, viewer).G.turnMetadata.inkedThisTurn).toHaveLength(1);
    }
  });

  it("a card played this turn stays counted once it is facedown in the inkwell", () => {
    const free = createMockCharacter({ id: "facedown-ink-free", name: "Free", cost: 0 });
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [secret, letItGo, free, free, free, free, free, free], inkwell: 9, deck: 1 },
      { deck: 1 },
    );
    expect(g.asPlayerOne().playCard(secret)).toBeSuccessfulCommand();
    const [secretId] = g.getCardInstanceIdsInZone("play", PLAYER_ONE);
    expect(g.asPlayerOne().playCard(letItGo, { targets: [secret] })).toBeSuccessfulCommand();
    for (const cardId of g.getCardInstanceIdsInZone("hand", PLAYER_ONE)) {
      expect(g.asPlayerOne().playCard(cardId)).toBeSuccessfulCommand();
    }

    for (const viewer of VIEWERS) {
      const { cardsPlayedThisTurn } = viewFor(g, viewer).G.turnMetadata;
      expect(cardsPlayedThisTurn).toHaveLength(8);
      expect(cardsPlayedThisTurn).not.toContain(secretId!);
    }
  });

  it("an animation does not name the facedown card an action targets", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: jiminyCricketGhostOfChristmasPast, isDrying: false }],
        hand: [visitingChristmasPast],
        inkwell: 10,
        deck: [secret],
      },
      { deck: 1 },
    );
    expect(
      g.asPlayerOne().activateAbility(jiminyCricketGhostOfChristmasPast, { ability: "Boost" }),
    ).toBeSuccessfulCommand();
    const [underId] = g.getCardInstanceIdsInZone("limbo", PLAYER_ONE);
    expect(
      g.asPlayerOne().playCard(visitingChristmasPast, { targets: [underId!] }),
    ).toBeSuccessfulCommand();

    for (const player of [PLAYER_ONE, PLAYER_TWO]) {
      const update = g.getClientEngine(player)!.getLastPacketUpdate();
      expect(update).not.toBeNull();
      expect(JSON.stringify(update!.animations)).not.toContain(`"${underId}"`);
    }
  });

  it("a player is not told that an opponent is looking at which card of their deck", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [theFatesOnlyOneEye], inkwell: theFatesOnlyOneEye.cost, deck: 1 },
      { deck: [secret] },
    );
    const [topId] = g.getCardInstanceIdsInZone("deck", PLAYER_TWO);
    expect(g.asPlayerOne().playCard(theFatesOnlyOneEye)).toBeSuccessfulCommand();
    if (g.asPlayerOne().getBagCount() > 0) {
      const [bag] = g.asPlayerOne().getBagEffects();
      expect(g.asPlayerOne().resolveBag(bag!.id, {})).toBeSuccessfulCommand();
    }

    const [looker, ...others] = VIEWERS;
    expect(JSON.stringify(viewFor(g, looker!))).toContain(`"${topId}"`);
    for (const viewer of others) {
      expect(JSON.stringify(viewFor(g, viewer))).not.toContain(`"${topId}"`);
      expect(JSON.stringify(boardFor(g, viewer))).not.toContain(`"${topId}"`);
    }
  });
});
