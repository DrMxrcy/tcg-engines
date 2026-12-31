// Plan 261. A deck is hidden from every player, its owner included (CR 7.2.2):
// only the player an effect lets look at its cards learns which they are.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { almaMadrigalFamilyMatriarch } from "./004/characters/002-alma-madrigal-family-matriarch";
import { merlinSquirrel } from "./002/characters/054-merlin-squirrel";
import { underTheSea } from "./004/actions/095-under-the-sea";
import { theIslandsIPulledFromTheSea } from "./006/actions/130-the-islands-i-pulled-from-the-sea";
import { waterHasMemory } from "./007/actions/177-water-has-memory";

const P3 = "player_three";

const deck = ["a", "b", "c", "d"].map((letter) =>
  createMockCharacter({ id: `own-deck-${letter}`, name: `Own Deck ${letter}`, cost: 1 }),
);

for (const seats of [2, 3]) {
  const others = seats === 2 ? [PLAYER_TWO] : [PLAYER_TWO, P3];

  describe(`the cards an effect looks at in a deck, ${seats} players`, () => {
    for (const deckOwner of [PLAYER_ONE, ...others]) {
      it(`shows ${deckOwner}'s cards only to the player who looks`, () => {
        const g = LorcanaMultiplayerTestEngine.createWithFixture(
          { hand: [waterHasMemory], inkwell: waterHasMemory.cost, deck },
          { deck },
          seats === 3 ? { additionalPlayers: { [P3]: { deck } } } : {},
        );
        const lookedAt = g.getCardInstanceIdsInZone("deck", deckOwner);
        expect(g.asPlayerOne().playCard(waterHasMemory)).toBeSuccessfulCommand();
        expect(
          g.asPlayerOne().resolveNextPending({ targets: [deckOwner] }),
        ).toBeSuccessfulCommand();
        expect(g.asPlayerOne().getPendingEffects()[0]?.selectionContext).toMatchObject({
          kind: "scry-selection",
          chooserId: PLAYER_ONE,
        });

        const runtime = g.getServerEngine().getRuntime();
        const filteredFor = (playerID?: string) =>
          JSON.stringify(
            runtime.getFilteredView(
              playerID ? { role: "player", playerID } : { role: "spectator" },
            ),
          );
        const pendingFor = (playerID: string) =>
          JSON.stringify(g.asLorcanaPlayer(playerID).getBoard().pendingEffects);

        for (const cardId of lookedAt) {
          expect(filteredFor(PLAYER_ONE)).toContain(`"${cardId}"`);
          expect(pendingFor(PLAYER_ONE)).toContain(`"${cardId}"`);
          expect(filteredFor()).not.toContain(`"${cardId}"`);
          for (const playerId of others) {
            expect(filteredFor(playerId)).not.toContain(`"${cardId}"`);
            expect(pendingFor(playerId)).not.toContain(`"${cardId}"`);
          }
        }
      });
    }
  });
}

describe("a deck search (plan 334)", () => {
  const madrigal = createMockCharacter({
    id: "own-deck-madrigal",
    name: "Madrigal",
    cost: 1,
    classifications: ["Storyborn", "Madrigal"],
  });

  it("shows no card before the player accepts it, and can't be undone after", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [almaMadrigalFamilyMatriarch],
      inkwell: almaMadrigalFamilyMatriarch.cost,
      deck: [deck[0]!, madrigal, deck[1]!, madrigal],
    });
    const player = g.asPlayerOne();
    const deckIds = g.getCardInstanceIdsInZone("deck", PLAYER_ONE);
    expect(player.playCard(almaMadrigalFamilyMatriarch)).toBeSuccessfulCommand();

    const [waiting] = player.getBoard().bagEffects;
    expect(waiting?.selectionContext).toMatchObject({ kind: "optional-selection" });
    for (const id of deckIds) expect(JSON.stringify(waiting)).not.toContain(`"${id}"`);
    expect(player.canUndo()).toBe(true);

    expect(
      player.resolvePendingByCard(almaMadrigalFamilyMatriarch, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    const [prompt] = player.getBoard().pendingEffects;
    expect(prompt?.selectionContext).toMatchObject({
      cardCandidateIds: expect.arrayContaining([deckIds[1], deckIds[3]]),
    });
    expect(player.canUndo()).toBe(false);

    expect(player.resolveNextPending({ targets: [deckIds[1]!] })).toBeSuccessfulCommand();
    expect(player.getPendingEffects()).toHaveLength(0);
  });

  it("shuffles the deck when the player finds nothing (CR 7.1.4)", () => {
    const filler = Array.from({ length: 30 }, () => deck[0]!);
    // Once by choosing no card, once because there is none to find.
    for (const finds of [[madrigal, madrigal], []]) {
      const g = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [almaMadrigalFamilyMatriarch],
        inkwell: almaMadrigalFamilyMatriarch.cost,
        deck: [...finds, ...filler],
      });
      const player = g.asPlayerOne();
      const before = g.getCardInstanceIdsInZone("deck", PLAYER_ONE);
      expect(player.playCard(almaMadrigalFamilyMatriarch)).toBeSuccessfulCommand();
      expect(
        player.resolvePendingByCard(almaMadrigalFamilyMatriarch, { resolveOptional: true }),
      ).toBeSuccessfulCommand();
      if (finds.length > 0) {
        expect(player.resolveNextPending({ targets: [] })).toBeSuccessfulCommand();
      }

      const after = g.getCardInstanceIdsInZone("deck", PLAYER_ONE);
      expect(player.getPendingEffects()).toHaveLength(0);
      expect([...after].sort()).toEqual([...before].sort());
      expect(after).not.toEqual(before);
    }
  });

  it("asks for the card in a later step too, whatever was named when the action was played", () => {
    const search = {
      type: "search-deck",
      classification: "Madrigal",
      putInto: "hand",
      shuffle: true,
    } as const;
    const lateSearch = createMockAction({
      id: "own-deck-late-search",
      name: "Late Search",
      cost: 1,
      text: "Gain 1 lore. Search your deck for a Madrigal card.",
      abilities: [
        {
          type: "action",
          effect: {
            type: "sequence",
            steps: [{ type: "gain-lore", amount: 1, target: "CONTROLLER" }, search],
          },
        },
      ],
    });
    const g = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [lateSearch],
      inkwell: 1,
      deck: [madrigal, deck[0]!, madrigal],
    });
    const player = g.asPlayerOne();
    expect(player.playCard(lateSearch, { targets: [] })).toBeSuccessfulCommand();
    expect(player.getPendingEffects()).toHaveLength(1);
  });

  it("the bot takes a card", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [theIslandsIPulledFromTheSea],
      inkwell: theIslandsIPulledFromTheSea.cost,
      deck: [
        createMockLocation({ id: "own-deck-bot-place", name: "Bot Place", cost: 1 }),
        deck[0]!,
        createMockLocation({ id: "own-deck-bot-spot", name: "Bot Spot", cost: 1 }),
      ],
    });
    const player = g.asPlayerOne();
    expect(player.playCard(theIslandsIPulledFromTheSea)).toBeSuccessfulCommand();
    g.asServer().takeAutomatedActionForCurrentActor();
    expect(player.getPendingEffects()).toHaveLength(0);
    expect(player.getZonesCardCount().hand).toBe(1);
  });

  it("of an action can't be undone once its finds are shown", () => {
    const place = createMockLocation({ id: "own-deck-place", name: "Place", cost: 1 });
    const g = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [theIslandsIPulledFromTheSea],
      inkwell: theIslandsIPulledFromTheSea.cost,
      deck: [place, deck[0]!, place],
    });
    const player = g.asPlayerOne();
    // Naming no card up front is not an answer: the finds were not shown yet.
    expect(player.playCard(theIslandsIPulledFromTheSea, { targets: [] })).toBeSuccessfulCommand();
    expect(player.getPendingEffects()).toHaveLength(1);
    expect(player.canUndo()).toBe(false);
  });
});

// Plan 408: everybody saw the character leave play, and its player has to know which ability they
// answer. So that ability names its source; nothing else on a board does.
it("a character put into the deck is named only as the source of its trigger, to its player", () => {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [underTheSea], inkwell: underTheSea.cost, deck },
    { play: [merlinSquirrel], deck },
  );
  const merlin = g.findCardInstanceId(merlinSquirrel, "play", PLAYER_TWO);
  expect(g.asPlayerOne().playCard(underTheSea)).toBeSuccessfulCommand();
  expect(g.getCardInstanceIdsInZone("deck", PLAYER_TWO)).toContain(merlin);

  const own = g.asPlayerTwo().getBoard();
  expect(own.bagEffects.map(({ sourceId }) => sourceId)).toEqual([merlin]);
  expect(
    JSON.stringify({
      ...own,
      bagEffects: own.bagEffects.map((entry) => ({ ...entry, sourceId: "" })),
    }),
  ).not.toContain(`"${merlin}"`);
  expect(JSON.stringify(g.asPlayerOne().getBoard())).not.toContain(`"${merlin}"`);
});
