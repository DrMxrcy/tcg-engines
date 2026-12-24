// Plan 259. A public log message names a card only if every player can identify
// it before or after the move, or the move showed it to all of them. Any other
// card is counted there, and named only to the players who may know it.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { selectVisibleEngineLogForViewer } from "@tcg/shared/game-engine";
import { fishboneQuill } from "./001/items/168-fishbone-quill";
import { mufasaRulerOfPrideRock } from "./005/characters/150-mufasa-ruler-of-pride-rock";
import { hypnoticDeduction } from "./005/actions/094-hypnotic-deduction";
import { kingCandySweetAbomination } from "./005/characters/154-king-candy-sweet-abomination";
import { genieWonderfulTrickster } from "./006/characters/061-genie-wonderful-trickster";
import { minnieMouseUrbanVisionary } from "./014/characters/155-minnie-mouse-urban-visionary";

const P3 = "player_three";

type Engine = LorcanaMultiplayerTestEngine;
type Fixture = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

const secretA = createMockCharacter({ id: "hidden-log-a", name: "Secret A", cost: 1 });
const secretB = createMockCharacter({ id: "hidden-log-b", name: "Secret B", cost: 1 });
const secretC = createMockCharacter({ id: "hidden-log-c", name: "Secret C", cost: 1 });

/** The last move's log, as this viewer reads it (null is a spectator). */
function lastLogFor(g: Engine, viewerId: string | null) {
  const log = g
    .asServer()
    .getMoveLogHistory()
    .findLast(({ moveType }) => moveType !== "turnStart");
  return selectVisibleEngineLogForViewer(log, viewerId) as {
    public: { key: string; values: Record<string, unknown> }[];
  };
}

/** Opponents and spectators read the counts, only player one reads the cards. */
function expectOnlyPlayerOneNamed(g: Engine, others: readonly string[], cardIds: string[]) {
  expect(cardIds.length).toBeGreaterThan(0);
  const own = JSON.stringify(lastLogFor(g, PLAYER_ONE));
  for (const cardId of cardIds) expect(own).toContain(`"${cardId}"`);
  for (const viewerId of [...others, null]) {
    const { public: messages } = lastLogFor(g, viewerId);
    expect(messages.length).toBeGreaterThan(0);
    for (const cardId of cardIds) expect(JSON.stringify(messages)).not.toContain(`"${cardId}"`);
  }
}

for (const seats of [2, 3]) {
  const others = seats === 2 ? [PLAYER_TWO] : [PLAYER_TWO, P3];
  const start = (own: Fixture): Engine =>
    LorcanaMultiplayerTestEngine.createWithFixture(
      own,
      { deck: 5 },
      seats === 3 ? { additionalPlayers: { [P3]: { deck: 5 } } } : {},
    );

  describe(`public logs of hidden choices, ${seats} players`, () => {
    it("counts the hand Genie - Wonderful Trickster puts on the bottom", () => {
      const g = start({ play: [genieWonderfulTrickster], hand: [secretA, secretB], deck: 5 });
      const hand = g.getCardInstanceIdsInZone("hand", PLAYER_ONE);
      expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(g.asPlayerOne().resolvePendingByCard(genieWonderfulTrickster)).toBeSuccessfulCommand();

      expectOnlyPlayerOneNamed(g, others, hand);
      expect(lastLogFor(g, PLAYER_TWO).public).toContainEqual({
        key: "lorcana.outcome.privateCardsPutOnBottom",
        values: { playerId: PLAYER_ONE, amount: 2 },
      });
    });

    it("counts the card King Candy - Sweet Abomination puts on the bottom", () => {
      const g = start({
        hand: [kingCandySweetAbomination, secretA],
        inkwell: kingCandySweetAbomination.cost,
        deck: 5,
      });
      const cardId = g.findCardInstanceId(secretA, "hand", PLAYER_ONE);
      expect(g.asPlayerOne().playCard(kingCandySweetAbomination)).toBeSuccessfulCommand();
      expect(
        g.asPlayerOne().resolvePendingByCard(kingCandySweetAbomination, { resolveOptional: true }),
      ).toBeSuccessfulCommand();
      expect(g.asPlayerOne().resolveNextPending({ targets: [cardId] })).toBeSuccessfulCommand();

      expect(g.getCardInstanceIdsInZone("deck", PLAYER_ONE)[0]).toBe(cardId);
      expectOnlyPlayerOneNamed(g, others, [cardId]);
      expect(lastLogFor(g, null).public).toContainEqual({
        key: "lorcana.outcome.privateCardsPutOnBottom",
        values: { playerId: PLAYER_ONE, amount: 1 },
      });
    });

    it("counts the cards Hypnotic Deduction puts on top", () => {
      const g = start({
        hand: [hypnoticDeduction],
        inkwell: hypnoticDeduction.cost,
        deck: [secretC, secretA, secretB, secretC],
      });
      expect(g.asPlayerOne().playCard(hypnoticDeduction)).toBeSuccessfulCommand();
      const targets = [
        g.findCardInstanceId(secretA, "hand", PLAYER_ONE),
        g.findCardInstanceId(secretB, "hand", PLAYER_ONE),
      ];
      const sourceCardId = g.findCardInstanceId(hypnoticDeduction, "limbo", PLAYER_ONE);
      expect(
        g.asPlayerOne().resolvePendingEffect(hypnoticDeduction, { targets }),
      ).toBeSuccessfulCommand();

      expectOnlyPlayerOneNamed(g, others, targets);
      expect(lastLogFor(g, null).public).toContainEqual({
        key: "lorcana.effect.resolve.privateCardsChosen",
        values: { playerId: PLAYER_ONE, sourceCardId, amount: 2 },
      });
      expect(lastLogFor(g, PLAYER_ONE).public).toContainEqual({
        key: "lorcana.private.effect.resolve.cardsChosen.detail",
        values: { playerId: PLAYER_ONE, sourceCardId, cardIds: targets },
      });
    });

    it("does not name the card Fishbone Quill inks facedown", () => {
      const g = start({ hand: [secretA], play: [fishboneQuill], deck: 5 });
      const cardId = g.findCardInstanceId(secretA, "hand", PLAYER_ONE);
      expect(g.asPlayerOne().activateAbility(fishboneQuill)).toBeSuccessfulCommand();
      expect(g.asPlayerOne().resolveNextPending({ targets: [cardId] })).toBeSuccessfulCommand();

      expectOnlyPlayerOneNamed(g, others, [cardId]);
      expect(lastLogFor(g, PLAYER_TWO).public).toContainEqual({
        key: "lorcana.outcome.privateCardInked",
        values: { playerId: PLAYER_ONE },
      });
    });

    it("counts the ink Mufasa - Ruler of Pride Rock readies", () => {
      const g = start({
        play: [{ card: mufasaRulerOfPrideRock, isDrying: false }],
        inkwell: [
          { card: secretA, exerted: true },
          { card: secretB, exerted: true },
        ],
        deck: 5,
      });
      const ink = g.getCardInstanceIdsInZone("inkwell", PLAYER_ONE);
      expect(g.asPlayerOne().quest(mufasaRulerOfPrideRock)).toBeSuccessfulCommand();

      expect(ink.every((cardId) => !g.isExerted(cardId))).toBe(true);
      for (const viewerId of [PLAYER_ONE, ...others, null]) {
        const { public: messages } = lastLogFor(g, viewerId);
        for (const cardId of ink) expect(JSON.stringify(messages)).not.toContain(`"${cardId}"`);
        expect(messages).toContainEqual({
          key: "lorcana.outcome.inkwellCardsReadied",
          values: { playerId: PLAYER_ONE, amount: 2 },
        });
      }
    });

    it("does not name the ink Minnie Mouse - Urban Visionary returns to hand", () => {
      const g = start({
        play: [{ card: minnieMouseUrbanVisionary, exerted: true, isDrying: false }],
        inkwell: [secretA, secretB],
        deck: 5,
      });
      const cardId = g.getCardInstanceIdsInZone("inkwell", PLAYER_ONE)[1]!;
      expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        g.asPlayerOne().resolvePendingByCard(minnieMouseUrbanVisionary),
      ).toBeSuccessfulCommand();
      expect(
        g.asPlayerOne().resolveNextPending({ resolveOptional: false }),
      ).toBeSuccessfulCommand();
      expect(
        g.asPlayerOne().resolveNextPending({ resolveOptional: true, targets: [cardId] }),
      ).toBeSuccessfulCommand();

      expect(g.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toContain(cardId);
      expectOnlyPlayerOneNamed(g, others, [cardId]);
    });
  });
}
