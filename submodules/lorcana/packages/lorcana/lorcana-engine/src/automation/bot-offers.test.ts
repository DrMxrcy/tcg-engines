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
