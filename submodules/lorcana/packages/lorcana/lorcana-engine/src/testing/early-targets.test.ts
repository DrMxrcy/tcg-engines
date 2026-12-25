// Plan 374: an answer can't choose cards the prompt did not ask for.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "./index";

const draw = { type: "draw", amount: 1, target: "CONTROLLER" };
const lore = { type: "gain-lore", amount: 1, target: "CONTROLLER" };
const banish = { type: "banish", target: "CHOSEN_CHARACTER" };
const filler = createMockCharacter({ id: "early-filler", name: "Filler", cost: 1 });
/** Gains 1 lore whenever it is chosen. */
const watcher = createMockCharacter({
  id: "early-watcher",
  name: "Watcher",
  cost: 2,
  abilities: [
    {
      id: "w",
      type: "triggered",
      trigger: { event: "be-chosen", on: "SELF", timing: "whenever" },
      effect: lore,
    },
  ] as never,
});

const start = (effect: object) => {
  const action = createMockAction({
    id: "early-action",
    name: "Action",
    cost: 1,
    abilities: [{ type: "action", effect }] as never,
  });
  const game = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [action], inkwell: 1, deck: [filler, filler, filler] },
    { play: [watcher], hand: [filler], deck: [filler, filler] },
  );
  expect(game.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
  return {
    game,
    inPlay: game.getCardInstanceIdsInZone("play", PLAYER_TWO)[0]!,
    hidden: game.getCardInstanceIdsInZone("deck", PLAYER_TWO)[0]!,
    top: game.getCardInstanceIdsInZone("deck", PLAYER_ONE).at(-1)!,
  };
};

const scry = {
  type: "scry",
  amount: 1,
  target: "CONTROLLER",
  destinations: [
    { zone: "deck-top", min: 0, max: 1 },
    { zone: "deck-bottom", min: 0, max: 1 },
  ],
};
const prompts: [string, object, (top: string) => object][] = [
  ["a mode without targets", { type: "choice", options: [draw, lore] }, () => ({ choiceIndex: 0 })],
  ["a look at cards", scry, (top) => ({ destinations: [{ zone: "deck-bottom", cards: [top] }] })],
  [
    "a card name",
    { type: "sequence", steps: [{ type: "name-a-card" }, draw] },
    () => ({ namedCard: "Filler" }),
  ],
];

describe("cards sent along with an answer that asks for none", () => {
  for (const [name, effect, answer] of prompts) {
    it(`are refused with ${name}`, () => {
      const { game, inPlay, hidden, top } = start(effect);
      for (const targets of [[inPlay], [hidden], ["unknown"], [PLAYER_TWO]]) {
        const refused = game.asPlayerOne().resolveNextPending({ ...answer(top), targets });
        expect(refused).toMatchObject({ success: false, errorCode: "INVALID_ACTION_TARGET" });
      }
      expect(game.asPlayerOne().resolveNextPending(answer(top))).toBeSuccessfulCommand();
      expect(game.getLore(PLAYER_TWO)).toBe(0);
    });
  }

  const discards = {
    type: "discard",
    amount: 1,
    chosen: true,
    target: "OPPONENT",
  };
  const unmet = {
    type: "conditional",
    condition: { type: "has-named-character", name: "Nobody", controller: "you" },
    then: banish,
  };
  for (const [name, mode] of [
    ["another player answers", discards],
    ["has an unmet condition", unmet],
  ] as const) {
    it(`are refused with a mode that ${name}`, () => {
      const { game, inPlay, hidden } = start({ type: "choice", options: [mode, draw] });
      const [inHand] = game.getCardInstanceIdsInZone("hand", PLAYER_TWO);
      const replies = [inPlay, hidden, inHand!, "unknown"].map((id) =>
        game.asPlayerOne().resolveNextPending({ choiceIndex: 0, targets: [id] }),
      );
      for (const reply of replies) {
        expect(reply).toMatchObject({ success: false, errorCode: "INVALID_ACTION_TARGET" });
      }
      expect(game.getLore(PLAYER_TWO)).toBe(0);
    });
  }

  it("are refused with a mode of a you-may effect", () => {
    const { game, inPlay, hidden } = start({
      type: "optional",
      chooser: "CONTROLLER",
      effect: { type: "choice", options: [draw, banish] },
    });
    const pick = (choiceIndex: number, target: string) =>
      game
        .asPlayerOne()
        .resolveNextPending({ resolveOptional: true, choiceIndex, targets: [target] });
    for (const target of [inPlay, hidden, "unknown"]) {
      expect(pick(0, target)).toMatchObject({ errorCode: "INVALID_ACTION_TARGET" });
    }
    expect(game.getLore(PLAYER_TWO)).toBe(0);
    expect(pick(1, inPlay)).toBeSuccessfulCommand();
  });

  it("are refused while the action is played", () => {
    const modal = createMockAction({
      id: "early-modal",
      name: "Modal",
      cost: 0,
      abilities: [{ type: "action", effect: { type: "choice", options: [draw, banish] } }] as never,
    });
    const may = createMockAction({
      id: "early-may",
      name: "May",
      cost: 0,
      abilities: [
        { type: "action", effect: { type: "optional", chooser: "CONTROLLER", effect: banish } },
      ] as never,
    });
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [modal, may], deck: 2 },
      { play: [watcher], deck: 2 },
    );
    const targets = game.getCardInstanceIdsInZone("play", PLAYER_TWO);
    const one = game.asPlayerOne();
    const refusal = { success: false, errorCode: "INVALID_ACTION_TARGET" };
    expect(one.playCard(modal, { choiceIndex: 0, targets })).toMatchObject(refusal);
    expect(one.playCard(may, { resolveOptional: false, targets })).toBeSuccessfulCommand();
    expect(game.getLore(PLAYER_TWO)).toBe(0);
    expect(one.playCard(modal, { choiceIndex: 1, targets })).toBeSuccessfulCommand();
  });

  it("are refused while a trigger is resolved", () => {
    const entering = createMockCharacter({
      id: "early-entering",
      name: "Entering",
      cost: 1,
      abilities: [
        {
          id: "e",
          type: "triggered",
          trigger: { event: "play", on: "SELF", timing: "when" },
          effect: { type: "choice", options: [draw, banish] },
        },
      ] as never,
    });
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [entering], inkwell: 1, deck: 2 },
      { play: [watcher], deck: 2 },
    );
    const targets = game.getCardInstanceIdsInZone("play", PLAYER_TWO);
    const one = game.asPlayerOne();
    expect(one.playCard(entering)).toBeSuccessfulCommand();
    const [bag] = one.getBagEffects();
    expect(one.resolveBag(bag!.id, { choiceIndex: 0, targets })).toMatchObject({
      success: false,
      errorCode: "INVALID_ACTION_TARGET",
    });
    expect(game.getLore(PLAYER_TWO)).toBe(0);
    expect(one.resolveBag(bag!.id, { choiceIndex: 1, targets })).toBeSuccessfulCommand();
  });

  const discardOrBanish = {
    type: "choice",
    options: [{ type: "discard", amount: 1, target: "EACH_OPPONENT", chosen: true }, banish],
  };
  const wrapped: [string, object, object][] = [
    [
      "has a price",
      { type: "optional", effect: { type: "pay-cost", cost: { ink: 1 }, effect: discardOrBanish } },
      { resolveOptional: true, choiceIndex: 0 },
    ],
    [
      "depends on a condition",
      {
        type: "conditional",
        condition: {
          type: "resource-count",
          what: "cards-in-hand",
          controller: "you",
          comparison: "greater-or-equal",
          value: 9,
        },
        then: draw,
        else: discardOrBanish,
      },
      { choiceIndex: 0 },
    ],
    ["the opponent makes", { ...discardOrBanish, chooser: "OPPONENT" }, { choiceIndex: 1 }],
    [
      "each opponent makes",
      { type: "for-each-opponent", effect: { ...discardOrBanish, chooser: "OPPONENT" } },
      { choiceIndex: 1 },
    ],
    [
      "a chosen opponent makes",
      {
        type: "for-each-opponent",
        chosen: true,
        effect: { ...discardOrBanish, chooser: "OPPONENT" },
      },
      { choiceIndex: 1 },
    ],
  ];
  for (const [name, effect, answer] of wrapped) {
    it(`are refused with a choice that ${name}, in an action and in a trigger`, () => {
      const action = createMockAction({
        id: "early-wrapped",
        name: "Wrapped",
        cost: 1,
        abilities: [{ type: "action", effect }] as never,
      });
      const entering = createMockCharacter({
        id: "early-wrapped-entering",
        name: "Wrapped Entering",
        cost: 1,
        abilities: [
          {
            id: "e",
            type: "triggered",
            trigger: { event: "play", on: "SELF", timing: "when" },
            effect,
          },
        ] as never,
      });
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [action, entering], inkwell: 3, deck: 2 },
        { play: [watcher], hand: [filler], deck: 2 },
      );
      const one = game.asPlayerOne();
      const inHand = game.getCardInstanceIdsInZone("hand", PLAYER_TWO);
      const inPlay = game.getCardInstanceIdsInZone("play", PLAYER_TWO);
      const refusal = { success: false, errorCode: "INVALID_ACTION_TARGET" };
      const cards = name.endsWith("makes") ? [inHand, inPlay] : [inHand];
      for (const targets of cards) {
        expect(one.playCard(action, { ...answer, targets })).toMatchObject({ success: false });
      }
      expect(one.playCard(entering)).toBeSuccessfulCommand();
      const [bag] = one.getBagEffects();
      // A choice of the opponent is put to them without an answer of the controller.
      const asked = game.asServer().getState().G.pendingEffects[0]?.chooserId;
      expect(asked).toBe(bag ? undefined : (PLAYER_TWO as never));
      for (const targets of bag ? cards : []) {
        expect(one.resolveBag(bag!.id, { ...answer, targets })).toMatchObject(refusal);
      }
      expect(game.getLore(PLAYER_TWO)).toBe(0);
    });
  }

  it("tell nothing about the hand of an opponent who discards", () => {
    const effect = {
      type: "discard",
      amount: 1,
      chosen: true,
      from: "hand",
      target: "EACH_OPPONENT",
    };
    for (const wrap of [effect, { type: "optional", effect }]) {
      const action = createMockAction({
        id: "early-chill",
        name: "Chill",
        cost: 1,
        abilities: [{ type: "action", effect: wrap }] as never,
      });
      const entering = createMockCharacter({
        id: "early-chill-entering",
        name: "Chill Entering",
        cost: 1,
        abilities: [
          {
            id: "e",
            type: "triggered",
            trigger: { event: "play", on: "SELF", timing: "when" },
            effect: wrap,
          },
        ] as never,
      });
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [action, entering], inkwell: 3, deck: 2 },
        { hand: [filler, filler], inkwell: 1, deck: 2 },
      );
      const one = game.asPlayerOne();
      const guesses = [
        game.getCardInstanceIdsInZone("hand", PLAYER_TWO)[0]!,
        game.getCardInstanceIdsInZone("deck", PLAYER_TWO)[0]!,
        game.getCardInstanceIdsInZone("inkwell", PLAYER_TWO)[0]!,
        "unknown",
      ];
      const answer = wrap === effect ? {} : { resolveOptional: true };
      const replies = (send: (targets: string[]) => object) =>
        guesses.map((guess) => {
          const { success, error, errorCode } = send([guess]) as Record<string, unknown>;
          return { success, error, errorCode };
        });
      const expected = guesses.map(() => ({
        success: false,
        error: expect.any(String),
        errorCode: "INVALID_ACTION_TARGET",
      }));
      const played = replies((targets) => one.playCard(action, { ...answer, targets } as never));
      expect(played).toEqual(expected);
      expect(new Set(played.map(({ error }) => error)).size).toBe(1);
      expect(one.playCard(entering)).toBeSuccessfulCommand();
      const [bag] = one.getBagEffects();
      if (bag) {
        const resolved = replies((targets) => one.resolveBag(bag.id, { ...answer, targets }));
        expect(resolved).toEqual(expected);
        expect(new Set(resolved.map(({ error }) => error)).size).toBe(1);
      }
    }
  });

  for (const seats of [2, 3]) {
    it(`get the same refusal in every hidden zone of ${seats} players`, () => {
      const action = createMockAction({
        id: "early-guess",
        name: "Guess",
        cost: 1,
        abilities: [
          {
            type: "action",
            effect: {
              type: "discard",
              amount: 1,
              chosen: true,
              from: "hand",
              target: "EACH_OPPONENT",
            },
          },
        ] as never,
      });
      const hidden = { hand: [filler, filler], inkwell: 1, deck: 2 };
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [action], inkwell: 1, deck: 2 },
        hidden,
        seats === 3 ? { additionalPlayers: { player_three: hidden } } : {},
      );
      const server = game.asServer();
      const cardId = game.getCardInstanceIdsInZone("hand", PLAYER_ONE)[0]!;
      const others = seats === 3 ? [PLAYER_TWO, "player_three"] : [PLAYER_TWO];
      const guesses = [
        ...others.flatMap((player) =>
          (["hand", "deck", "inkwell"] as const).map(
            (zone) => game.getCardInstanceIdsInZone(zone, player)[0]!,
          ),
        ),
        game.getCardInstanceIdsInZone("deck", PLAYER_ONE)[0]!,
      ];
      const replies = guesses.map((guess) => {
        const input = { cardId, cost: "standard", targets: [guess] };
        const reply = server.dispatch("playCard", PLAYER_ONE as never, input as never, {
          sentByPlayer: true,
        });
        return { ...reply };
      });
      for (const reply of replies) {
        expect(reply).toMatchObject({ success: false });
        expect(reply).toEqual(replies[0]!);
      }
      expect(game.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      expect(server.getState().G.pendingEffects[0]?.chooserId).toBe(PLAYER_TWO as never);
    });
  }

  for (const seats of [2, 3]) {
    it(`leave what each opponent may discard to them with ${seats} players`, () => {
      const action = createMockAction({
        id: "early-may-discard",
        name: "May Discard",
        cost: 1,
        abilities: [
          {
            type: "action",
            effect: {
              type: "for-each-opponent",
              effect: {
                type: "sequence",
                steps: [
                  {
                    type: "optional",
                    chooser: "OPPONENT",
                    effect: { type: "discard", amount: 1, chosen: true, target: "OPPONENT" },
                  },
                  { type: "conditional", condition: { type: "if-you-do" }, else: lore },
                ],
              },
            },
          },
        ] as never,
      });
      const other = { hand: [filler, filler], deck: 2 };
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [action], inkwell: 1, deck: 2 },
        other,
        seats === 3 ? { additionalPlayers: { player_three: other } } : {},
      );
      const server = game.asServer();
      const hand = game.getCardInstanceIdsInZone("hand", PLAYER_TWO);
      const offers = server
        .enumerateAutomatedActionsForCurrentActor()
        .candidates.filter((offer) => offer.family === "playCard");
      expect(offers.length).toBeGreaterThan(0);
      expect(
        offers.filter((offer) => hand.some((id) => JSON.stringify(offer).includes(id))),
      ).toEqual([]);
      expect(
        game.asPlayerOne().playCard(action, { targets: [hand[1]!] }),
      ).not.toBeSuccessfulCommand();
      expect(game.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      expect(
        game.asPlayerTwo().resolveNextPending({ resolveOptional: true, targets: [hand[0]!] }),
      ).toBeSuccessfulCommand();
      expect(game.getCardInstanceIdsInZone("discard", PLAYER_TWO)).toEqual([hand[0]!]);
    });
  }

  it("are not chosen when the player declines", () => {
    const { game, inPlay } = start({ type: "optional", chooser: "CONTROLLER", effect: banish });
    const declined = { resolveOptional: false, targets: [inPlay] };
    expect(game.asPlayerOne().resolveNextPending(declined)).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("play", PLAYER_TWO)).toEqual([inPlay]);
    expect(game.getLore(PLAYER_TWO)).toBe(0);
  });

  it("are not used next to the checked selections of an ability", () => {
    const mover = createMockCharacter({
      id: "early-mover",
      name: "Mover",
      cost: 2,
      willpower: 5,
      abilities: [
        {
          id: "m",
          type: "activated",
          cost: { exert: true },
          effect: {
            type: "move-damage",
            amount: 1,
            from: "CHOSEN_OPPOSING_CHARACTER",
            to: "CHOSEN_CHARACTER_OF_YOURS",
          },
        },
      ] as never,
    });
    const warded = createMockCharacter({
      id: "early-warded",
      name: "Warded",
      cost: 2,
      willpower: 5,
      abilities: [{ id: "k", type: "keyword", keyword: "Ward" }] as never,
    });
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [mover], deck: 1 },
      {
        play: [
          { card: warded, damage: 1 },
          { card: watcher, damage: 1 },
        ],
        deck: 1,
      },
    );
    const own = game.findCardInstanceId(mover, "play", PLAYER_ONE);
    const safe = game.findCardInstanceId(warded, "play", PLAYER_TWO);
    const plain = game.findCardInstanceId(watcher, "play", PLAYER_TWO);
    expect(
      game.executeMoveForView("playerOne", "activateAbility", {
        args: {
          cardId: own,
          abilityIndex: 0,
          effectSelections: { effectSlotCardIds: [plain, own] },
          targets: { kind: "move-damage", from: [safe], to: [own] },
        },
      }),
    ).toMatchObject({ success: true });
    expect(game.asPlayerTwo().getDamage(safe)).toBe(1);
    expect(game.asPlayerOne().getDamage(own)).toBe(1);
  });

  it("may be the legal targets of the chosen mode", () => {
    const { game, inPlay, hidden } = start({ type: "choice", options: [draw, banish] });
    const pick = (targets: string[]) =>
      game.asPlayerOne().resolveNextPending({ choiceIndex: 1, targets });
    expect(pick([hidden])).not.toBeSuccessfulCommand();
    expect(pick([inPlay, hidden])).not.toBeSuccessfulCommand();
    expect(pick([inPlay])).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("play", PLAYER_TWO)).toEqual([]);
  });
});
