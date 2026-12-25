import type { CardInstanceId, PlayerId } from "#core";
import type { LorcanaCardDefinition } from "@tcg/lorcana-types";
import { isBanishReplaced } from "../../operations/zones";
import type { LorcanaG } from "../../types";

type TurnMetricContext = {
  G: Pick<LorcanaG, "turnMetadata">;
  cards: {
    getDefinition(cardId: CardInstanceId): LorcanaCardDefinition | undefined;
  };
  framework: {
    zones: {
      getCardOwner(cardId: string): string | undefined;
      getCardZone?(cardId: string): string | undefined;
    };
  };
};

function incrementRecord(record: Record<PlayerId, number>, playerId: PlayerId, amount = 1): void {
  record[playerId] = (record[playerId] ?? 0) + amount;
}

function isCharacterCard(definition: LorcanaCardDefinition | undefined): boolean {
  return definition?.cardType === "character";
}

function ensureTurnMetadata(ctx: Pick<TurnMetricContext, "G">): LorcanaG["turnMetadata"] {
  if (ctx.G.turnMetadata) {
    return ctx.G.turnMetadata;
  }

  const initialized: LorcanaG["turnMetadata"] = {
    cardsPlayedThisTurn: [],
    charactersQuesting: [],
    inkedThisTurn: [],
    cardsPutIntoInkwellThisTurn: [],
    additionalInkwellActions: 0,
    shiftPlayedThisTurn: [],
    challengesByPlayerThisTurn: {} as Record<PlayerId, number>,
    damagedCharactersByOwnerThisTurn: {} as Record<PlayerId, number>,
    damageRemovedByPlayerThisTurn: {} as Record<PlayerId, number>,
    challengedCharactersThisTurn: [],
    banishedCharactersThisTurn: [],
    banishedCharactersInChallengeByOwnerThisTurn: {} as Record<PlayerId, number>,
    discardCardsLeftThisTurn: 0,
    cardsPutIntoDiscardThisTurnByOwner: {} as Record<PlayerId, number>,
    pendingCostReductionsByPlayer: {} as Record<
      PlayerId,
      LorcanaG["turnMetadata"]["pendingCostReductionsByPlayer"][PlayerId]
    >,
    cardsDrawnThisTurnByPlayer: {} as Record<PlayerId, number>,
    inkDropsGainedThisTurn: {} as Record<PlayerId, number>,
    inkDropsRemovedThisTurn: {} as Record<PlayerId, number>,
  };
  ctx.G.turnMetadata = initialized;
  return initialized;
}

export function recordChallengeByPlayerThisTurn(
  ctx: Pick<TurnMetricContext, "G">,
  playerId: PlayerId,
): void {
  const turnMetadata = ensureTurnMetadata(ctx);
  const record =
    turnMetadata.challengesByPlayerThisTurn ??
    (turnMetadata.challengesByPlayerThisTurn = {} as Record<PlayerId, number>);
  incrementRecord(record, playerId);
}

export function recordDamagedCharacterThisTurn(
  ctx: TurnMetricContext,
  cardId: CardInstanceId,
): void {
  const turnMetadata = ensureTurnMetadata(ctx);
  const definition = ctx.cards.getDefinition(cardId);
  if (!isCharacterCard(definition)) {
    return;
  }

  const ownerId = ctx.framework.zones.getCardOwner(cardId) as PlayerId | undefined;
  if (!ownerId) {
    return;
  }

  const record =
    turnMetadata.damagedCharactersByOwnerThisTurn ??
    (turnMetadata.damagedCharactersByOwnerThisTurn = {} as Record<PlayerId, number>);
  incrementRecord(record, ownerId);
}

/** "If you removed damage from one of your characters this turn". */
export function recordDamageRemovedFromOwnCharacterThisTurn(
  ctx: TurnMetricContext,
  playerId: PlayerId,
  cardId: CardInstanceId,
  amount: number,
): void {
  if (
    amount <= 0 ||
    ctx.framework.zones.getCardOwner(cardId) !== playerId ||
    !isCharacterCard(ctx.cards.getDefinition(cardId))
  ) {
    return;
  }
  const turnMetadata = ensureTurnMetadata(ctx);
  const record =
    turnMetadata.damageRemovedFromOwnCharactersThisTurn ??
    (turnMetadata.damageRemovedFromOwnCharactersThisTurn = {} as Record<PlayerId, number>);
  incrementRecord(record, playerId, amount);
}

export function recordDamageRemovedThisTurn(
  ctx: Pick<TurnMetricContext, "G">,
  playerId: PlayerId,
  amount: number,
): void {
  if (amount <= 0) {
    return;
  }
  const turnMetadata = ensureTurnMetadata(ctx);
  const record =
    turnMetadata.damageRemovedByPlayerThisTurn ??
    (turnMetadata.damageRemovedByPlayerThisTurn = {} as Record<PlayerId, number>);
  incrementRecord(record, playerId, amount);
}

export function recordBanishedCharacterThisTurn(
  ctx: TurnMetricContext,
  cardId: CardInstanceId,
): void {
  const turnMetadata = ensureTurnMetadata(ctx);
  const definition = ctx.cards.getDefinition(cardId);
  if (!isCharacterCard(definition) || isBanishReplaced(ctx, cardId)) {
    return;
  }

  const banished =
    turnMetadata.banishedCharactersThisTurn ??
    (turnMetadata.banishedCharactersThisTurn = [] as CardInstanceId[]);
  if (!banished.includes(cardId)) {
    banished.push(cardId);
  }
}

export function recordBanishedCharacterInChallengeThisTurn(
  ctx: TurnMetricContext,
  cardId: CardInstanceId,
): void {
  const turnMetadata = ensureTurnMetadata(ctx);
  const definition = ctx.cards.getDefinition(cardId);
  if (!isCharacterCard(definition) || isBanishReplaced(ctx, cardId)) {
    return;
  }

  const ownerId = ctx.framework.zones.getCardOwner(cardId) as PlayerId | undefined;
  if (!ownerId) {
    return;
  }

  const record =
    turnMetadata.banishedCharactersInChallengeByOwnerThisTurn ??
    (turnMetadata.banishedCharactersInChallengeByOwnerThisTurn = {} as Record<PlayerId, number>);
  incrementRecord(record, ownerId);
}

export function recordChallengedCharacterThisTurn(
  ctx: TurnMetricContext,
  cardId: CardInstanceId,
): void {
  const turnMetadata = ensureTurnMetadata(ctx);
  const definition = ctx.cards.getDefinition(cardId);
  if (!isCharacterCard(definition)) {
    return;
  }

  const challenged =
    turnMetadata.challengedCharactersThisTurn ??
    (turnMetadata.challengedCharactersThisTurn = [] as CardInstanceId[]);
  if (!challenged.includes(cardId)) {
    challenged.push(cardId);
  }
}

export function recordDiscardExitThisTurn(ctx: Pick<TurnMetricContext, "G">, amount = 1): void {
  if (amount <= 0) {
    return;
  }

  const turnMetadata = ensureTurnMetadata(ctx);
  turnMetadata.discardCardsLeftThisTurn = (turnMetadata.discardCardsLeftThisTurn ?? 0) + amount;
}

export function recordCardPutIntoDiscardThisTurn(
  ctx: Pick<TurnMetricContext, "G">,
  ownerId: PlayerId,
  amount = 1,
): void {
  if (amount <= 0) {
    return;
  }

  const turnMetadata = ensureTurnMetadata(ctx);
  const record =
    turnMetadata.cardsPutIntoDiscardThisTurnByOwner ??
    (turnMetadata.cardsPutIntoDiscardThisTurnByOwner = {} as Record<PlayerId, number>);
  incrementRecord(record, ownerId, amount);
}

/** A card that turned out to go to hand instead was never put into its owner's discard. */
export function unrecordCardPutIntoDiscardThisTurn(
  ctx: Pick<TurnMetricContext, "G">,
  ownerId: PlayerId,
): void {
  const record = ensureTurnMetadata(ctx).cardsPutIntoDiscardThisTurnByOwner;
  if (record && (record[ownerId] ?? 0) > 0) {
    record[ownerId] -= 1;
  }
}

export function recordCardPutIntoInkwellThisTurn(
  ctx: Pick<TurnMetricContext, "G">,
  cardId: CardInstanceId,
): void {
  const turnMetadata = ensureTurnMetadata(ctx);
  const cards =
    turnMetadata.cardsPutIntoInkwellThisTurn ??
    (turnMetadata.cardsPutIntoInkwellThisTurn = [] as CardInstanceId[]);
  if (!cards.includes(cardId)) {
    cards.push(cardId);
  }
}

export function isDiscardZoneKey(zoneKey: string | undefined): boolean {
  return zoneKey === "discard" || (typeof zoneKey === "string" && zoneKey.startsWith("discard:"));
}

export function recordCardDrawnThisTurn(
  ctx: Pick<TurnMetricContext, "G">,
  playerId: PlayerId,
): void {
  const turnMetadata = ensureTurnMetadata(ctx);
  const record =
    turnMetadata.cardsDrawnThisTurnByPlayer ??
    (turnMetadata.cardsDrawnThisTurnByPlayer = {} as Record<PlayerId, number>);
  incrementRecord(record, playerId);
}

export function recordInkDropsGainedThisTurn(
  ctx: Pick<TurnMetricContext, "G">,
  playerId: PlayerId,
  amount = 1,
): void {
  const turnMetadata = ensureTurnMetadata(ctx);
  const record =
    turnMetadata.inkDropsGainedThisTurn ??
    (turnMetadata.inkDropsGainedThisTurn = {} as Record<PlayerId, number>);
  incrementRecord(record, playerId, amount);
}

export function recordInkDropsRemovedThisTurn(
  ctx: Pick<TurnMetricContext, "G">,
  playerId: PlayerId,
  amount = 1,
): void {
  const turnMetadata = ensureTurnMetadata(ctx);
  const record =
    turnMetadata.inkDropsRemovedThisTurn ??
    (turnMetadata.inkDropsRemovedThisTurn = {} as Record<PlayerId, number>);
  incrementRecord(record, playerId, amount);
}

export function recordCardPutUnderThisTurn(
  ctx: Pick<TurnMetricContext, "G">,
  parentId: CardInstanceId,
  childId: CardInstanceId,
): void {
  const turnMetadata = ensureTurnMetadata(ctx);
  if (!turnMetadata.cardsUnderThisTurn) {
    turnMetadata.cardsUnderThisTurn = {} as Record<CardInstanceId, CardInstanceId[]>;
  }
  const existing = turnMetadata.cardsUnderThisTurn[parentId] ?? [];
  if (!existing.includes(childId)) {
    existing.push(childId);
  }
  turnMetadata.cardsUnderThisTurn[parentId] = existing;
}
