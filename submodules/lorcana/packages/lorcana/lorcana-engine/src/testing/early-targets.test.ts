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
