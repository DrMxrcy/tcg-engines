/**
 * Lorcana Runtime Game Definition
 *
 * MatchRuntimeConfig for the Lorcana engine.
 */

import type { Draft } from "mutative";
import type {
  BoardSetupContext,
  CardInstanceId,
  MoveExecutionContext,
  MoveRecord,
  PacketAnimationContext,
  PlayerId,
} from "#core";
import {
  filterMatchView,
  type FilteredMatchView,
  type MatchRuntimeConfig,
  type MatchState,
  type MatchStaticResources,
} from "#core";
import type { LorcanaCardDefinition } from "@tcg/lorcana-types";
import { createInitialLorcanaG } from "../types";
import { lorcanaRuntimeZones } from "../zones";
import { lorcanaRuntimeMoves } from "../runtime-moves";
import { withIdFieldChecks } from "../runtime-moves/move-input-ids";
import { createLorcanaRuntimeCardDeriver } from "../runtime-moves/state/runtime-card-derived";
import { lorcanaRuntimeFlow } from "../flow/runtime-flow-config";
import {
  collectChoiceCardIds,
  createHiddenIdCheck,
  filterLorcanaGForViewer,
  maskHiddenIds,
  getOfferedCardIds,
  isUnseenInk,
  projectLorcanaBoardView,
} from "./project-board";
import { isDeckZoneKey } from "./card-visibility";
import { buildConnectionState } from "./connection-state";
import { deriveLorcanaPacketAnimations } from "./lorcanaPacketAnimations";
import { buildZoneRegistry } from "../core/runtime/zone-registry";
import {
  applyMatchRulesToInitialG,
  normalizeLorcanaMatchRules,
  placeStartingInkwell,
  refillEmptyDecksAfterMove,
  validateStartingInkwellRule,
} from "../runtime-moves/state/match-rules";
import { placeCoconuts, validateCoconutRule } from "../runtime-moves/state/coconut-source";
import { getFaceupDeckTops } from "../runtime-moves/state/faceup-deck-tops";
import { offerFacedownUnderCards } from "../runtime-moves/state/facedown-under-cards";
import type { LorcanaG, LorcanaMatchRulesInput, LorcanaMatchState } from "../types";

const DECK_ZONE_ID = "deck" as const;

function isMoveToLocationBoardMoveAnimationPayload(
  payload: unknown,
): payload is { variant: "move-to-location" } {
  return (
    payload !== null &&
    typeof payload === "object" &&
    (payload as { variant?: unknown }).variant === "move-to-location"
  );
}

/** Every viewer sees the top card of a deck that is played with its top card faceup. */
function addFaceupDeckTops(
  view: FilteredMatchView,
  state: MatchState,
  staticResources: MatchStaticResources,
): void {
  const source = state.ctx.zones.private;
  const target = view.ctx.zones.private;
  if (!target) {
    return;
  }
  const tops = getFaceupDeckTops(source, state.ctx.playerIds, (cardId) => {
    const definitionId = staticResources.instances.get(cardId)?.definitionId;
    return definitionId
      ? (staticResources.cards.get(definitionId) as LorcanaCardDefinition | undefined)
      : undefined;
  });
  for (const cardId of tops) {
    const indexEntry = source.cardIndex[cardId];
    if (indexEntry) {
      target.cardIndex[cardId] ??= indexEntry;
    }
  }
}

function readFaceupDeckTops(context: MoveExecutionContext): string[] {
  const { state } = context.framework;
  return getFaceupDeckTops(state._zonesPrivate, state.playerIds, (cardId) =>
    context.cards.getDefinition(cardId as CardInstanceId),
  );
}

/** Deck cards an open prompt shows its chooser, such as the finds of a search. */
function readDeckCardsInPrompts(context: MoveExecutionContext): string[] {
  const { cardIndex } = context.framework.state._zonesPrivate;
  const { pendingEffects } = context.G as LorcanaG;
  return (pendingEffects ?? []).flatMap((entry) =>
    [...collectChoiceCardIds((entry as { selectionContext?: unknown }).selectionContext)].filter(
      (cardId) => isDeckZoneKey(cardIndex[cardId]?.zoneKey),
    ),
  );
}

/**
 * Run each move, then the two rules that wait for the move to finish: owners
 * may keep facedown cards that went from under a card to their discard (Scrooge
 * McDuck Coconut), and the match's empty-deck rule once the move has settled
 * (Pack Rush, CR 10.2.5, `matchRules.emptyDeck: "reshuffle-discard"`). A no-op
 * without that Coconut or that rule.
 *
 * A move that turns a top card faceup (Merlin's Cottage, Roz) or shows a player cards of a
 * deck to choose from can't be undone (CR 1.7.6.2).
 */
function withAfterMoveRules(moves: MoveRecord): MoveRecord {
  return Object.fromEntries(
    Object.entries(moves).map(([moveId, move]) => [
      moveId,
      {
        ...move,
        execute: (context: MoveExecutionContext) => {
          const shownBefore = readFaceupDeckTops(context);
          const offeredBefore = readDeckCardsInPrompts(context);
          move.execute(context);
          offerFacedownUnderCards(context);
          refillEmptyDecksAfterMove(context);
          if (readFaceupDeckTops(context).some((cardId) => !shownBefore.includes(cardId))) {
            context.framework.undo.markBarrier("reveal");
          }
          if (readDeckCardsInPrompts(context).some((cardId) => !offeredBefore.includes(cardId))) {
            context.framework.undo.markBarrier("search-hidden-zone");
          }
        },
      },
    ]),
  );
}

/**
 * Lorcana runtime game configuration
 */
export const lorcanaRuntimeConfig: MatchRuntimeConfig = {
  name: "Disney Lorcana TCG",

  setup: ({ players }) => {
    if (players.length < 2) {
      throw new Error("Lorcana requires at least 2 players");
    }

    return createInitialLorcanaG(
      players[0].id as PlayerId,
      players[1].id as PlayerId,
      ...players.slice(2).map((player) => player.id as PlayerId),
    );
  },

  boardSetup: (draft: Draft<MatchState>, ctx: BoardSetupContext) => {
    const { players, staticResources, random } = ctx;
    if (typeof staticResources.instances.entries !== "function") {
      return;
    }

    for (const player of players) {
      const deckZoneId = `${DECK_ZONE_ID}:${player.id}`;
      const deckCards =
        draft.ctx.zones.private.zoneCards[deckZoneId] ??
        (draft.ctx.zones.private.zoneCards[deckZoneId] = []);
      const instanceIds: string[] = [];
      for (const record of staticResources.instances.entries()) {
        if (record.ownerID === player.id) {
          instanceIds.push(record.instanceId);
        }
      }
      const shuffledIds = random.shuffle([...instanceIds]);
      for (let i = 0; i < shuffledIds.length; i++) {
        const cardId = shuffledIds[i];
        deckCards.push(cardId);
        draft.ctx.zones.private.cardIndex[cardId] = {
          zoneKey: deckZoneId,
          index: deckCards.length - 1,
          ownerID: player.id as PlayerId,
          controllerID: player.id as PlayerId,
        };
      }

      const summary =
        draft.ctx.zones.public.zoneSummaries[deckZoneId] ??
        (draft.ctx.zones.public.zoneSummaries[deckZoneId] = { revision: 0, count: 0 });
      summary.revision = 1;
      summary.count = deckCards.length;
    }
  },

  moves: withAfterMoveRules(withIdFieldChecks(lorcanaRuntimeMoves)),
  flow: lorcanaRuntimeFlow,
  zones: lorcanaRuntimeZones,

  // This filters MatchState removing private information from it
  playerView: (state, roleCtx, staticResources) => {
    // playerView only affects filtered/client-facing state snapshots.
    // Authoritative server projections are built from full state directly.
    const offeredCardIds = getOfferedCardIds(state, roleCtx);
    const view = filterMatchView(
      state,
      roleCtx,
      buildZoneRegistry(lorcanaRuntimeZones, state.ctx.playerIds),
      offeredCardIds,
    );
    if (staticResources && roleCtx.role !== "judge") {
      addFaceupDeckTops(view, state, staticResources);
    }
    if (roleCtx.role !== "judge" && view.ctx.zones.private) {
      // A card in play keeps effects whose source may be back in a hidden hand or deck.
      view.ctx.zones.private.cardMeta = maskHiddenIds(
        view.ctx.zones.private.cardMeta,
        createHiddenIdCheck(state, roleCtx, offeredCardIds),
      );
    }
    return { ...view, G: filterLorcanaGForViewer(state, roleCtx, offeredCardIds) };
  },

  // A player names no card they can't see by its id: ink they never saw has a slot (CR 7.5.4), and
  // the hand of another player none. Only their own message is checked: bots and the server
  // itself name every card by its id.
  readClientInput: (state, playerId, input, moveId) => {
    const roleCtx = { role: "player", playerID: playerId } as const;
    const named = [...collectChoiceCardIds(input)];
    const isHidden = createHiddenIdCheck(state, roleCtx, getOfferedCardIds(state, roleCtx));
    if (!named.some(isHidden)) return { input, namesHiddenCard: false };
    // A card on a deck may be named: a look at it can be answered while the card is played.
    const isInUnseenHand = (id: string) =>
      state.ctx.zones.private.cardIndex[id]?.zoneKey?.startsWith("hand:") === true && isHidden(id);
    // Not refused here: a refusal of an id the move does not read would tell where the card is.
    const hide = (value: unknown): unknown => {
      if (typeof value === "string") {
        return isInUnseenHand(value) || isUnseenInk(state, roleCtx, value)
          ? `unknown:${value}`
          : value;
      }
      if (Array.isArray(value)) return value.map(hide);
      if (!value || typeof value !== "object") return value;
      return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, hide(child)]));
    };
    const read = hide(input) as typeof input;
    // An answer to a look can name every card it may, so it holds no guess.
    const withoutGuess =
      moveId === "resolveEffect" ? undefined : withoutUnseenPlacements(read, isHidden);
    return { input: read, namesHiddenCard: true, ...(withoutGuess ? { withoutGuess } : {}) };
  },

  connectionState: (state, roleCtx, staticResources) =>
    buildConnectionState(
      state as LorcanaMatchState,
      lorcanaRuntimeConfig.playerView(state, roleCtx, staticResources),
      roleCtx,
    ),

  maskForViewer: (states, roleCtx, value) => {
    const checks = states.map((state) =>
      createHiddenIdCheck(state, roleCtx, getOfferedCardIds(state, roleCtx)),
    );
    return maskHiddenIds(value, (id) => checks.every((isHidden) => isHidden(id)));
  },

  // This return ALL the data the UI needs to render the board.
  projectBoard: (state, roleCtx, staticResources, projectionCtx) => {
    return projectLorcanaBoardView(
      state,
      roleCtx,
      staticResources,
      projectionCtx,
    ) as unknown as FilteredMatchView;
  },

  derivePacketAnimations: (context: PacketAnimationContext) => {
    const animations = deriveLorcanaPacketAnimations(context);
    // Temporarily disable all animations except pass-turn, challenge, and targeted actions.
    return animations.filter(
      (anim) =>
        anim.kind === "lorcana.turnChange" ||
        anim.kind === "lorcana.challenge" ||
        anim.kind === "lorcana.action" ||
        (anim.kind === "lorcana.boardMove" &&
          isMoveToLocationBoardMoveAnimationPayload(anim.payload)),
    );
  },

  // deriveRuntimeCard powers runtime card query APIs (cards.get/require) and derived methods.
  // It does not alter the raw EngineBoardProjection builder output.
  deriveRuntimeCard: createLorcanaRuntimeCardDeriver(),
};

/**
 * The input of a play or a trigger without where to place cards nobody showed this player yet;
 * undefined when it places none. Refusing only wrong guesses would tell what is on a deck.
 */
function withoutUnseenPlacements<T>(input: T, isHidden: (id: string) => boolean): T | undefined {
  const move = input as { args?: Record<string, unknown> } | undefined;
  const args = move?.args;
  if (!args || typeof args !== "object") return undefined;
  const drop = (answer: unknown): Record<string, unknown> | undefined => {
    if (!answer || typeof answer !== "object" || !("destinations" in answer)) return undefined;
    const { destinations, ...rest } = answer;
    const isGuess = [...collectChoiceCardIds(destinations)].some(
      (id) => id.startsWith("unknown:") || isHidden(id),
    );
    return isGuess ? rest : undefined;
  };
  const params = drop(args.params);
  const own = drop(args) ?? (params && args);
  return own ? { ...input, args: { ...own, ...(params ? { params } : {}) } } : undefined;
}

/**
 * Apply match rule options (e.g. Pack Rush, CR 10.2) to a runtime config: the
 * rules are stored in the initial `G`, and a starting inkwell is placed by
 * `boardSetup`. Returns `config` itself when `input` is undefined, so a match
 * created without options uses the unchanged config.
 *
 * @param owners - card instance ids owned by each player, to check `card-ids`
 * @throws Error when an option is invalid.
 */
export function withLorcanaMatchRules(
  config: MatchRuntimeConfig,
  input: LorcanaMatchRulesInput | undefined,
  playerIds: readonly string[],
  owners: Readonly<Record<string, readonly string[]>>,
): MatchRuntimeConfig {
  if (!input) {
    return config;
  }

  const rules = normalizeLorcanaMatchRules(input);
  const startingInkwell = input.startingInkwell;
  if (startingInkwell) {
    validateStartingInkwellRule(startingInkwell, playerIds, owners);
  }
  const coconut = input.coconut;
  if (coconut) {
    validateCoconutRule(coconut, playerIds, owners, startingInkwell);
  }

  const baseSetup = config.setup;
  const baseBoardSetup = config.boardSetup;
  return {
    ...config,
    ...(rules ? { setup: (args) => applyMatchRulesToInitialG(baseSetup(args), rules) } : {}),
    ...(startingInkwell || coconut
      ? {
          boardSetup: (draft, ctx) => {
            baseBoardSetup?.(draft, ctx);
            const ids = ctx.players.map((player) => player.id);
            // Coconuts leave the deck first, so a deck-top starting inkwell never takes one.
            if (coconut) {
              placeCoconuts(draft, ids, coconut);
            }
            if (startingInkwell) {
              placeStartingInkwell(draft, ids, startingInkwell);
            }
          },
        }
      : {}),
  };
}
