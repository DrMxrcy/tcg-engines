import { describe, expect, it } from "bun:test";
import { chooseIsmctsMove } from "../index";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
  createMockItem,
  createMockLocation,
} from "../testing";
import { AUTOMATED_ACTION_STRATEGIES } from "./strategy-registry";

const base = createMockCharacter({ id: "bot-base", name: "Bot Hero", cost: 1 });
const otherBase = createMockCharacter({ id: "bot-base-2", name: "Bot Hero", cost: 1 });
const shifter = createMockCharacter({
  id: "bot-shifter",
  name: "Bot Hero",
  cost: 9,
  abilities: [
    { id: "bot-shift", type: "keyword", keyword: "Shift", cost: { ink: 2 }, text: "Shift 2" },
  ],
});
const strategies = AUTOMATED_ACTION_STRATEGIES.filter((option) => !option.testOnly);

// Plan 312
describe("the bot's Shift offers", () => {
  const shiftTargets = (engine: LorcanaMultiplayerTestEngine) =>
    engine
      .asPlayerOne()
      .enumerateAutomatedActions()
      .candidates.flatMap((candidate) =>
        candidate.family === "playCard" &&
        typeof candidate.cost === "object" &&
        candidate.cost.cost === "shift"
          ? [candidate.cost.shiftTarget]
          : [],
      );

  for (const [state, onBoard] of [
    ["a ready", { isDrying: false }],
    ["an exerted", { isDrying: false, exerted: true }],
    ["a drying", { isDrying: true }],
  ] as const) {
    it(`include ${state} character`, () => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [shifter],
        inkwell: 2,
        play: [{ card: base, ...onBoard }],
      });
      expect(shiftTargets(engine)).toEqual([engine.asPlayerOne().getCard(base).id]);
    });
  }

  it("put a ready character before an exerted one", () => {
    for (const { strategy } of strategies) {
      for (const readyFirst of [true, false]) {
        const engine = LorcanaMultiplayerTestEngine.createWithFixture({
          hand: [shifter],
          inkwell: 2,
          play: [
            { card: base, isDrying: false, exerted: !readyFirst },
            { card: otherBase, isDrying: false, exerted: readyFirst },
          ],
        });
        const ready = engine.asPlayerOne().getCard(readyFirst ? base : otherBase).id;
        const firstPlay = engine
          .asPlayerOne()
          .enumerateAutomatedActions({ strategy })
          .candidates.find((candidate) => candidate.family === "playCard");
        expect(firstPlay).toMatchObject({ cost: { shiftTarget: ready } });
      }
    }
  });
});

describe("the bot's ink drops", () => {
  const item = createMockItem({ id: "bot-item", name: "Bot Item", cost: 3 });
  for (const [ink, inkDrops, spent] of [
    [3, 2, undefined],
    [2, 2, 1],
    [1, 2, 2],
    [0, 2, "not offered"],
  ] as const) {
    it(`${ink} ink and ${inkDrops} drops for a card that costs 3: ${spent ?? "none"} spent`, () => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [item],
        inkwell: ink,
        inkDrops,
      });
      const player = engine.asPlayerOne();
      const play = player
        .enumerateAutomatedActions()
        .candidates.find((candidate) => candidate.family === "playCard");
      expect(play ? (play as { inkDrops?: number }).inkDrops : "not offered").toBe(spent);
      if (play) {
        expect(player.takeAutomatedAction().selectedCandidate).toMatchObject({
          family: "playCard",
        });
        expect(player.getCardZone(item)).toBe("play");
      }
    });
  }
});

// Plan 355
describe("the bot's move to a location", () => {
  const hero = createMockCharacter({ id: "bot-mover", name: "Bot Mover", cost: 1 });
  const place = createMockLocation({ id: "bot-place", name: "Bot Place", cost: 1, moveCost: 2 });
  for (const [ink, inkDrops, spent] of [
    [2, 1, undefined],
    [1, 1, 1],
    [0, 2, 2],
    [0, 1, "not offered"],
  ] as const) {
    it(`${ink} ink and ${inkDrops} drops for a move that costs 2: ${spent ?? "none"} spent`, () => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: hero, isDrying: false, exerted: true }, place],
        inkwell: ink,
        inkDrops,
        deck: 3,
      });
      const player = engine.asPlayerOne();
      const move = player
        .enumerateAutomatedActions()
        .candidates.find((candidate) => candidate.family === "moveCharacterToLocation");
      expect(move ? (move as { inkDrops?: number }).inkDrops : "not offered").toBe(spent);
    });
  }
});

// Plan 346
describe("the bot's choice of what to pay with", () => {
  const item = createMockItem({ id: "bot-pay-item", name: "Pay Item", cost: 1 });
  const payer = (cost: object) =>
    createMockCharacter({
      id: "bot-payer",
      name: "Bot Payer",
      cost: 1,
      abilities: [
        { id: "bot-pay", type: "activated", cost, effect: { type: "gain-lore", amount: 1 } },
      ] as never,
    });
  const activations = (engine: LorcanaMultiplayerTestEngine) =>
    engine
      .asPlayerOne()
      .enumerateAutomatedActions()
      .candidates.filter((candidate) => candidate.family === "activateAbility");

  it("offers each ready item for an exert cost", () => {
    const card = payer({ exertItems: 1 });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card, isDrying: true }, item, item, { card: item, exerted: true }],
      deck: 3,
    });
    const items = engine.getCardInstanceIdsInZone("play", PLAYER_ONE).slice(1, 3);
    expect(activations(engine).map((candidate) => (candidate as { costs?: object }).costs)).toEqual(
      items.map((id) => ({ exertItems: [id] })),
    );
    const { selectedCandidate } = engine.asPlayerOne().takeAutomatedAction();
    expect(selectedCandidate).toMatchObject({ family: "activateAbility" });
    expect(engine.getLore(PLAYER_ONE)).toBe(1);
  });

  it("offers the cards in hand for a reveal cost", () => {
    const card = payer({ exert: true, revealCards: 2 });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card, isDrying: false }],
      hand: [item, item, item],
      deck: 3,
    });
    expect(activations(engine)).toHaveLength(3);
  });

  it("finds the two cards with the same name in a hand of any size", () => {
    const card = payer({ exert: true, revealCards: 2, revealSameName: true });
    const twin = createMockItem({ id: "bot-twin", name: "Zz Twin", cost: 9 });
    const others = [1, 2, 3, 4, 5, 6, 7, 8].map((n) =>
      createMockItem({ id: `bot-other-${n}`, name: `Other ${n}`, cost: 9 }),
    );
    for (const size of [0, 5, 8]) {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card, isDrying: false }],
        hand: [...others.slice(0, size), twin, twin],
        deck: 3,
      });
      const twins = engine.getCardInstanceIdsInZone("hand", PLAYER_ONE).slice(size);
      const costs = { revealCards: twins };
      expect(
        activations(engine).map((candidate) => (candidate as { costs?: object }).costs),
      ).toEqual([costs]);
      expect(engine.asPlayerOne().activateAbility(card, { costs })).toBeSuccessfulCommand();
    }
    const many = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card, isDrying: false }],
      hand: Array(7).fill(twin),
      deck: 3,
    });
    expect(activations(many)).toHaveLength(16);
    expect(many.asPlayerOne().enumerateAutomatedActions().diagnostics).toContainEqual(
      expect.objectContaining({ kind: "overflow-skip", family: "activateAbility", cap: 16 }),
    );
    const without = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card, isDrying: false }],
      hand: others.slice(0, 3),
      deck: 3,
    });
    expect(activations(without)).toEqual([]);
  });

  // Plan 359
  it("offers the first cards of a pool above the search cap", () => {
    for (const cost of [{ discardCards: 1 }, { exert: true, revealCards: 1 }]) {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [{ card: payer(cost), isDrying: false }],
        hand: Array.from({ length: 10 }, () => item),
        deck: 3,
      });
      expect(activations(engine)).toHaveLength(8);
      expect(engine.asPlayerOne().enumerateAutomatedActions().diagnostics).toContainEqual(
        expect.objectContaining({ kind: "overflow-skip", family: "activateAbility", actual: 10 }),
      );
    }
  });

  // Plan 359, release review
  it("offers the one character that can pay an exert cost among more than the cap", () => {
    const card = payer({ exertCharacters: 1, exertCharactersClassification: "Prince" });
    const prince = createMockCharacter({
      id: "bot-prince",
      name: "Z Prince",
      cost: 1,
      classifications: ["Prince"],
    });
    const other = createMockCharacter({ id: "bot-commoner", name: "A Commoner", cost: 1 });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        { card, isDrying: false },
        ...Array.from({ length: 5 }, () => ({ card: other, isDrying: false })),
        ...Array.from({ length: 5 }, () => ({ card: prince, isDrying: false, exerted: true })),
        ...Array.from({ length: 5 }, () => ({ card: prince, isDrying: true })),
        { card: prince, isDrying: false },
      ],
      deck: 3,
    });
    const payment = engine.getCardInstanceIdsInZone("play", PLAYER_ONE).at(-1);
    expect(activations(engine).map((candidate) => (candidate as { costs?: object }).costs)).toEqual(
      [{ exertCharacters: [payment] }],
    );
  });

  it("offers a Duo Shift onto one character of each name", () => {
    const mickey = createMockCharacter({ id: "bot-mickey", name: "Mickey", cost: 1 });
    const minnie = createMockCharacter({ id: "bot-minnie", name: "Minnie", cost: 1 });
    const duo = createMockCharacter({
      id: "bot-duo",
      name: "Mickey & Minnie",
      cost: 9,
      abilities: [
        {
          id: "bot-duo-shift",
          type: "keyword",
          keyword: "Shift",
          cost: { ink: 1 },
          text: "Duo Shift 1",
          multiShift: {
            targetNames: ["Mickey", "Minnie"],
            minTargets: 2,
            maxTargets: 2,
            requireDistinctNames: true,
            requireEachTargetName: true,
          },
        },
      ] as never,
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [duo],
      inkwell: 1,
      play: [mickey, minnie, mickey],
      deck: 3,
    });
    const [first, other, second] = engine.getCardInstanceIdsInZone("play", PLAYER_ONE);
    const shifts = engine
      .asPlayerOne()
      .enumerateAutomatedActions()
      .candidates.flatMap((candidate) =>
        candidate.family === "playCard" && typeof candidate.cost === "object"
          ? [candidate.cost as { shiftTarget: string; additionalShiftTargets?: string[] }]
          : [],
      );
    const groups = shifts.map((cost) =>
      [cost.shiftTarget, ...(cost.additionalShiftTargets ?? [])].sort(),
    );
    expect(groups).toHaveLength(2);
    expect(groups).toContainEqual([first!, other!].sort());
    expect(groups).toContainEqual([second!, other!].sort());
  });
});

// Plan 313
describe("a quest that wins the game", () => {
  const quester = createMockCharacter({ id: "bot-quester", name: "Quester", cost: 3, lore: 2 });
  const playable = createMockCharacter({ id: "bot-playable", name: "Playable", cost: 1, lore: 1 });
  for (const { id, strategy } of strategies) {
    it(`comes before a playable card (${id})`, () => {
      for (const goal of [20, 15]) {
        const engine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [playable],
            inkwell: 3,
            play: [{ card: quester, isDrying: false }],
            lore: goal - 2,
            deck: 3,
          },
          { deck: 3 },
          { matchRules: { loreToWin: goal } },
        );
        expect(
          engine.asPlayerOne().takeAutomatedAction({ strategy }).selectedCandidate,
        ).toMatchObject({ family: "quest" });
        expect(engine.getLore(PLAYER_ONE)).toBe(goal);
      }
    });

    // Plan 357
    it(`comes first for a character that may quest the turn it's played (${id})`, () => {
      const rusher = createMockCharacter({
        id: "bot-rusher",
        name: "Rusher",
        cost: 3,
        lore: 2,
        abilities: [
          {
            id: "bot-rush",
            type: "static",
            effect: { type: "restriction", restriction: "can-quest-turn-played", target: "SELF" },
          },
        ] as never,
      });
      const engine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [playable],
          inkwell: 3,
          play: [{ card: rusher, isDrying: true }],
          lore: 18,
          deck: 3,
        },
        { deck: 3 },
      );
      expect(
        engine.asPlayerOne().takeAutomatedAction({ strategy }).selectedCandidate,
      ).toMatchObject({ family: "quest" });
    });

    it(`comes first when another card lets the character quest that turn (${id})`, () => {
      const plain = createMockCharacter({ id: "bot-plain", name: "Plain", cost: 3, lore: 2 });
      const leader = createMockCharacter({
        id: "bot-leader",
        name: "Leader",
        cost: 3,
        lore: 0,
        abilities: [
          {
            id: "bot-lead",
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
              },
            },
          },
        ] as never,
      });
      const engine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [playable],
          inkwell: 3,
          play: [
            { card: plain, isDrying: true },
            { card: leader, exerted: true },
          ],
          lore: 18,
          deck: 3,
        },
        { deck: 3 },
      );
      expect(
        engine.asPlayerOne().takeAutomatedAction({ strategy }).selectedCandidate,
      ).toMatchObject({ family: "quest" });
    });
  }
});

// Plan 347
describe("a quest that does not win the game", () => {
  const quester = createMockCharacter({ id: "bot-one-lore", name: "One Lore", cost: 3, lore: 1 });
  const playable = createMockCharacter({ id: "bot-next", name: "Next", cost: 1, lore: 1 });
  const location = createMockLocation({
    id: "bot-location",
    name: "Bot Location",
    cost: 1,
    moveCost: 9,
    lore: 1,
  });
  const reckless = createMockCharacter({
    id: "bot-reckless",
    name: "Reckless",
    cost: 3,
    lore: 1,
    abilities: [{ id: "bot-reckless-1", type: "keyword", keyword: "Reckless", text: "Reckless" }],
  });
  for (const { id, strategy } of strategies) {
    it(`is not put first because of a location or a Reckless character (${id})`, () => {
      const firstFamily = (...others: (typeof location | typeof reckless)[]) =>
        LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [playable],
            inkwell: 3,
            play: [quester, ...others].map((card) => ({ card, isDrying: false })),
            lore: 18,
            deck: 3,
          },
          { deck: 3 },
        )
          .asPlayerOne()
          .enumerateAutomatedActions({ strategy }).candidates[0]?.family;
      const usual = firstFamily();
      expect(firstFamily(location)).toBe(usual);
      expect(firstFamily(reckless)).toBe(usual);
    });
  }
});

// Plan 311
describe("a may that looks at the top cards", () => {
  const cheap = createMockCharacter({ id: "bot-look-cheap", name: "Cheap", cost: 1, lore: 3 });
  const costly = createMockCharacter({
    id: "bot-look-costly",
    name: "Costly",
    cost: 9,
    inkable: false,
  });
  const looker = createMockCharacter({
    id: "bot-looker",
    name: "Looker",
    cost: 1,
    abilities: [
      {
        id: "bot-look",
        type: "triggered",
        trigger: { event: "play", on: "SELF", timing: "when" },
        effect: {
          type: "optional",
          chooser: "CONTROLLER",
          effect: {
            type: "scry",
            amount: 2,
            target: "CONTROLLER",
            destinations: [
              { zone: "deck-top", min: 1, max: 1 },
              { zone: "deck-bottom", remainder: true },
            ],
          },
        },
      },
    ] as never,
  });

  it("is answered before the cards are seen", () => {
    for (const { strategy } of strategies) {
      const answers = [
        [cheap, costly],
        [costly, cheap],
      ].map((top) => {
        const engine = LorcanaMultiplayerTestEngine.createWithFixture(
          { hand: [looker], inkwell: 1, deck: [costly, costly, cheap, ...top] },
          { deck: 3 },
        );
        const player = engine.asPlayerOne();
        expect(player.playCard(looker)).toBeSuccessfulCommand();
        const search = chooseIsmctsMove(engine.getServerEngine(), {
          iterations: 6,
          seed: "look",
        });
        expect(search.choice).toMatchObject({ family: "resolveBag" });
        expect(search.choice).not.toHaveProperty("destinations");
        const first = player.takeAutomatedAction({ strategy }).selectedCandidate;
        expect(first).not.toHaveProperty("destinations");
        for (let i = 0; i < 4 && player.getPendingEffects().length > 0; i += 1) {
          expect(player.takeAutomatedAction({ strategy }).finalResult.success).toBe(true);
        }
        expect(player.getPendingEffects()).toHaveLength(0);
        return (first as { resolveOptional?: boolean }).resolveOptional;
      });
      expect(answers).toEqual([true, true]);
    }
  });
});

// Plan 362
describe("the bot's choice between a discard and a banish", () => {
  const other = createMockItem({ id: "bot-or-other", name: "Or Other", cost: 1 });
  for (const target of [
    "SELF",
    "THIS_ITEM",
    { selector: "self", count: 1, owner: "any", zones: ["play"], cardTypes: ["item"] },
    "ALL_OPPOSING_ITEMS",
  ]) {
    const name = typeof target === "string" ? target : "the self selector";
    it(`offers both when the banish is of ${name}`, () => {
      const chooser = createMockItem({
        id: "bot-or-item",
        name: "Or Item",
        cost: 0,
        abilities: [
          {
            id: "bot-or",
            type: "triggered",
            trigger: { event: "play", on: "SELF", timing: "when" },
            effect: {
              type: "or",
              options: [
                { type: "discard", amount: 1, chosen: true, target: "CONTROLLER" },
                { type: "banish", target },
              ],
            },
          },
        ] as never,
      });
      const engine = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [chooser, other, other], deck: 3 },
        { play: [other], deck: 3 },
      );
      const player = engine.asPlayerOne();
      expect(player.playCard(chooser)).toBeSuccessfulCommand();
      const modes = player
        .enumerateAutomatedActions()
        .candidates.map((candidate) => (candidate as { choiceIndex?: number }).choiceIndex);
      expect([...new Set(modes)].sort()).toEqual([0, 1]);
    });
  }
});
