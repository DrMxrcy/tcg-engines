/**
 * Setup Moves for Lorcana Runtime
 *
 * Game initialization moves for the MatchRuntime architecture.
 */

import type { PlayerId, RuntimeValidationResult } from "#core";
import { createLorcanaLogProjection, type LorcanaMoveDefinition } from "../../../types";
import { isPlayerRemovedFromGame } from "../../state/player-removal";
import { resolveRuntimePlayerIds } from "./resolve-player-ids";

/**
 * Choose who goes first move
 */
export const chooseWhoGoesFirst: LorcanaMoveDefinition<"chooseWhoGoesFirst"> = {
  validate: ({ args, framework, G, validationMode }): RuntimeValidationResult => {
    const { playerId } = args;
    if (validationMode === "preflight" && playerId == null) {
      return { valid: true };
    }
    const resolvedPlayerIds = resolveRuntimePlayerIds({
      playerIds: framework.state.playerIds,
      _zonesPrivate: framework.state._zonesPrivate,
    });

    // Validate player exists and is still in the game (CR 9.2.3)
    if (
      !resolvedPlayerIds.includes(playerId as PlayerId) ||
      isPlayerRemovedFromGame(G, playerId as PlayerId)
    ) {
      return { valid: false, error: `Invalid player ID: ${playerId}`, errorCode: "INVALID_PLAYER" };
    }

    return { valid: true };
  },

  execute: ({ playerId: chooser, args, framework, G }) => {
    const { playerId } = args;
    const chosenPlayer = playerId as PlayerId;
    const resolvedPlayerIds = resolveRuntimePlayerIds({
      playerIds: framework.state.playerIds,
      _zonesPrivate: framework.state._zonesPrivate,
    });
    // CR 2.2.2: players alter their hands beginning with the starting player, then in turn order
    // (seat order, wrapping around). Historical save-games may omit `playerIds` from move context;
    // fallback to the chosen player so mulligan flow still has a valid starting player list.
    const chosenIndex = resolvedPlayerIds.indexOf(chosenPlayer);
    // A player who already left (CR 9.2.3) has no hand to alter.
    const pendingMulligan = (
      chosenIndex >= 0
        ? [...resolvedPlayerIds.slice(chosenIndex), ...resolvedPlayerIds.slice(0, chosenIndex)]
        : [chosenPlayer, ...resolvedPlayerIds]
    ).filter((id) => !isPlayerRemovedFromGame(G, id));

    framework.status.patch({
      otp: chosenPlayer,
      turnOwnerId: chosenPlayer,
      pendingMulligan,
    });

    framework.priority.openWindow(chosenPlayer);

    for (const playerId of pendingMulligan) {
      framework.zones.shuffle({ zone: "deck", playerId });
    }

    framework.log(
      createLorcanaLogProjection(
        "lorcana.setup.firstPlayerChosen",
        {
          chooser,
          chosen: chosenPlayer,
        },
        { mode: "PUBLIC" },
        "action",
      ),
    );
  },

  available: ({ framework }) => {
    const resolvedPlayerIds = resolveRuntimePlayerIds({
      playerIds: framework.state.playerIds,
      _zonesPrivate: framework.state._zonesPrivate,
    });
    return resolvedPlayerIds.length > 0;
  },
};
