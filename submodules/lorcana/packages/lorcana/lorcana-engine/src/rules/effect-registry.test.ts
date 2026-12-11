import { describe, expect, it } from "bun:test";
import type { PlayerId } from "#core";
import { resolveEffectWindow } from "./effect-registry";

const P1 = "p1" as PlayerId;
const P2 = "p2" as PlayerId;
const P3 = "p3" as PlayerId;

describe("resolveEffectWindow until-start-of-next-turn (CR 3.2.1.3)", () => {
  it("lasts through the opponent's turn when created on the controller's turn", () => {
    expect(
      resolveEffectWindow(3, "until-start-of-next-turn", {
        controllerId: P1,
        turnPlayerId: P1,
        playerIds: [P1, P2],
      }),
    ).toEqual({ startsAtTurn: 3, expiresAtTurn: 4 });
  });

  it("ends before the controller's next turn when created on an opponent's turn", () => {
    expect(
      resolveEffectWindow(4, "until-start-of-next-turn", {
        controllerId: P1,
        turnPlayerId: P2,
        playerIds: [P1, P2],
      }),
    ).toEqual({ startsAtTurn: 4, expiresAtTurn: 4 });
  });

  it("counts the remaining turns before the controller's turn in a three-player game", () => {
    // P2's turn (4): P3 plays turn 5, P1's turn 6 starts and ends the effect.
    expect(
      resolveEffectWindow(4, "until-start-of-next-turn", {
        controllerId: P1,
        turnPlayerId: P2,
        playerIds: [P1, P2, P3],
      }),
    ).toEqual({ startsAtTurn: 4, expiresAtTurn: 5 });
  });

  it("keeps the full-round window when the turn player is not in the given turn order", () => {
    // for-each-opponent narrows playerIds to [controller, opponent]; P3 holds the turn.
    expect(
      resolveEffectWindow(4, "until-start-of-next-turn", {
        controllerId: P1,
        turnPlayerId: P3,
        playerIds: [P1, P2],
      }),
    ).toEqual({ startsAtTurn: 4, expiresAtTurn: 5 });
  });
});
