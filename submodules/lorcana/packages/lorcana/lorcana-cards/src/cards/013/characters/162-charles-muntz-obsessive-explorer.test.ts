import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { peterPanNeverLandPrankster } from "../../006/characters/085-peter-pan-never-land-prankster";
import { charlesMuntzObsessiveExplorer } from "./162-charles-muntz-obsessive-explorer";

const usefulItem = createMockItem({
  id: "charles-muntz-useful-item",
  name: "Useful Item",
  cost: 1,
});

const bottomCard = createMockCharacter({
  id: "charles-muntz-bottom-card",
  name: "Bottom Card",
  cost: 1,
});

const topCard = createMockCharacter({
  id: "charles-muntz-top-card",
  name: "Top Card",
  cost: 1,
});

const kevin = createMockCharacter({
  id: "charles-muntz-kevin",
  name: "Kevin",
  cost: 4,
});

describe("Charles Muntz - Obsessive Explorer", () => {
  it("looks at the top card and may put it on the bottom when you play an item", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [charlesMuntzObsessiveExplorer],
      hand: [usefulItem],
      inkwell: usefulItem.cost,
      deck: [bottomCard, topCard],
    });

    expect(testEngine.asPlayerOne().playCard(usefulItem)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(charlesMuntzObsessiveExplorer, {
        destinations: [
          { zone: "deck-top", cards: [] },
          { zone: "deck-bottom", cards: [topCard] },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      topCard.id,
      bottomCard.id,
    ]);
  });

  it("may reveal Kevin from the top of the deck, put him into hand, and gain 3 lore", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [charlesMuntzObsessiveExplorer],
      deck: [kevin],
    });

    expect(testEngine.asPlayerOne().quest(charlesMuntzObsessiveExplorer)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(charlesMuntzObsessiveExplorer),
    ).toBeSuccessfulCommand();
    expect(
      testEngine
        .asPlayerOne()
        .resolveNextPending({ destinations: [{ zone: "hand", cards: [kevin] }] }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(kevin)).toBe("hand");
    expect(testEngine.asPlayerOne().getLore(PLAYER_ONE)).toBe(
      charlesMuntzObsessiveExplorer.lore + 3,
    );
  });

  it("lets you decline Kevin and put him on the bottom of your deck", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [charlesMuntzObsessiveExplorer],
      deck: [bottomCard, kevin],
    });
    const me = testEngine.asPlayerOne();
    expect(me.quest(charlesMuntzObsessiveExplorer)).toBeSuccessfulCommand();
    expect(me.resolvePendingByCard(charlesMuntzObsessiveExplorer)).toBeSuccessfulCommand();
    expect(me.getPendingEffects()).toHaveLength(1);
    expect(
      me.resolveNextPending({
        destinations: [
          { zone: "deck-top", cards: [] },
          { zone: "deck-bottom", cards: [kevin] },
        ],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      kevin.id,
      bottomCard.id,
    ]);
    expect(me.getLore(PLAYER_ONE)).toBe(charlesMuntzObsessiveExplorer.lore);
  });

  it("asks nothing more about the next card when Kevin is taken but no lore can be gained", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [charlesMuntzObsessiveExplorer], deck: [bottomCard, topCard, kevin] },
      { play: [{ card: peterPanNeverLandPrankster, exerted: true }] },
    );
    const me = testEngine.asPlayerOne();
    expect(me.quest(charlesMuntzObsessiveExplorer)).toBeSuccessfulCommand();
    expect(me.resolvePendingByCard(charlesMuntzObsessiveExplorer)).toBeSuccessfulCommand();
    expect(
      me.resolveNextPending({ destinations: [{ zone: "hand", cards: [kevin] }] }),
    ).toBeSuccessfulCommand();
    expect(me.getCardZone(kevin)).toBe("hand");
    expect(me.getLore(PLAYER_ONE)).toBe(0);
    expect(me.getPendingEffects()).toHaveLength(0);
    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      bottomCard.id,
      topCard.id,
    ]);
  });

  it("lets you put a non-Kevin top card on the bottom of your deck (FIND THAT BIRD)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [charlesMuntzObsessiveExplorer],
      deck: [bottomCard, topCard],
    });

    expect(testEngine.asPlayerOne().quest(charlesMuntzObsessiveExplorer)).toBeSuccessfulCommand();
    // Non-Kevin must prompt top-or-bottom (not auto-bottom).
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(charlesMuntzObsessiveExplorer),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(1);
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(charlesMuntzObsessiveExplorer, {
        destinations: [
          { zone: "deck-top", cards: [] },
          { zone: "deck-bottom", cards: [topCard] },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(topCard)).toBe("deck");
    expect(testEngine.asPlayerOne()).toHaveZoneCounts({ hand: 0, deck: 2 });
    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      topCard.id,
      bottomCard.id,
    ]);
    expect(testEngine.asPlayerOne().getLore(PLAYER_ONE)).toBe(charlesMuntzObsessiveExplorer.lore);
  });

  it("lets you leave a non-Kevin top card on top of your deck (FIND THAT BIRD)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [charlesMuntzObsessiveExplorer],
      deck: [bottomCard, topCard],
    });

    expect(testEngine.asPlayerOne().quest(charlesMuntzObsessiveExplorer)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(charlesMuntzObsessiveExplorer),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(1);
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(charlesMuntzObsessiveExplorer, {
        destinations: [
          { zone: "deck-top", cards: [topCard] },
          { zone: "deck-bottom", cards: [] },
        ],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      bottomCard.id,
      topCard.id,
    ]);
    expect(testEngine.asPlayerOne().getLore(PLAYER_ONE)).toBe(charlesMuntzObsessiveExplorer.lore);
  });

  for (const seats of [2, 3]) {
    const others = seats === 2 ? [PLAYER_TWO] : [PLAYER_TWO, "player_three"];
    const viewers = [...others, undefined];

    describe(`FIND THAT BIRD! looks before it reveals, ${seats} players`, () => {
      function questWithTop(top: typeof kevin) {
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          { play: [charlesMuntzObsessiveExplorer], deck: [bottomCard, top] },
          { deck: 5 },
          seats === 3 ? { additionalPlayers: { player_three: { deck: 5 } } } : {},
        );
        const topId = testEngine.findCardInstanceId(top, "deck", PLAYER_ONE);
        expect(
          testEngine.asPlayerOne().quest(charlesMuntzObsessiveExplorer),
        ).toBeSuccessfulCommand();
        expect(
          testEngine.asPlayerOne().resolvePendingByCard(charlesMuntzObsessiveExplorer),
        ).toBeSuccessfulCommand();
        // Everything a viewer gets: the game state and the log, public and their own.
        const seenBy = (playerID: string | undefined) =>
          JSON.stringify([
            testEngine
              .getServerEngine()
              .getRuntime()
              .getFilteredView(playerID ? { role: "player", playerID } : { role: "spectator" }),
            testEngine
              .asServer()
              .getMoveLogHistory()
              .map((log) => [log.public, log.privateByPlayerId?.[playerID as never]]),
          ]);
        return { testEngine, me: testEngine.asPlayerOne(), id: `"${topId}"`, seenBy };
      }

      it("shows a card that is not Kevin only to the controller", () => {
        const { me, id, seenBy } = questWithTop(topCard);
        expect(me.getPendingEffects()).toHaveLength(1);
        expect(seenBy(PLAYER_ONE)).toContain(id);
        for (const viewer of viewers) expect(seenBy(viewer)).not.toContain(id);

        expect(
          me.resolvePendingByCard(charlesMuntzObsessiveExplorer, {
            destinations: [
              { zone: "deck-top", cards: [] },
              { zone: "deck-bottom", cards: [topCard] },
            ],
          }),
        ).toBeSuccessfulCommand();
        for (const viewer of viewers) expect(seenBy(viewer)).not.toContain(id);
      });

      it("shows nobody else a Kevin that is not taken", () => {
        const { me, id, seenBy } = questWithTop(kevin);
        expect(seenBy(PLAYER_ONE)).toContain(id);
        for (const viewer of viewers) expect(seenBy(viewer)).not.toContain(id);

        expect(
          me.resolveNextPending({
            destinations: [
              { zone: "deck-top", cards: [kevin] },
              { zone: "deck-bottom", cards: [] },
            ],
          }),
        ).toBeSuccessfulCommand();
        for (const viewer of viewers) expect(seenBy(viewer)).not.toContain(id);
      });

      it("does not tell other viewers whether the card is Kevin until he is taken", () => {
        const play = (top: typeof kevin) => {
          const { testEngine, me } = questWithTop(top);
          const seen = () => {
            const runtime = testEngine.getServerEngine().getRuntime();
            const history = testEngine.asServer().getMoveLogHistory();
            const shown = {
              views: viewers.map((playerID) =>
                runtime.getFilteredView(
                  playerID ? { role: "player", playerID } : { role: "spectator" },
                ),
              ),
              boards: others.map((playerId) => testEngine.asLorcanaPlayer(playerId).getBoard()),
              logs: viewers.map((playerID) =>
                history.map((log) => [
                  log.moveType,
                  log.public,
                  log.privateByPlayerId?.[playerID as never],
                ]),
              ),
            };
            // Match ids and clocks differ between any two matches.
            return JSON.parse(
              JSON.stringify(shown, (key, value) =>
                ["matchID", "gameID", "rulesetHash", "timestamp", "timerView", "time"].includes(key)
                  ? undefined
                  : value,
              ),
            );
          };
          const asked = seen();
          expect(asked.boards[0].pendingEffects).toHaveLength(1);
          expect(
            me.resolveNextPending({
              destinations: [
                { zone: "deck-top", cards: [] },
                { zone: "deck-bottom", cards: [top] },
              ],
            }),
          ).toBeSuccessfulCommand();
          return { asked, answered: seen() };
        };
        expect(play(kevin)).toEqual(play(topCard));
      });

      it("does not let a card that is not Kevin be taken", () => {
        const { me } = questWithTop(topCard);
        expect(
          me.resolveNextPending({ destinations: [{ zone: "hand", cards: [topCard] }] }),
        ).not.toBeSuccessfulCommand();
        expect(me.getCardZone(topCard)).toBe("deck");
        expect(me.getLore(PLAYER_ONE)).toBe(charlesMuntzObsessiveExplorer.lore);
      });

      it("reveals Kevin to everyone when he is taken", () => {
        const { testEngine, me, id, seenBy } = questWithTop(kevin);
        expect(
          me.resolvePendingByCard(charlesMuntzObsessiveExplorer, {
            destinations: [{ zone: "hand", cards: [kevin] }],
          }),
        ).toBeSuccessfulCommand();
        expect(me.getCardZone(kevin)).toBe("hand");
        expect(me.getLore(PLAYER_ONE)).toBe(charlesMuntzObsessiveExplorer.lore + 3);
        for (const viewer of viewers) expect(seenBy(viewer)).toContain(id);
        const messages = testEngine
          .asServer()
          .getMoveLogHistory()
          .flatMap((log) => log.public)
          .filter((message) => message.key === "lorcana.effect.resolve.revealTopCard");
        expect(messages).toHaveLength(1);
      });
    });
  }
});
