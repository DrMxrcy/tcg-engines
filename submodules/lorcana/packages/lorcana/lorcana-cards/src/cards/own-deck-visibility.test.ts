// Plan 261. A deck is hidden from every player, its owner included (CR 7.2.2):
// only the player an effect lets look at its cards learns which they are.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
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
