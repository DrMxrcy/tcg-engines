// Plan 374: the bot can play and finish every "choose one" card.
import { describe, expect, it } from "bun:test";
import type { LorcanaCard } from "@tcg/lorcana-types";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { madHatterEccentricHost } from "./006/characters/059-mad-hatter-eccentric-host";
import { getAllCards } from "./index";

const character = (id: string, classifications: string[]) =>
  createMockCharacter({ id, name: id, cost: 2, willpower: 6, classifications } as never);
const song = createMockAction({ id: "mode-song", name: "Mode Action", cost: 1, abilities: [] });
const item = createMockItem({ id: "mode-item", name: "Mode Item", cost: 1 });
const board = () => ({
  play: [
    { card: character("mode-hero", ["Hero", "Storyborn"]), damage: 1 },
    { card: character("mode-villain", ["Villain", "Dreamborn"]), damage: 2, exerted: true },
    item,
  ],
  discard: [song, character("mode-gone", ["Hero"])],
  deck: 8,
});

/** Whether the effect asks to choose one before anything else. */
const isModal = (effect: { type?: string; effect?: unknown } | undefined): boolean =>
  effect?.type === "choice" ||
  effect?.type === "or" ||
  (["optional", "pay-cost", "for-each-opponent"].includes(effect?.type ?? "") &&
    isModal(effect?.effect as never));

const cards = ((await getAllCards()) as LorcanaCard[]).filter((card) =>
  (card.abilities as never as Array<Record<string, any>> | undefined)?.some(
    ({ type, trigger, effect }) =>
      isModal(effect) &&
      (type === "action" ||
        (type === "triggered" && trigger.event === "play" && trigger.on === "SELF")),
  ),
);

const start = (card: LorcanaCard) => {
  const game = LorcanaMultiplayerTestEngine.createWithFixture(
    { ...board(), hand: [card, song, item], inkwell: card.cost + 2 },
    { ...board(), hand: [song, item, character("mode-hand", ["Hero"])] },
  );
  const [cardId] = game.getCardInstanceIdsInZone("hand", PLAYER_ONE);
  return { game, server: game.asServer(), cardId };
};
const isDecisionOpen = ({ G }: ReturnType<ReturnType<typeof start>["server"]["getState"]>) =>
  G.pendingEffects.length > 0 || G.triggeredAbilities.bag.items.length > 0;

/** Lets the bot answer until nothing is left, trying each first answer it has. */
const playOut = (card: LorcanaCard, first: number, second: number): [number, number] => {
  const { server, cardId } = start(card);
  const offers = () => server.enumerateAutomatedActionsForCurrentActor().candidates;
  const plays = offers().filter((offer) => offer.family === "playCard" && offer.cardId === cardId);
  expect(plays.length).toBeGreaterThan(0);
  expect(server.executeAutomatedActionCandidateForCurrentActor(plays[first]!).success).toBe(true);
  let answers = 0;
  for (let step = 0; isDecisionOpen(server.getState()); step += 1) {
    expect(step).toBeLessThan(12);
    const candidates = offers();
    expect(candidates.length).toBeGreaterThan(0);
    if (step === 0) answers = candidates.length;
    const candidate = candidates[step === 0 ? second : 0]!;
    expect(server.executeAutomatedActionCandidateForCurrentActor(candidate).success).toBe(true);
  }
  return [plays.length, answers];
};

/** The modes a player may pick while playing the card. */
const legalModes = (card: LorcanaCard) =>
  [0, 1, 2].filter((choiceIndex) => {
    const { game, cardId } = start(card);
    return (
      choiceIndex < ((card.abilities as any)[0].effect.options?.length ?? 0) &&
      game.asPlayerOne().playCard(cardId!, { choiceIndex }).success
    );
  });

it("the bot looks at the deck of a chosen player without choosing the player again", () => {
  const game = LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: madHatterEccentricHost, isDrying: false }], deck: 3 },
    { deck: 3 },
  );
  const server = game.asServer();
  expect(game.asPlayerOne().quest(madHatterEccentricHost)).toBeSuccessfulCommand();
  for (let step = 0; isDecisionOpen(server.getState()); step += 1) {
    expect(step).toBeLessThan(6);
    const offers = server.enumerateAutomatedActionsForCurrentActor().candidates;
    const accept = offers.find((offer) => !("resolveOptional" in offer) || offer.resolveOptional);
    expect(accept).toBeDefined();
    expect(server.executeAutomatedActionCandidateForCurrentActor(accept!).success).toBe(true);
  }
});

describe("the bot and choose one", () => {
  it("offers every mode of an action", () => {
    const missing = cards
      .filter((card) => card.cardType === "action" && !(card.abilities as any)[0].effect.chooser)
      .flatMap((card) => {
        const { server, cardId } = start(card);
        const offered = server
          .enumerateAutomatedActionsForCurrentActor()
          .candidates.map((offer) =>
            offer.family === "playCard" && offer.cardId === cardId ? offer.choiceIndex : undefined,
          );
        return legalModes(card)
          .filter((mode) => !offered.includes(mode))
          .map((mode) => `${card.name} mode ${mode}`);
      });
    expect(missing).toEqual([]);
  });

  it("covers the cards", () => {
    expect(cards.length).toBeGreaterThan(20);
  });

  for (const card of cards) {
    it(`plays ${card.name} ${card.set} ${card.cardNumber} with every answer it has`, () => {
      let [plays, answers] = playOut(card, 0, 0);
      for (let second = 1; second < answers; second += 1) playOut(card, 0, second);
      for (let first = 1; first < plays; first += 1) playOut(card, first, 0);
    });
  }
});
