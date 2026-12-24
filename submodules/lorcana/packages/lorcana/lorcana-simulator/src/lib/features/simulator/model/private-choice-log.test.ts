import { describe, expect, it } from "bun:test";
import type { CardInstanceId, MoveLog, PlayerId } from "@tcg/lorcana-engine";
import { composeMoveLogForViewer, formatEventLogBody } from "./event-log-formatting.js";

const player = "player_one" as PlayerId;
const source = "source" as CardInstanceId;
const secret = "secret" as CardInstanceId;

const log: MoveLog = {
  moveType: "resolveEffect",
  playerId: player,
  timestamp: 1,
  public: [
    {
      key: "lorcana.effect.resolve.privateCardsChosen",
      values: { playerId: player, sourceCardId: source, amount: 1 },
    },
    {
      key: "lorcana.outcome.privateCardsPutOnBottom",
      values: { playerId: player, amount: 1 },
    },
    { key: "lorcana.outcome.privateCardReturnedToHand", values: { playerId: player } },
  ],
  privateByPlayerId: {
    [player]: [
      {
        key: "lorcana.private.effect.resolve.cardsChosen.detail",
        values: { playerId: player, sourceCardId: source, cardIds: [secret] },
      },
    ],
  },
};

function bodyFor(viewerId: string | null): string {
  const names: Record<string, string> = { [source]: "Source", [secret]: "SECRET CARD" };
  return formatEventLogBody(
    {
      id: "hidden-choice",
      moveId: "resolveEffect",
      playerId: player,
      actorSide: "playerOne",
      timestamp: 1,
      turnNumber: 1,
      title: "",
      params: { params: { targets: [secret] } },
      typedLogEntry: composeMoveLogForViewer(log, viewerId),
    },
    "playerTwo",
    "en",
    (cardId) => ({ label: names[cardId] }),
  ).text;
}

describe("hidden choices in the event log", () => {
  it("gives opponents and spectators whole sentences without the card", () => {
    for (const viewerId of ["player_two", "player_three", null]) {
      const text = bodyFor(viewerId);
      expect(text).toContain("Chose 1 card(s) for");
      expect(text).toContain("Put 1 card(s) on the bottom of their deck(s).");
      expect(text).toContain("A card was returned to hand.");
      expect(text).not.toContain("SECRET CARD");
      expect(text).not.toContain("{");
    }
  });

  it("names the card to the player who chose it", () => {
    expect(bodyFor(player)).toContain("SECRET CARD");
  });
});
