import type { CardInstanceId, PlayerId } from "#core";

export type EffectDuration =
  | "this-turn"
  | "next-turn"
  | "their-next-turn"
  | "during-challenge"
  | "until-start-of-next-turn"
  | "until-end-of-turn"
  | "permanent";

export type EffectLifecycle = {
  createdAtTurn: number;
  startsAtTurn: number;
  expiresAtTurn: number;
  duration: EffectDuration | string | unknown;
};

export type EffectContext = {
  sourceId?: CardInstanceId;
  targetId?: CardInstanceId;
  controllerId?: PlayerId;
};

function getDefaultCurrentTurn(currentTurn: number): number {
  return typeof currentTurn === "number" && Number.isFinite(currentTurn) && currentTurn >= 1
    ? currentTurn
    : 0;
}

/**
 * CR 3.2.1.3: "until the start of your next turn" ends in the Ready step of the
 * controller's next turn. Returns how many turns pass from the current turn until
 * that turn begins. Created on the controller's own turn this is a full round;
 * created during an opponent's turn it is only the turns left before the
 * controller's turn comes around again.
 */
function countTurnsUntilControllerTurn(options?: {
  playerIds?: readonly PlayerId[];
  controllerId?: PlayerId;
  turnPlayerId?: PlayerId;
}): number {
  const playerIds = options?.playerIds ?? [];
  const playerCount = Math.max(2, playerIds.length);
  const controllerId = options?.controllerId;
  const turnPlayerId = options?.turnPlayerId;
  if (!controllerId || !turnPlayerId || controllerId === turnPlayerId) {
    return playerCount;
  }
  const turnIndex = playerIds.indexOf(turnPlayerId);
  const controllerIndex = playerIds.indexOf(controllerId);
  if (turnIndex < 0 || controllerIndex < 0) {
    // Turn order unknown here (e.g. a per-opponent context narrowed to
    // [controller, opponent] while a third player's turn runs): keep the
    // full-round window rather than guess.
    return playerCount;
  }
  return (controllerIndex - turnIndex + playerIds.length) % playerIds.length;
}

export function resolveEffectWindow(
  currentTurn: number,
  duration: unknown,
  options?: {
    currentPlayerId?: PlayerId;
    targetOwnerId?: PlayerId;
    playerIds?: readonly PlayerId[];
    /** Player who controls the effect ("your" in "until the start of your next turn"). */
    controllerId?: PlayerId;
    /** Player whose turn it is when the effect is created. */
    turnPlayerId?: PlayerId;
  },
): { startsAtTurn: number; expiresAtTurn: number } {
  const turn = getDefaultCurrentTurn(currentTurn);

  if (turn === 0) {
    return {
      startsAtTurn: 0,
      expiresAtTurn: 0,
    };
  }

  if (typeof duration === "string") {
    switch (duration) {
      case "next-turn":
        return {
          startsAtTurn: turn + 1,
          expiresAtTurn: turn + 1,
        };
      case "their-next-turn":
        if (
          options?.currentPlayerId &&
          options?.targetOwnerId &&
          options.targetOwnerId !== options.currentPlayerId
        ) {
          return {
            startsAtTurn: turn + 1,
            expiresAtTurn: turn + 1,
          };
        }
        return {
          startsAtTurn: turn + 2,
          expiresAtTurn: turn + 2,
        };
      case "until-start-of-next-turn":
        return {
          startsAtTurn: turn,
          expiresAtTurn: turn + countTurnsUntilControllerTurn(options) - 1,
        };
      case "permanent":
      case "while-in-play":
        return {
          startsAtTurn: turn,
          expiresAtTurn: Number.MAX_SAFE_INTEGER,
        };
      case "this-turn":
      case "until-end-of-turn":
      default:
        return {
          startsAtTurn: turn,
          expiresAtTurn: turn,
        };
    }
  }

  return {
    startsAtTurn: turn,
    expiresAtTurn: turn,
  };
}

export function isEffectActive(lifecycle: EffectLifecycle, currentTurn: number): boolean {
  return currentTurn >= lifecycle.startsAtTurn && currentTurn <= lifecycle.expiresAtTurn;
}

export function isEffectExpired(
  lifecycle: { expiresAtTurn: number },
  currentTurn: number,
): boolean {
  return lifecycle.expiresAtTurn < currentTurn;
}
