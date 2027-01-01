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
import { chooseIsmctsMove } from "./ismcts-policy";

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
      const metadata = buildAutomatedActionDeckPlanningMetadata({
        ...args,
        informationPolicy: "oracle",
      });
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

  // Plan 371
  const rewards = (ownDeck: number) => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: ownDeck, hand: [card] },
      { deck: 5, lore: 15 },
      {
        additionalPlayers: {
          [third]: { deck: 5, lore: 5 },
          ["player_four" as PlayerId]: { deck: 5 },
        },
      },
    );
    expect(engine.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
    const { stats } = chooseIsmctsMove(engine.asServer(), {
      iterations: 6,
      seed: "in-game",
      rolloutMaxTurns: 1,
    });
    return stats.filter(({ choice }) => choice === "pass").map(({ meanReward }) => meanReward);
  };

  it("is the one the search bot compares its lore with", () => {
    expect(rewards(5)).toEqual([0.5 - 5 / 40]);
  });

  it("beats a bot that has to leave itself, while the others play on", () => {
    expect(rewards(0)).toEqual([0]);
  });
});
