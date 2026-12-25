import {
  buildEngineProjectionSnapshot,
  type EngineBoardProjection,
  type RuntimeBoardProjectionContext,
  type ViewRoleContext,
  type MatchStaticResources,
  type CardInstanceId,
  type PlayerId,
} from "#core";
import type { FrameworkStateSnapshot, RuntimeCardWithDefinition } from "../core/runtime";
import { resolvePriorityPlayer } from "../core/runtime/match-runtime.priority";
import { resolveTurnOwnerId } from "../core/runtime/turn-owner";
import {
  createCardQueryAPIForState,
  createTimeQueryAPI,
  createZoneQueryAPI,
} from "../core/runtime/match-runtime.apis";
import type {
  LorcanaCard,
  LorcanaCardDefinition,
  LorcanaCardMeta,
  LorcanaG,
  LorcanaMatchState,
  LorcanaProjectedBoardView,
  LorcanaProjectedCard,
  LorcanaProjectedCardId,
  ProjectedLorcanaCardDerived,
  LorcanaProjectedPlayerBoard,
} from "../types";
import { buildResolutionSelectionContext } from "../runtime-moves/resolution/action-effects/selection-context";
import { evaluateActionCondition } from "../runtime-moves/resolution/action-effects/action-condition-evaluator";
import { getLegalOrOptionIndices } from "../runtime-moves/resolution/action-effects/composed-effect-resolver";
import type { ActionResolutionInput } from "../runtime-moves/resolution/action-effects/types";
import { getNextBagResolver } from "../triggered-abilities";
import { getActivePlayFromUnderPermissions } from "../runtime-moves/effects/play-from-under-permissions";
import type { ResolutionSelectionRuntimeContext } from "../runtime-moves/resolution/action-effects/selection-context";
import {
  canInkThisTurn,
  createLorcanaRuntimeCardDeriver,
} from "../runtime-moves/state/runtime-card-derived";
import { DEFAULT_LORE_TO_WIN } from "../runtime-moves/state/game-state-check";
import { getBaseLoreToWin } from "../runtime-moves/state/match-rules";
import { isCoconutZoneKey } from "../runtime-moves/state/coconut-source";
import { keepsDeckTopFaceup } from "../runtime-moves/state/faceup-deck-tops";
import type { StateScopedValueCache } from "../core/runtime/state-scoped-value-cache";
import { getOrBuildCommittedStateRegistry } from "../rules/static-effect-registry-cache";
import { buildZoneRegistry } from "../core/runtime/zone-registry";
import { lorcanaRuntimeZones } from "../zones";
import { isCardVisibleToRole, isCardVisibleViaReveal, isDeckZoneKey } from "./card-visibility";

export type LorcanaBoardProjection = EngineBoardProjection;

const EMPTY_QUERY_API = {
  getActionIntents: () => [],
  getLegalActions: () => [],
  explainIllegal: () => undefined,
};

function resolveTurnPlayer(state: LorcanaMatchState): PlayerId | null {
  return resolveTurnOwnerId(state.ctx, state.G) ?? null;
}

function createSelectionRuntimeContext(
  state: LorcanaMatchState,
  staticResources: MatchStaticResources,
  roleCtx: ViewRoleContext,
  runtimeCardCache?: StateScopedValueCache<ProjectedLorcanaCardDerived>,
): ResolutionSelectionRuntimeContext {
  const actorPlayerId =
    roleCtx.role === "player" ? (roleCtx.playerID as PlayerId | undefined) : undefined;
  const frameworkState: FrameworkStateSnapshot = {
    priority: state.ctx.priority,
    status: state.ctx.status,
    _zonesPrivate: state.ctx.zones.private,
    _zonesPublic: state.ctx.zones.public,
    playerIds: [...state.ctx.playerIds] as PlayerId[],
    turn: state.ctx.status.turn ?? 0,
    phase: state.ctx.status.phase,
    step: state.ctx.status.step,
    gameSegment: state.ctx.status.gameSegment,
    currentPlayer: resolveTurnPlayer(state) ?? (state.ctx.priority.holder as PlayerId | undefined),
    stateID: state.ctx._stateID,
    matchID: state.ctx.matchID,
    gameID: state.ctx.gameID,
    gameEnded: state.ctx.status.gameEnded,
  };
  const selectionGetDefn = (instanceId: string) => {
    const record = staticResources.instances.get(instanceId);
    const defId = record?.definitionId;
    return defId
      ? (staticResources.cards.get(defId) as LorcanaCardDefinition | undefined)
      : undefined;
  };
  // Projection paths run outside move execution, so `state` is the raw
  // projection state rather than a `MoveRegistryCtx`; the registry is the one
  // shared by the committed state (built fresh for any other state).
  const selectionRegistry = getOrBuildCommittedStateRegistry({
    state,
    definitionsKey: staticResources,
    getDefinitionByInstanceId: selectionGetDefn,
  });
  const rawCards = createCardQueryAPIForState(
    state,
    staticResources,
    createLorcanaRuntimeCardDeriver(selectionRegistry),
    actorPlayerId,
    runtimeCardCache,
  );
  const adaptRuntimeCard = (runtimeCard: RuntimeCardWithDefinition): RuntimeCardWithDefinition => ({
    ...runtimeCard,
    definition: runtimeCard.definition as LorcanaCard,
  });
  const projectRuntimeCard = <TResult>(
    runtimeCard: RuntimeCardWithDefinition,
    projector?: (card: RuntimeCardWithDefinition) => TResult,
  ): TResult => {
    const adaptedRuntimeCard = adaptRuntimeCard(runtimeCard);
    return projector ? projector(adaptedRuntimeCard) : (adaptedRuntimeCard as TResult);
  };
  const cards: ResolutionSelectionRuntimeContext["cards"] = {
    get: (cardId) => {
      const runtimeCard = rawCards.get(cardId);
      return runtimeCard ? adaptRuntimeCard(runtimeCard as RuntimeCardWithDefinition) : undefined;
    },
    require: (cardId) => {
      const runtimeCard = rawCards.get(cardId);
      if (!runtimeCard) {
        throw new Error(`Unknown card: ${cardId}`);
      }
      return adaptRuntimeCard(runtimeCard as RuntimeCardWithDefinition);
    },
    getDefinition: (cardId) => rawCards.getDefinition(cardId) as LorcanaCard | undefined,
    getDefinitionById: (definitionId) =>
      rawCards.getDefinitionById(definitionId) as LorcanaCard | undefined,
    getMeta: (cardId) => rawCards.getMeta(cardId),
    inZone: (zoneId) =>
      rawCards
        .inZone(zoneId)
        .map((runtimeCard) => adaptRuntimeCard(runtimeCard as RuntimeCardWithDefinition)),
    queryTargetDsl: rawCards.queryTargetDsl
      ? (targetDsl, projector) =>
          rawCards.queryTargetDsl?.(targetDsl, (runtimeCard) =>
            projectRuntimeCard(runtimeCard as RuntimeCardWithDefinition, projector),
          ) ?? []
      : undefined,
    queryRuntime: (targetDsl, projector) =>
      rawCards.queryRuntime(targetDsl, (runtimeCard) =>
        projectRuntimeCard(runtimeCard as RuntimeCardWithDefinition, projector),
      ),
  };
  const zones = createZoneQueryAPI(
    state,
    rawCards,
    buildZoneRegistry(lorcanaRuntimeZones, state.ctx.playerIds),
  );
  const time = createTimeQueryAPI(state);
  const framework: ResolutionSelectionRuntimeContext["framework"] = {
    state: frameworkState,
    zones,
    time,
    cards,
  };

  return {
    G: state.G,
    playerId: actorPlayerId,
    framework,
    cards,
  };
}

function buildVisibleCard(args: {
  cardId: string;
  zone: LorcanaProjectedCard["zone"];
  rawBoard: LorcanaBoardProjection;
  rawCards: ReturnType<typeof createCardQueryAPIForState>;
}): LorcanaProjectedCard {
  const { cardId, zone, rawBoard, rawCards } = args;
  const projection = rawBoard.cards[cardId];
  const runtimeCard = rawCards.require(cardId) as RuntimeCardWithDefinition &
    ProjectedLorcanaCardDerived;

  return {
    id: cardId as CardInstanceId,
    ownerId: runtimeCard.ownerID as PlayerId,
    zone,
    controllerId: runtimeCard.controllerID as PlayerId,
    zoneIndex: projection?.zoneIndex,
    definitionId: runtimeCard.definitionId,
    atLocationId: runtimeCard.meta.atLocationId as CardInstanceId | undefined,
    cardsUnder: Array.isArray(runtimeCard.meta.cardsUnder)
      ? [...(runtimeCard.meta.cardsUnder as CardInstanceId[])]
      : undefined,
    stackParentId: runtimeCard.meta.stackParentId as CardInstanceId | undefined,
    playedViaShift: runtimeCard.meta.playedViaShift === true ? true : undefined,
    publicFaceState:
      runtimeCard.meta.publicFaceState === "faceUp" ||
      runtimeCard.meta.publicFaceState === "faceDown"
        ? (runtimeCard.meta.publicFaceState as "faceUp" | "faceDown")
        : undefined,
    strength: runtimeCard.strength,
    willpower: runtimeCard.willpower,
    lore: runtimeCard.lore,
    playCost: runtimeCard.playCost,
    shiftInkCost: runtimeCard.shiftInkCost,
    shiftPlayCost: runtimeCard.shiftPlayCost,
    moveCost: runtimeCard.moveCost,
    damage: runtimeCard.damage,
    exerted: runtimeCard.exerted,
    drying: runtimeCard.drying,
    canBePutInInkwell: runtimeCard.canBePutInInkwell,
    hasSupport: runtimeCard.hasSupport,
    hasRush: runtimeCard.hasRush,
    hasReckless: runtimeCard.hasReckless,
    hasEvasive: runtimeCard.hasEvasive,
    hasQuestRestriction: runtimeCard.hasQuestRestriction,
    hasChallengeRestriction: runtimeCard.hasChallengeRestriction,
    fullName: runtimeCard.fullName,
    cardType: runtimeCard.definition.cardType,
    keywords: runtimeCard.keywords,
    keywordValues: runtimeCard.keywordValues,
    classifications: runtimeCard.classifications,
    temporaryAbilities: runtimeCard.temporaryAbilities,
    temporaryAbilityStarts: runtimeCard.temporaryAbilityStarts,
    temporaryRestrictions: runtimeCard.temporaryRestrictions,
    temporaryRestrictionStarts: runtimeCard.temporaryRestrictionStarts,
    grantedAbilityTextEntries: runtimeCard.grantedAbilityTextEntries,
    keywordGrantSources: runtimeCard.keywordGrantSources,
    statModifierSources: runtimeCard.statModifierSources,
  };
}

/**
 * A card this viewer may not identify: its position and, in play areas where that is
 * public, whether it is exerted; never its real id unless `keepsId`, nor a value derived
 * from its definition.
 */
function buildHiddenCard(args: {
  zone: LorcanaProjectedCard["zone"];
  ownerId: PlayerId;
  slotIndex: number;
  rawCardId?: string;
  keepsId?: boolean;
  rawBoard: LorcanaBoardProjection;
}): LorcanaProjectedCard {
  const { zone, ownerId, slotIndex, rawCardId, keepsId, rawBoard } = args;
  const id =
    keepsId && rawCardId
      ? (rawCardId as CardInstanceId)
      : (`hidden:${zone}:${ownerId}:${slotIndex}` as const);
  const position = { id, ownerId, zone, zoneIndex: slotIndex, hidden: true };
  if (!rawCardId) {
    return position;
  }

  const meta = rawBoard.cards[rawCardId]?.meta as LorcanaCardMeta | undefined;
  return { ...position, exerted: meta?.state === "exerted" };
}

function projectTimerView(
  state: LorcanaMatchState,
  serverTimestamp: number,
): LorcanaProjectedBoardView["timerView"] {
  const time = state.ctx.time;

  if (time.mode === "none") {
    return { serverTimestamp };
  }

  // Chess and dynamic modes support the per-decision cap and expose
  // isInNegativeTime / timeoutCount on the per-player state. Priority mode has
  // none of these, so we default them.
  const hasDecisionCap = time.mode === "chess" || time.mode === "dynamic";
  const configMaxDecisionTimeMs = hasDecisionCap ? time.config.maxDecisionTimeMs : undefined;
  const graceMs = time.config.graceMs;
  const accumulatedMs = hasDecisionCap ? (time.activePlayerAccumulatedMs ?? 0) : undefined;

  const players: LorcanaProjectedBoardView["timerView"]["players"] = {};

  for (const playerId of state.ctx.playerIds) {
    const playerState = time.players[String(playerId)];
    const isRunning = time.running && time.activePlayerID === playerId;

    players[String(playerId)] = {
      reserveMsRemaining: playerState?.reserveMsRemaining ?? 0,
      graceMs,
      isRunning,
      startedAtMs: isRunning ? time.startedAtMs : undefined,
      timeoutCount: playerState && "timeoutCount" in playerState ? playerState.timeoutCount : 0,
      isInNegativeTime:
        playerState && "isInNegativeTime" in playerState ? playerState.isInNegativeTime : false,
      activePlayerAccumulatedMs: isRunning ? accumulatedMs : undefined,
      maxDecisionTimeMs: isRunning ? configMaxDecisionTimeMs : undefined,
    };
  }

  return {
    serverTimestamp,
    players,
  };
}

function sanitizeProjectedBagPayload(
  value: unknown,
  state: LorcanaMatchState,
  roleCtx: ViewRoleContext,
): unknown {
  if (Array.isArray(value)) {
    return value.map((entry) => sanitizeProjectedBagPayload(entry, state, roleCtx));
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  const sanitized: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value)) {
    // Engine-internal trigger bookkeeping (CR 7.1.6 zone check, CR 6.2.3 entrant state):
    // never projected, judge included.
    if (key === "zonesAtTrigger" || key === "subjectStateAtPlay") {
      continue;
    }
    if (
      roleCtx.role !== "judge" &&
      key === "subjectCardId" &&
      typeof child === "string" &&
      !isCardVisibleToRole(state, child, roleCtx)
    ) {
      continue;
    }

    sanitized[key] = sanitizeProjectedBagPayload(child, state, roleCtx);
  }

  return sanitized;
}

function isHiddenCardReference(
  value: unknown,
  state: LorcanaMatchState,
  roleCtx: ViewRoleContext,
): boolean {
  return (
    typeof value === "string" &&
    Object.hasOwn(state.ctx.zones.private.cardIndex, value) &&
    !isCardVisibleToRole(state, value, roleCtx)
  );
}

/**
 * Removes every reference to a card the viewer cannot see: card-id strings,
 * card-id keys, and array entries describing such a card (`{ cardId, label, cost, ... }`).
 * Used on pending choices the viewer is not making, so another player's private
 * look (scry, deck search, look at a hand) does not reach their board, and on the
 * viewer's own choices for everything but the cards the choice offers them.
 */
function redactHiddenCardReferences(
  value: unknown,
  state: LorcanaMatchState,
  roleCtx: ViewRoleContext,
  offeredCardIds: ReadonlySet<string> = new Set(),
): unknown {
  const isHidden = (candidate: unknown): boolean =>
    isHiddenCardReference(candidate, state, roleCtx) && !offeredCardIds.has(candidate as string);
  if (Array.isArray(value)) {
    const redacted: unknown[] = [];
    for (const entry of value) {
      if (isHidden(entry)) {
        continue;
      }
      if (
        entry &&
        typeof entry === "object" &&
        !Array.isArray(entry) &&
        isHidden((entry as Record<string, unknown>).cardId)
      ) {
        continue;
      }
      redacted.push(redactHiddenCardReferences(entry, state, roleCtx, offeredCardIds));
    }
    return redacted;
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  const redacted: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value)) {
    if (isHidden(key) || isHidden(child)) {
      continue;
    }
    redacted[key] = redactHiddenCardReferences(child, state, roleCtx, offeredCardIds);
  }
  return redacted;
}

function isViewerTheChooser(roleCtx: ViewRoleContext, chooserId: unknown): boolean {
  return (
    roleCtx.role === "player" && typeof chooserId === "string" && roleCtx.playerID === chooserId
  );
}

/**
 * Removes every card id the predicate marks hidden from a G subtree: plain id strings,
 * composite strings and keys that embed one as a `:`-separated segment (usage-ledger keys
 * such as `${turn}:${sourceId}:${abilityId}`), and array entries describing such a card.
 */
function redactHiddenIdsInG(value: unknown, isHidden: (id: string) => boolean): unknown {
  const embedsHiddenId = (candidate: unknown): boolean =>
    typeof candidate === "string" && candidate.split(":").some(isHidden);

  if (Array.isArray(value)) {
    const redacted: unknown[] = [];
    for (const entry of value) {
      if (embedsHiddenId(entry)) {
        continue;
      }
      if (
        entry &&
        typeof entry === "object" &&
        !Array.isArray(entry) &&
        embedsHiddenId((entry as Record<string, unknown>).cardId)
      ) {
        continue;
      }
      redacted.push(redactHiddenIdsInG(entry, isHidden));
    }
    return redacted;
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  const redacted: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value)) {
    if (embedsHiddenId(key) || embedsHiddenId(child)) {
      continue;
    }
    redacted[key] = redactHiddenIdsInG(child, isHidden);
  }
  return redacted;
}

/**
 * Names every hidden card in the value `hidden:card`, also inside composite strings and keys.
 * For lasting effects, whose source may have gone back to a hidden zone: the effect stays
 * public, and a missing source would read as "no source" to code that checks it.
 */
export function maskHiddenIds<T>(value: T, isHidden: (id: string) => boolean): T {
  if (typeof value === "string") {
    const segments = value.split(":");
    return (
      segments.some(isHidden)
        ? segments.map((segment) => (isHidden(segment) ? "hidden:card" : segment)).join(":")
        : value
    ) as T;
  }
  if (Array.isArray(value)) {
    return value.map((entry) => maskHiddenIds(entry, isHidden)) as T;
  }
  if (!value || typeof value !== "object") {
    return value;
  }
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [
      maskHiddenIds(key, isHidden),
      maskHiddenIds(child, isHidden),
    ]),
  ) as T;
}

/** Whether this viewer may not learn the id: not visible to them, and not in their prompt. */
export function createHiddenIdCheck(
  state: LorcanaMatchState,
  roleCtx: ViewRoleContext,
  offeredCardIds: ReadonlySet<string>,
): (id: string) => boolean {
  return (id) => !offeredCardIds.has(id) && isHiddenCardReference(id, state, roleCtx);
}

/** Card ids a pending choice shows its chooser (the looked-at or candidate cards). */
export function collectChoiceCardIds(
  selectionContext: unknown,
  ids = new Set<string>(),
): Set<string> {
  if (typeof selectionContext === "string") {
    ids.add(selectionContext);
  } else if (Array.isArray(selectionContext)) {
    for (const entry of selectionContext) collectChoiceCardIds(entry, ids);
  } else if (selectionContext && typeof selectionContext === "object") {
    for (const child of Object.values(selectionContext)) collectChoiceCardIds(child, ids);
  }
  return ids;
}

/** Facedown ink this player never saw: a slot to them, until the game is over (CR 7.5.4). */
export function isUnseenInk(
  state: LorcanaMatchState,
  roleCtx: ViewRoleContext,
  cardId: string,
): boolean {
  if (roleCtx.role !== "player" || state.ctx.status.gameEnded === true) return false;
  const { cardIndex, cardMeta } = state.ctx.zones.private;
  const zoneKey = Object.hasOwn(cardIndex, cardId) ? cardIndex[cardId]?.zoneKey : undefined;
  return (
    zoneKey?.startsWith("inkwell:") === true &&
    (zoneKey !== `inkwell:${roleCtx.playerID}` ||
      (cardMeta[cardId] as LorcanaCardMeta | undefined)?.unseenInk === true) &&
    !isCardVisibleToRole(state, cardId, roleCtx)
  );
}

/** Names the ink the viewer never saw by its slot, the id it has on their board. */
function nameUnseenInkBySlot<T>(value: T, state: LorcanaMatchState, roleCtx: ViewRoleContext): T {
  if (typeof value === "string") {
    if (!isUnseenInk(state, roleCtx, value)) return value;
    const { cardIndex, zoneCards } = state.ctx.zones.private;
    const zoneKey = cardIndex[value]!.zoneKey;
    return `hidden:${zoneKey}:${zoneCards[zoneKey]?.indexOf(value as string as CardInstanceId)}` as T;
  }
  if (Array.isArray(value)) {
    return value.map((entry) => nameUnseenInkBySlot(entry, state, roleCtx)) as T;
  }
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, nameUnseenInkBySlot(child, state, roleCtx)]),
  ) as T;
}

/** The cards this viewer is choosing among in an open prompt, without the ink they never saw. */
export function getOfferedCardIds(
  state: LorcanaMatchState,
  roleCtx: ViewRoleContext,
): ReadonlySet<string> {
  const offered = new Set<string>();
  const { pendingEffects, triggeredAbilities } = state.G;
  for (const entry of [...pendingEffects, ...triggeredAbilities.bag.items] as readonly {
    chooserId?: unknown;
    controllerId?: unknown;
    selectionContext?: unknown;
  }[]) {
    if (isViewerTheChooser(roleCtx, entry.chooserId ?? entry.controllerId)) {
      collectChoiceCardIds(entry.selectionContext, offered);
    }
  }
  for (const cardId of offered) {
    if (isUnseenInk(state, roleCtx, cardId)) offered.delete(cardId);
  }
  return offered;
}

/**
 * The game state G as a viewer may see it (`playerView` / `getFilteredView`). Bag items
 * and pending effects drop engine-internal trigger bookkeeping; every hidden card id is
 * removed, including ids embedded in composite keys, except that the chooser of a pending
 * choice keeps the cards that choice shows them. Trigger registrations whose source card the
 * viewer cannot see are dropped, since their ability identifies the card. The judge sees G
 * unchanged. The projected board (projectLorcanaBoardView) does not use this.
 */
export function filterLorcanaGForViewer(
  state: LorcanaMatchState,
  roleCtx: ViewRoleContext,
  offeredCardIds: ReadonlySet<string> = getOfferedCardIds(state, roleCtx),
): LorcanaG {
  if (roleCtx.role === "judge") {
    return state.G;
  }

  const isHidden = createHiddenIdCheck(state, roleCtx, offeredCardIds);
  const redact = <T>(value: T): T => redactHiddenIdsInG(value, isHidden) as T;

  const filterChoice = <T extends { chooserId?: unknown; controllerId?: unknown }>(entry: T): T => {
    const sanitized = sanitizeProjectedBagPayload(entry, state, roleCtx) as T;
    return redact(
      isViewerTheChooser(roleCtx, entry.chooserId ?? entry.controllerId)
        ? nameUnseenInkBySlot(sanitized, state, roleCtx)
        : sanitized,
    );
  };

  // Conditions count these cards ("if you've put a card under her this turn"), so a hidden one
  // stays under the id of its slot in the filtered zones, which has an owner but no name. In a
  // deck the slot would tell its position. The parents in the second list are cards in play.
  const { cardIndex, zoneCards } = state.ctx.zones.private;
  const nameless = (cardIds: readonly CardInstanceId[]): CardInstanceId[] =>
    cardIds.map((id, index) => {
      if (!isHidden(id)) return id;
      const zoneKey = cardIndex[id]!.zoneKey;
      const slot = /^(inkwell|limbo):/.test(zoneKey)
        ? `${zoneKey}:${zoneCards[zoneKey]?.indexOf(id)}`
        : `card:${index}`;
      return `hidden:${slot}` as CardInstanceId;
    });

  const { pendingEffects, triggeredAbilities, turnMetadata, ...rest } = state.G;
  const { bag, registrations, ...triggerState } = triggeredAbilities;
  return {
    ...redact(rest),
    turnMetadata: {
      ...redact(turnMetadata),
      // Every list here holds card ids and is counted by some condition or limit.
      ...Object.fromEntries(
        Object.entries(turnMetadata ?? {})
          .filter(([, cardIds]) => Array.isArray(cardIds))
          .map(([list, cardIds]) => [list, nameless(cardIds as CardInstanceId[])]),
      ),
      ...(turnMetadata?.cardsUnderThisTurn
        ? {
            cardsUnderThisTurn: Object.fromEntries(
              Object.entries(turnMetadata.cardsUnderThisTurn)
                .filter(([parentId]) => !isHidden(parentId))
                .map(([parentId, cardIds]) => [parentId, nameless(cardIds)]),
            ),
          }
        : {}),
    },
    triggeredAbilities: {
      ...redact(triggerState),
      registrations: redact(
        registrations.filter((registration) => !isHidden(registration.sourceId)),
      ),
      bag: { ...bag, items: bag.items.map(filterChoice) },
    },
    pendingEffects: pendingEffects.map(filterChoice),
  };
}

function isTopDeckCardVisibleViaStaticEffect(args: {
  state: LorcanaMatchState;
  staticResources: MatchStaticResources;
  rawBoard: LorcanaBoardProjection;
  targetPlayerId: PlayerId;
}): boolean {
  const { state, staticResources, rawBoard, targetPlayerId } = args;

  for (const [sourceId, entry] of Object.entries(state.ctx.zones.private.cardIndex)) {
    const zoneKey = entry?.zoneKey;
    // Cards in play and Coconuts (Coconut format) are static ability sources.
    if (
      typeof zoneKey !== "string" ||
      (zoneKey !== "play" && !zoneKey.startsWith("play:") && !isCoconutZoneKey(zoneKey))
    ) {
      continue;
    }

    const definitionId =
      rawBoard.cards[sourceId]?.definitionId ??
      staticResources.instances.get(sourceId)?.definitionId;
    const definition = definitionId
      ? (staticResources.cards.get(definitionId) as LorcanaCardDefinition | undefined)
      : undefined;
    if (!definition) {
      continue;
    }

    if (keepsDeckTopFaceup(definition, entry.controllerID, targetPlayerId)) {
      return true;
    }
  }

  return false;
}

function projectPlayerBoard(args: {
  state: LorcanaMatchState;
  rawBoard: LorcanaBoardProjection;
  staticResources: MatchStaticResources;
  roleCtx: ViewRoleContext;
  playerId: PlayerId;
  cards: Record<string, LorcanaProjectedCard>;
  rawCards: ReturnType<typeof createCardQueryAPIForState>;
  offeredCardIds: ReadonlySet<string>;
}): LorcanaProjectedPlayerBoard {
  const { state, rawBoard, staticResources, roleCtx, playerId, cards, rawCards, offeredCardIds } =
    args;
  const actorPlayerId =
    roleCtx.role === "player" ? (roleCtx.playerID as PlayerId | undefined) : undefined;
  const registerCard = (projectedCard: LorcanaProjectedCard): LorcanaProjectedCardId => {
    cards[String(projectedCard.id)] = projectedCard;
    return projectedCard.id;
  };

  const canSeeHand = actorPlayerId === playerId;
  const handZone = rawBoard.zones[`hand:${playerId}`];
  const playZone = rawBoard.zones[`play:${playerId}`];
  const inkwellZone = rawBoard.zones[`inkwell:${playerId}`];
  const discardZone = rawBoard.zones[`discard:${playerId}`];
  const deckZone = rawBoard.zones[`deck:${playerId}`];
  const limboZone = rawBoard.zones[`limbo:${playerId}`];
  const commandZone = rawBoard.zones[`command:${playerId}`];
  const collectionZone = rawBoard.zones[`collection:${playerId}`];
  const authoritativeDeckCards = state.ctx.zones.private.zoneCards[`deck:${playerId}`] as
    | string[]
    | undefined;
  const indexedTopDeckCardId =
    authoritativeDeckCards === undefined || authoritativeDeckCards.length === 0
      ? (Object.entries(state.ctx.zones.private.cardIndex).reduce<{
          cardId?: string;
          index: number;
        }>(
          (best, [cardId, entry]) => {
            if (entry?.zoneKey !== `deck:${playerId}`) {
              return best;
            }

            const index = typeof entry.index === "number" ? entry.index : -1;
            return index > best.index ? { cardId, index } : best;
          },
          { cardId: undefined, index: -1 },
        ).cardId ?? undefined)
      : undefined;
  const topDeckCardId = isTopDeckCardVisibleViaStaticEffect({
    state,
    staticResources,
    rawBoard,
    targetPlayerId: playerId,
  })
    ? Array.isArray(authoritativeDeckCards) && authoritativeDeckCards.length > 0
      ? authoritativeDeckCards[authoritativeDeckCards.length - 1]
      : indexedTopDeckCardId
    : undefined;

  const hand = (handZone?.cards ?? []).map((cardId, index) => {
    if (canSeeHand || isCardVisibleViaReveal(state, cardId, roleCtx)) {
      return registerCard(
        buildVisibleCard({
          cardId,
          zone: "hand",
          rawBoard,
          rawCards,
        }),
      );
    }

    return registerCard(
      buildHiddenCard({
        zone: "hand",
        ownerId: playerId,
        slotIndex: index,
        rawBoard,
      }),
    );
  });

  const play = (playZone?.cards ?? []).map((cardId) =>
    registerCard(
      buildVisibleCard({
        cardId,
        zone: "play",
        rawBoard,
        rawCards,
      }),
    ),
  );

  const inkwell = Array.from({ length: inkwellZone?.count ?? 0 }, (_, index) => {
    const cardId = inkwellZone?.cards[index];
    if (cardId && isCardVisibleViaReveal(state, cardId, roleCtx)) {
      return registerCard(
        buildVisibleCard({
          cardId,
          zone: "inkwell",
          rawBoard,
          rawCards,
        }),
      );
    }

    return registerCard(
      buildHiddenCard({
        zone: "inkwell",
        ownerId: playerId,
        slotIndex: index,
        rawCardId: cardId,
        // No name for anyone (CR 7.5.4). The owner keeps the id: the bot remembers what it
        // inked, and a client can show the owner their inkwell once the game is over.
        // The chooser of a prompt keeps the ids it offers, to match them to these slots.
        // Ink they never saw is a slot to them as well, until the game is over.
        keepsId:
          roleCtx.role === "judge" ||
          (actorPlayerId === playerId &&
            (state.ctx.status.gameEnded === true ||
              (state.ctx.zones.private.cardMeta[cardId ?? ""] as LorcanaCardMeta | undefined)
                ?.unseenInk !== true)) ||
          (cardId !== undefined && offeredCardIds.has(cardId)),
        rawBoard,
      }),
    );
  });

  const discard = (discardZone?.cards ?? []).map((cardId) =>
    registerCard(
      buildVisibleCard({
        cardId,
        zone: "discard",
        rawBoard,
        rawCards,
      }),
    ),
  );

  // Coconut format: the player's Coconut is outside the game and public to every viewer.
  const command = (commandZone?.cards ?? []).map((cardId) =>
    registerCard(
      buildVisibleCard({
        cardId,
        zone: "command",
        rawBoard,
        rawCards,
      }),
    ),
  );

  // Cards the Coconut can bring from outside the game, public like the Coconut.
  const collection = (collectionZone?.cards ?? []).map((cardId) =>
    registerCard(
      buildVisibleCard({
        cardId,
        zone: "collection",
        rawBoard,
        rawCards,
      }),
    ),
  );

  // Limbo is projected for card lookup and previews, even though it is not rendered as a board lane.
  // Cards with publicFaceState "faceUp" (e.g. Black Cauldron under-cards) are visible;
  // cards without it (e.g. Boost cards) are hidden from the opponent.
  for (const [index, cardId] of (limboZone?.cards ?? []).entries()) {
    const limboCardMeta = rawBoard.cards[cardId]?.meta as LorcanaCardMeta | undefined;
    const isFaceUp = limboCardMeta?.publicFaceState === "faceUp";
    if (isFaceUp) {
      registerCard(
        buildVisibleCard({
          cardId,
          zone: "limbo",
          rawBoard,
          rawCards,
        }),
      );
    } else {
      registerCard(
        buildHiddenCard({
          zone: "limbo",
          ownerId: playerId,
          slotIndex: index,
          rawCardId: cardId,
          keepsId: isCardVisibleToRole(state, cardId, roleCtx) || offeredCardIds.has(cardId),
          rawBoard,
        }),
      );
    }
  }

  // Extend top-deck reveal to also cover temporary reveal windows (e.g. triggered scry)
  const deckTopFromReveal = !topDeckCardId
    ? authoritativeDeckCards && authoritativeDeckCards.length > 0
      ? authoritativeDeckCards.at(-1)
      : indexedTopDeckCardId
    : undefined;
  const resolvedTopDeckCardId =
    topDeckCardId ??
    (deckTopFromReveal && isCardVisibleViaReveal(state, deckTopFromReveal, roleCtx)
      ? deckTopFromReveal
      : undefined);

  // Bottom-of-deck reveal via reveal windows
  const deckBottomCandidate =
    authoritativeDeckCards && authoritativeDeckCards.length > 0
      ? authoritativeDeckCards.at(0)
      : undefined;
  const resolvedBottomDeckCardId =
    deckBottomCandidate &&
    deckBottomCandidate !== resolvedTopDeckCardId &&
    isCardVisibleViaReveal(state, deckBottomCandidate, roleCtx)
      ? deckBottomCandidate
      : undefined;

  const deckTop = resolvedTopDeckCardId
    ? registerCard(
        buildVisibleCard({
          cardId: resolvedTopDeckCardId,
          zone: "deck",
          rawBoard,
          rawCards,
        }),
      )
    : undefined;

  const deckBottom = resolvedBottomDeckCardId
    ? registerCard(
        buildVisibleCard({
          cardId: resolvedBottomDeckCardId,
          zone: "deck",
          rawBoard,
          rawCards,
        }),
      )
    : undefined;

  // Compute playable-from-under card IDs from active permissions
  const currentTurn = state.ctx.status.turn ?? 1;
  const activePermissions = getActivePlayFromUnderPermissions(
    state.G.playFromUnderPermissions,
    playerId,
    currentTurn,
  );
  let playableFromUnderCardIds: LorcanaProjectedCardId[] | undefined;
  if (activePermissions.length > 0) {
    const fromUnder: LorcanaProjectedCardId[] = [];
    for (const permission of activePermissions) {
      const sourceCard = rawBoard.cards[String(permission.sourceItemId)];
      const cardsUnder = (sourceCard?.meta as LorcanaCardMeta | undefined)?.cardsUnder;
      if (!Array.isArray(cardsUnder)) continue;
      for (const underCardId of cardsUnder) {
        if (permission.cardType) {
          const def = staticResources.instances.get(underCardId as CardInstanceId);
          const cardDef = def?.definitionId
            ? staticResources.cards.get(def.definitionId)
            : undefined;
          if ((cardDef as LorcanaCard | undefined)?.cardType !== permission.cardType) {
            continue;
          }
        }
        fromUnder.push(underCardId as LorcanaProjectedCardId);
      }
    }
    if (fromUnder.length > 0) {
      playableFromUnderCardIds = fromUnder;
    }
  }

  // Same threshold the lore win check uses; omitted at the default 20.
  const loreToWin = state.G.loreToWin?.[playerId] ?? getBaseLoreToWin(state.G);

  return {
    lore: state.G.lore[playerId] ?? 0,
    ...(loreToWin !== DEFAULT_LORE_TO_WIN ? { loreToWin } : {}),
    inkDrops: state.G.inkDrops?.[playerId] ?? 0,
    canAddCardToInkwell:
      actorPlayerId === playerId
        ? canInkThisTurn({
            state,
            getDefinitionByInstanceId: (cardId) => {
              const definitionId = staticResources.instances.get(cardId)?.definitionId;
              return definitionId ? staticResources.cards.get(definitionId) : undefined;
            },
            playerId,
          })
        : false,
    handCount: handZone?.count ?? hand.length,
    deckCount: deckZone?.count ?? 0,
    deckTop,
    deckBottom,
    inkwell,
    hand,
    play,
    discard,
    playableFromUnderCardIds,
    ...(command.length > 0 ? { command } : {}),
    ...(collection.length > 0 ? { collection } : {}),
  };
}

function projectPlayerEffectSourceIds(
  state: LorcanaMatchState,
): Record<PlayerId, string[]> | undefined {
  const pendingByPlayer = state.G.turnMetadata?.pendingCostReductionsByPlayer;
  if (!pendingByPlayer || typeof pendingByPlayer !== "object") {
    return undefined;
  }

  const projected: Partial<Record<PlayerId, string[]>> = {};

  for (const [playerId, rawEntries] of Object.entries(pendingByPlayer) as [PlayerId, unknown][]) {
    if (!Array.isArray(rawEntries) || rawEntries.length === 0) {
      continue;
    }

    const sourceIds = [
      ...new Set(
        rawEntries
          .map((entry) =>
            entry &&
            typeof entry === "object" &&
            typeof (entry as { sourceId?: unknown }).sourceId === "string"
              ? (entry as { sourceId: string }).sourceId
              : null,
          )
          .filter((sourceId): sourceId is string => sourceId !== null),
      ),
    ];

    if (sourceIds.length > 0) {
      projected[playerId] = sourceIds;
    }
  }

  return Object.keys(projected).length > 0 ? (projected as Record<PlayerId, string[]>) : undefined;
}

export function projectLorcanaBoardView(
  state: LorcanaMatchState,
  roleCtx: ViewRoleContext,
  staticResources: MatchStaticResources,
  projectionCtx?: RuntimeBoardProjectionContext,
): LorcanaProjectedBoardView {
  const runtimeCardCache = projectionCtx?.runtimeCardCache as
    | StateScopedValueCache<ProjectedLorcanaCardDerived>
    | undefined;

  // Build the static effect registry ONCE for this board projection.
  // All per-card derived-state calls below use it instead of re-scanning all cards.
  const getDefinitionByInstanceId = (instanceId: string) => {
    const definitionId = staticResources.instances.get(instanceId)?.definitionId;
    return definitionId
      ? (staticResources.cards.get(definitionId) as LorcanaCardDefinition | undefined)
      : undefined;
  };
  const derivedStateCtx = {
    ctx: {
      priority: state.ctx.priority,
      status: state.ctx.status,
      zones: { private: state.ctx.zones.private },
    },
    G: state.G,
  };
  // Same projection-path rationale as the earlier site in this file. Every
  // input of `derivedStateCtx` comes from `state`, so its registry is cached
  // with that committed state (as its own entry: it has no playerIds).
  const registry = getOrBuildCommittedStateRegistry({
    state: derivedStateCtx,
    committedState: state,
    definitionsKey: staticResources,
    getDefinitionByInstanceId,
  });

  const rawCards = createCardQueryAPIForState(
    state,
    staticResources,
    createLorcanaRuntimeCardDeriver(registry),
    roleCtx.role === "player" ? (roleCtx.playerID as PlayerId | undefined) : undefined,
    runtimeCardCache,
  );
  const selectionRuntimeContext = createSelectionRuntimeContext(
    state,
    staticResources,
    roleCtx,
    runtimeCardCache,
  );
  const projection = buildEngineProjectionSnapshot(
    state,
    {
      role: roleCtx.role,
      playerId: roleCtx.role === "player" ? roleCtx.playerID : undefined,
    },
    buildZoneRegistry(lorcanaRuntimeZones, state.ctx.playerIds),
    {
      resolveDefinitionId: (cardId) => staticResources.instances.get(cardId)?.definitionId,
    },
  );

  // This projects the entire board, with no hidden information
  const rawBoard: LorcanaBoardProjection = projection.board;
  const cards: Record<string, LorcanaProjectedCard> = {};
  const offeredCardIds = getOfferedCardIds(state, roleCtx);

  const players = Object.fromEntries(
    state.ctx.playerIds.map((playerId) => [
      playerId,
      projectPlayerBoard({
        state,
        rawBoard,
        staticResources,
        roleCtx,
        playerId: playerId as PlayerId,
        cards,
        rawCards,
        offeredCardIds,
      }),
    ]),
  );
  // A card names the cards under it: name the ones this viewer can't identify by their slot.
  const slotIdOf = (cardId: CardInstanceId): CardInstanceId => {
    const zoneKey = state.ctx.zones.private.cardIndex[cardId]?.zoneKey;
    if (cards[cardId] || !zoneKey || isCardVisibleToRole(state, cardId, roleCtx)) {
      return cardId;
    }
    return `hidden:${zoneKey}:${rawBoard.zones[zoneKey]?.cards.indexOf(cardId)}` as CardInstanceId;
  };
  for (const card of Object.values(cards)) {
    if (card.cardsUnder) {
      card.cardsUnder = card.cardsUnder.map(slotIdOf);
    }
  }
  const pendingChoice = state.ctx.priority.pendingChoice;
  // The source of an effect may be back in a hidden hand or deck.
  const isHidden = createHiddenIdCheck(state, roleCtx, offeredCardIds);
  const mask = <T>(value: T): T =>
    roleCtx.role === "judge" ? value : maskHiddenIds(value, isHidden);
  for (const card of Object.values(cards)) {
    if (card.grantedAbilityTextEntries) {
      card.grantedAbilityTextEntries = mask(card.grantedAbilityTextEntries);
    }
    if (card.keywordGrantSources) card.keywordGrantSources = mask(card.keywordGrantSources);
    if (card.statModifierSources) card.statModifierSources = mask(card.statModifierSources);
  }

  return {
    gameID: state.ctx.gameID,
    matchID: state.ctx.matchID,
    stateID: state.ctx._stateID,
    playerOrder: [...state.ctx.playerIds],
    ...(state.G.removedPlayers?.length ? { removedPlayers: [...state.G.removedPlayers] } : {}),
    turnPlayer: resolveTurnPlayer(state),
    priorityPlayer: (resolvePriorityPlayer(state.ctx.priority) as PlayerId | undefined) ?? null,
    turnNumber: state.ctx.status.turn ?? 0,
    phase: state.ctx.status.phase,
    gameSegment: state.ctx.status.gameSegment,
    step: state.ctx.status.step ?? null,
    openingTurnPlayer: (state.ctx.status.otp as PlayerId | undefined) ?? null,
    pendingMulligan: [...(state.ctx.status.pendingMulligan ?? [])] as PlayerId[],
    choosingFirstPlayer: (state.ctx.status.choosingFirstPlayer as PlayerId | undefined) ?? null,
    status: state.ctx.status.gameEnded ? "finished" : "playing",
    winner: state.ctx.status.winner ?? null,
    reason: state.ctx.status.reason ?? null,
    timerView: projectTimerView(state, projectionCtx?.serverTimestamp ?? Date.now()),
    activeEffects: mask(projection.activeEffects),
    pendingEffects: projection.pendingEffects
      .filter((pendingEffect) => pendingEffect.source !== "priority")
      .map((pendingEffect) => {
        const payloadRecord =
          pendingEffect.payload && typeof pendingEffect.payload === "object"
            ? (pendingEffect.payload as { chooserId?: unknown; controllerId?: unknown })
            : undefined;
        const redactForViewer =
          roleCtx.role !== "judge" &&
          !isViewerTheChooser(roleCtx, payloadRecord?.chooserId ?? payloadRecord?.controllerId);
        const sanitizedPayload = sanitizeProjectedBagPayload(pendingEffect.payload, state, roleCtx);
        const payload = redactForViewer
          ? sanitizedPayload
          : nameUnseenInkBySlot(sanitizedPayload, state, roleCtx);
        const redact = <T>(value: T): T =>
          redactForViewer ? (redactHiddenCardReferences(value, state, roleCtx) as T) : value;
        const visiblePayload =
          roleCtx.role === "judge" || redactForViewer
            ? redact(payload)
            : redactHiddenCardReferences(payload, state, roleCtx, offeredCardIds);
        return {
          ...pendingEffect,
          // The player who answers needs to know which ability they are answering.
          sourceId: redactForViewer ? mask(pendingEffect.sourceId) : pendingEffect.sourceId,
          payload: visiblePayload,
          abilityIndex:
            pendingEffect.source === "game" &&
            pendingEffect.payload &&
            typeof pendingEffect.payload === "object" &&
            "abilityIndex" in pendingEffect.payload &&
            typeof pendingEffect.payload.abilityIndex === "number"
              ? pendingEffect.payload.abilityIndex
              : undefined,
          selectionContext:
            pendingEffect.source === "game" &&
            payload &&
            typeof payload === "object" &&
            "selectionContext" in payload
              ? redact(
                  (
                    payload as {
                      selectionContext?: LorcanaProjectedBoardView["bagEffects"][number]["selectionContext"];
                    }
                  ).selectionContext ?? undefined,
                )
              : undefined,
        };
      }),
    pendingChoice: pendingChoice
      ? {
          type: pendingChoice.type,
          playerID: pendingChoice.playerID as PlayerId,
          requestID: pendingChoice.requestID,
        }
      : undefined,
    bagEffects: (state.G.triggeredAbilities?.bag?.items ?? []).map((entry) => {
      const effectRecord = entry.effect as unknown as Record<string, unknown> | null;
      const legalChoiceIndices =
        effectRecord?.type === "or"
          ? getLegalOrOptionIndices(
              {
                ...selectionRuntimeContext,
                G: state.G,
                playerId: entry.controllerId,
                query: EMPTY_QUERY_API,
              },
              entry.cardPlayed,
              entry.effect as never,
              entry.resolutionInput as ActionResolutionInput,
            )
          : undefined;
      const conditionMet =
        !entry.condition ||
        evaluateActionCondition(
          entry.condition,
          { ...selectionRuntimeContext, G: state.G },
          entry.cardPlayed,
          entry.resolutionInput,
          entry.eventCardPlayed,
        );
      const rawSelectionContext = conditionMet
        ? buildResolutionSelectionContext({
            origin: "bag",
            requestId: entry.id,
            sourceCardId: entry.sourceId,
            chooserId: entry.chooserId,
            cardPlayed: entry.cardPlayed,
            effect: entry.effect,
            condition: entry.condition,
            resolutionInput: entry.resolutionInput,
            ctx: selectionRuntimeContext,
            legalChoiceIndices,
          })
        : undefined;
      const chooserId = rawSelectionContext?.chooserId ?? entry.chooserId;
      const redactForViewer =
        roleCtx.role !== "judge" && !isViewerTheChooser(roleCtx, chooserId ?? entry.controllerId);
      const nameInk = <T>(value: T): T =>
        redactForViewer ? value : nameUnseenInkBySlot(value, state, roleCtx);
      const selectionContext = nameInk(rawSelectionContext);
      const payload = nameInk(sanitizeProjectedBagPayload(entry, state, roleCtx));
      // Nobody has searched yet while the ability waits: its deck cards are shown by the
      // prompt that follows (CR 7.2.2).
      const offeredByEntry = new Set(
        redactForViewer
          ? []
          : [...collectChoiceCardIds(selectionContext)].filter(
              (id) => !isDeckZoneKey(state.ctx.zones.private.cardIndex[id]?.zoneKey),
            ),
      );
      return {
        id: entry.id,
        type: entry.kind,
        controllerId: entry.controllerId,
        chooserId,
        sourceId: redactForViewer ? mask(entry.sourceId) : entry.sourceId,
        abilityIndex: entry.abilityIndex,
        payload:
          roleCtx.role === "judge"
            ? payload
            : redactHiddenCardReferences(payload, state, roleCtx, offeredByEntry),
        selectionContext:
          roleCtx.role === "judge"
            ? selectionContext
            : (redactHiddenCardReferences(
                selectionContext,
                state,
                roleCtx,
                offeredByEntry,
              ) as typeof selectionContext),
      };
    }),
    bagResolverId: getNextBagResolver({ G: state.G, framework: selectionRuntimeContext.framework }),
    playerEffectSourceIds: mask(projectPlayerEffectSourceIds(state)),
    temporaryPlayerRestrictions:
      state.G.temporaryPlayerRestrictions?.restrictionsByPlayer ?? undefined,
    cards,
    players: players,
  };
}
