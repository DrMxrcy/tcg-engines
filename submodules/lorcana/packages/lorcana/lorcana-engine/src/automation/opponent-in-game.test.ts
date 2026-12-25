// Plan 361: the bot plays against an opponent who is still in the game (CR 9.2.3).
import { describe, expect, it } from "bun:test";
import type { PlayerId } from "#core";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "../testing";
import {
  buildAutomatedActionDeckPlanningMetadata,
  buildAutomatedActionTargetLookups,
} from "./deck-profile";

const third = "player_three" as PlayerId;
const card = createMockCharacter({ id: "in-game-card", name: "In Game Card", cost: 1 });

describe("the opponent the bot reads", () => {
  it("is the next one when the first left the game", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: [card, card] },
      { deck: [card, card] },
      { additionalPlayers: { [third]: { deck: [card, card] } } },
    );
    const { staticResources } = engine.asServer();
    const opponents = () => {
      const args = {
        actorId: PLAYER_ONE as PlayerId,
        board: engine.getBoard("authoritative"),
        staticResources,
      };
      const metadata = buildAutomatedActionDeckPlanningMetadata(args);
      return [
        buildAutomatedActionTargetLookups(args).opponentId,
        metadata.opponentId,
        metadata.opponentDeckProfile?.playerId,
      ].map(String);
    };
    expect(opponents()).toEqual([PLAYER_TWO, PLAYER_TWO, PLAYER_TWO]);
    expect(engine.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
    expect(engine.getBoard("authoritative").removedPlayers).toEqual([PLAYER_TWO]);
    expect(opponents()).toEqual([third, third, third]);
  });
});
