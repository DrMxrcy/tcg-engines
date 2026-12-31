import type { PlayerId } from "#core";
import type {
  LorcanaCardMeta,
  TemporaryGrantedAbilityPayload,
  TemporaryKeywordPayload,
  TemporaryPlayerRestrictionPayload,
  TemporaryRestrictionPayload,
  TemporaryPlayerRestrictionsState,
} from "../../types";
import type { LaterTemporaryEffect, TemporaryKeywordGrant } from "../../types/runtime-state";

import {
  isEffectExpired,
  resolveEffectWindow,
  type EffectDuration,
} from "../../rules/effect-registry";

function normalizeEffectMap(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }

  const normalized: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof key !== "string" || key.length === 0) {
      continue;
    }
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
      continue;
    }
    normalized[key] = Math.floor(value);
  }

  return normalized;
}

function normalizeValueMap(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }

  const normalized: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof key !== "string" || key.length === 0) {
      continue;
    }
    if (typeof value !== "number" || !Number.isFinite(value)) {
      continue;
    }
    normalized[key] = value;
  }

  return normalized;
}

function normalizePayloadMap(raw: unknown): Record<string, TemporaryGrantedAbilityPayload> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }

  const normalized: Record<string, TemporaryGrantedAbilityPayload> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (
      typeof key !== "string" ||
      key.length === 0 ||
      !value ||
      typeof value !== "object" ||
      Array.isArray(value)
    ) {
      continue;
    }

    const payload = value as Record<string, unknown>;
    if (typeof payload.type !== "string" || payload.type.trim().length === 0) {
      continue;
    }

    normalized[key] = payload as TemporaryGrantedAbilityPayload;
  }

  return normalized;
}

function normalizeKeywordPayloadMap(raw: unknown): Record<string, TemporaryKeywordPayload> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }

  const normalized: Record<string, TemporaryKeywordPayload> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (
      typeof key !== "string" ||
      key.length === 0 ||
      !value ||
      typeof value !== "object" ||
      Array.isArray(value)
    ) {
      continue;
    }

    const payload = value as Record<string, unknown>;
    if (typeof payload.type !== "string" || payload.type.trim().length === 0) {
      continue;
    }

    normalized[key] = payload as unknown as TemporaryKeywordPayload;
  }

  return normalized;
}

function normalizeKeywordGrantMap(raw: unknown): Record<string, TemporaryKeywordGrant[]> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }

  const normalized: Record<string, TemporaryKeywordGrant[]> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof key !== "string" || key.length === 0 || !Array.isArray(value)) {
      continue;
    }

    const grants: TemporaryKeywordGrant[] = [];
    for (const entry of value) {
      if (!entry || typeof entry !== "object") {
        continue;
      }
      const grant = entry as Partial<TemporaryKeywordGrant>;
      if (
        typeof grant.startsAtTurn !== "number" ||
        typeof grant.expiresAtTurn !== "number" ||
        !Number.isFinite(grant.startsAtTurn) ||
        !Number.isFinite(grant.expiresAtTurn)
      ) {
        continue;
      }
      grants.push({
        startsAtTurn: grant.startsAtTurn,
        expiresAtTurn: grant.expiresAtTurn,
        ...(typeof grant.value === "number" && Number.isFinite(grant.value) && grant.value > 0
          ? { value: grant.value }
          : {}),
        ...(grant.payload && typeof grant.payload.type === "string"
          ? { payload: grant.payload }
          : {}),
      });
    }
    if (grants.length > 0) {
      normalized[key] = grants;
    }
  }

  return normalized;
}

function isKeywordGrantInWindow(grant: TemporaryKeywordGrant, currentTurn: number): boolean {
  return currentTurn >= grant.startsAtTurn && currentTurn <= grant.expiresAtTurn;
}

/**
 * Seeds the grant list of a keyword stored only in the aggregate maps, so a new grant
 * stacks with it instead of overwriting its duration.
 */
function getKeywordGrants(meta: LorcanaCardMeta, keyword: string): TemporaryKeywordGrant[] {
  const grants = normalizeKeywordGrantMap(meta.temporaryKeywordGrants)[keyword];
  if (grants) {
    return grants;
  }

  const expiresAtTurn = normalizeEffectMap(meta.temporaryKeywords)[keyword];
  if (expiresAtTurn === undefined) {
    return [];
  }
  const value = normalizeValueMap(meta.temporaryKeywordValues)[keyword];
  const payload = normalizeKeywordPayloadMap(meta.temporaryKeywordPayloads)[keyword];
  return [
    {
      startsAtTurn: normalizeEffectMap(meta.temporaryKeywordStarts)[keyword] ?? 1,
      expiresAtTurn,
      ...(typeof value === "number" && value > 0 ? { value } : {}),
      ...(payload ? { payload } : {}),
    },
  ];
}

/** Writes the grants of one keyword and their aggregate into the keyword maps. */
function setKeywordGrants(
  maps: {
    keywords: Record<string, number>;
    starts: Record<string, number>;
    values: Record<string, number>;
    payloads: Record<string, TemporaryKeywordPayload>;
    grants: Record<string, TemporaryKeywordGrant[]>;
  },
  keyword: string,
  grants: TemporaryKeywordGrant[],
): void {
  delete maps.keywords[keyword];
  delete maps.starts[keyword];
  delete maps.values[keyword];
  delete maps.payloads[keyword];
  delete maps.grants[keyword];
  if (grants.length === 0) {
    return;
  }

  maps.grants[keyword] = grants;
  maps.keywords[keyword] = Math.max(...grants.map((grant) => grant.expiresAtTurn));
  maps.starts[keyword] = Math.min(...grants.map((grant) => grant.startsAtTurn));
  const value = grants.reduce((sum, grant) => sum + (grant.value ?? 0), 0);
  if (value > 0) {
    maps.values[keyword] = value;
  }
  for (let index = grants.length - 1; index >= 0; index -= 1) {
    const payload = grants[index]?.payload;
    if (payload) {
      maps.payloads[keyword] = payload;
      break;
    }
  }
}

/** Whether a grant is a plain keyword (no number) that is active now and has an end. */
function isTimedPlainGrant(grant: TemporaryKeywordGrant, currentTurn: number): boolean {
  return (
    grant.value === undefined &&
    grant.payload?.activeWhileSourceInPlay !== true &&
    isKeywordGrantInWindow(grant, currentTurn)
  );
}

export function hasTimedKeywordGrant(
  meta: LorcanaCardMeta,
  currentTurn: number,
  keyword: string,
): boolean {
  return getKeywordGrants(meta, keyword).some((grant) => isTimedPlainGrant(grant, currentTurn));
}

/** Ends the active timed grants of these keywords (CR 8.1.2). Later and numbered grants stay. */
export function removeTimedKeywordGrants(
  meta: LorcanaCardMeta,
  currentTurn: number,
  keywords: readonly string[],
): LorcanaCardMeta {
  const maps = {
    keywords: normalizeEffectMap(meta.temporaryKeywords),
    starts: normalizeEffectMap(meta.temporaryKeywordStarts),
    values: normalizeValueMap(meta.temporaryKeywordValues),
    payloads: normalizeKeywordPayloadMap(meta.temporaryKeywordPayloads),
    grants: normalizeKeywordGrantMap(meta.temporaryKeywordGrants),
  };
  for (const keyword of keywords) {
    setKeywordGrants(
      maps,
      keyword,
      getKeywordGrants(meta, keyword).filter((grant) => !isTimedPlainGrant(grant, currentTurn)),
    );
  }
  return withKeywordMaps(meta, maps);
}

/** Stores the keyword maps on the card, leaving out the empty ones. */
function withKeywordMaps(
  meta: LorcanaCardMeta,
  maps: Parameters<typeof setKeywordGrants>[0],
): LorcanaCardMeta {
  const filled = <T extends object>(map: T) => (Object.keys(map).length > 0 ? map : undefined);
  return {
    ...meta,
    temporaryKeywords: filled(maps.keywords),
    temporaryKeywordStarts: filled(maps.starts),
    temporaryKeywordValues: filled(maps.values),
    temporaryKeywordPayloads: filled(maps.payloads),
    temporaryKeywordGrants: filled(maps.grants),
  };
}

function normalizeRestrictionPayloadMap(raw: unknown): Record<string, TemporaryRestrictionPayload> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }

  const normalized: Record<string, TemporaryRestrictionPayload> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (
      typeof key !== "string" ||
      key.length === 0 ||
      !value ||
      typeof value !== "object" ||
      Array.isArray(value)
    ) {
      continue;
    }

    const payload = value as Record<string, unknown>;
    if (typeof payload.type !== "string" || payload.type.trim().length === 0) {
      continue;
    }

    normalized[key] = payload as unknown as TemporaryRestrictionPayload;
  }

  return normalized;
}

function normalizePlayerRestrictionPayloadMap(
  raw: unknown,
): Record<string, TemporaryPlayerRestrictionPayload> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }

  const normalized: Record<string, TemporaryPlayerRestrictionPayload> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (
      typeof key !== "string" ||
      key.length === 0 ||
      !value ||
      typeof value !== "object" ||
      Array.isArray(value)
    ) {
      continue;
    }

    const payload = value as Record<string, unknown>;
    if (typeof payload.type !== "string" || payload.type.trim().length === 0) {
      continue;
    }

    normalized[key] = payload as unknown as TemporaryPlayerRestrictionPayload;
  }

  return normalized;
}

function normalizeTemporaryKey(raw: unknown): string | undefined {
  if (typeof raw !== "string") {
    return undefined;
  }

  const normalized = raw.trim();
  return normalized.length > 0 ? normalized : undefined;
}

/** The maps of one kind of temporary effect: per key the window that ends first. */
interface TemporaryWindowMaps<Payload> {
  ends: Record<string, number>;
  starts: Record<string, number>;
  payloads?: Record<string, Payload>;
}

function normalizeLaterEffects(raw: unknown): LaterTemporaryEffect[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return (raw as (LaterTemporaryEffect | undefined)[]).filter(
    (effect): effect is LaterTemporaryEffect =>
      typeof effect?.key === "string" &&
      Number.isFinite(effect.startsAtTurn) &&
      Number.isFinite(effect.expiresAtTurn),
  );
}

/**
 * Adds one window (CR 6.1.13: each effect ends with its own duration). The maps hold
 * the window of a key that ends first; the windows after it are returned as later
 * effects and take its place once it has ended (see {@link promoteLaterEffects}).
 * Where two windows overlap, `mergePayloads` picks the payload.
 */
function addTemporaryWindow<Payload>(
  maps: TemporaryWindowMaps<Payload>,
  later: readonly LaterTemporaryEffect[],
  kind: LaterTemporaryEffect["kind"],
  key: string,
  added: { startsAtTurn: number; expiresAtTurn: number; payload?: Payload },
  mergePayloads: (added: Payload | undefined, existing: Payload | undefined) => Payload | undefined,
): LaterTemporaryEffect[] {
  type Window = typeof added;
  const isSameEffect = (effect: LaterTemporaryEffect) => effect.kind === kind && effect.key === key;
  const existing = later.filter(isSameEffect) as Window[];
  const firstEnd = maps.ends[key];
  if (firstEnd !== undefined) {
    existing.push({
      startsAtTurn: maps.starts[key] ?? 1,
      expiresAtTurn: firstEnd,
      payload: maps.payloads?.[key],
    });
  }

  const covers = (window: Window, turn: number) =>
    window.startsAtTurn <= turn && turn <= window.expiresAtTurn;
  // Every turn where the active windows change: a start, or the turn after an end.
  const turns = [...existing, added].flatMap((window) => [
    window.startsAtTurn,
    window.expiresAtTurn + 1,
  ]);
  const changes = [...new Set(turns)].sort((left, right) => left - right);
  const windows: Window[] = [];
  for (const [index, startsAtTurn] of changes.slice(0, -1).entries()) {
    const current = existing.find((window) => covers(window, startsAtTurn));
    const isAdded = covers(added, startsAtTurn);
    if (!current && !isAdded) {
      continue;
    }
    const payload = !isAdded
      ? current?.payload
      : current
        ? mergePayloads(added.payload, current.payload)
        : added.payload;
    const expiresAtTurn = changes[index + 1]! - 1;
    const previous = windows.at(-1);
    if (
      previous?.expiresAtTurn === startsAtTurn - 1 &&
      JSON.stringify(previous.payload) === JSON.stringify(payload)
    ) {
      previous.expiresAtTurn = expiresAtTurn;
    } else {
      windows.push({ startsAtTurn, expiresAtTurn, payload });
    }
  }

  const [first, ...rest] = windows;
  setFirstWindow(maps, key, first!);
  return [
    ...later.filter((effect) => !isSameEffect(effect)),
    ...rest.map(({ payload, ...window }) => ({
      kind,
      key,
      ...window,
      ...(payload ? { payload: payload as unknown as LaterTemporaryEffect["payload"] } : {}),
    })),
  ];
}

function setFirstWindow<Payload>(
  maps: TemporaryWindowMaps<Payload>,
  key: string,
  window: { startsAtTurn: number; expiresAtTurn: number; payload?: Payload },
): void {
  maps.ends[key] = window.expiresAtTurn;
  maps.starts[key] = window.startsAtTurn;
  if (window.payload && maps.payloads) {
    maps.payloads[key] = window.payload;
  } else {
    delete maps.payloads?.[key];
  }
}

/**
 * Puts the next window of a key into the maps when the one before it has ended, and
 * drops the later windows that have ended. Returns the effects that are still later.
 */
function promoteLaterEffects(
  mapsByKind: Partial<Record<LaterTemporaryEffect["kind"], TemporaryWindowMaps<any>>>,
  later: readonly LaterTemporaryEffect[],
  currentTurn: number,
): LaterTemporaryEffect[] {
  return later
    .filter((effect) => !isEffectExpired(effect, currentTurn))
    .sort((left, right) => left.startsAtTurn - right.startsAtTurn)
    .filter((effect) => {
      const maps = mapsByKind[effect.kind];
      if (!maps || effect.key in maps.ends) {
        return true;
      }
      setFirstWindow(maps, effect.key, effect);
      return false;
    });
}

function usePayloadOfLatest<Payload>(
  added: Payload | undefined,
  existing: Payload | undefined,
): Payload | undefined {
  return added ?? existing;
}

/** Copies of a triggered ability granted by several cards each trigger. */
function mergeAbilityPayloads(
  added: TemporaryGrantedAbilityPayload | undefined,
  existing: TemporaryGrantedAbilityPayload | undefined,
): TemporaryGrantedAbilityPayload | undefined {
  if (!added || !existing) {
    return added ?? existing;
  }
  const [addedIds, existingIds] = [added.instanceSourceIds, existing.instanceSourceIds];
  return Array.isArray(addedIds) && Array.isArray(existingIds)
    ? { ...added, instanceSourceIds: [...new Set([...existingIds, ...addedIds])] }
    : added;
}

/** A restriction with a condition does not weaken one that always applies. */
function mergeRestrictionPayloads(
  added: TemporaryRestrictionPayload | undefined,
  existing: TemporaryRestrictionPayload | undefined,
): TemporaryRestrictionPayload | undefined {
  const isConditional = (payload: TemporaryRestrictionPayload | undefined) =>
    !!payload?.activeWhileSourceInPlay || !!payload?.condition;
  return isConditional(added) && !isConditional(existing) ? existing : (added ?? existing);
}

export function resolveTemporaryEffectWindow(
  currentTurn: number,
  duration: unknown,
  options?: {
    currentPlayerId?: PlayerId;
    targetOwnerId?: PlayerId;
    playerIds?: readonly PlayerId[];
    controllerId?: PlayerId;
    turnPlayerId?: PlayerId;
  },
): { startsAtTurn: number; expiresAtTurn: number } {
  return resolveEffectWindow(currentTurn, duration, options);
}

export function resolveTemporaryEffectExpiryTurn(
  currentTurn: number,
  duration: unknown,
  options?: {
    currentPlayerId?: PlayerId;
    targetOwnerId?: PlayerId;
    playerIds?: readonly PlayerId[];
    controllerId?: PlayerId;
    turnPlayerId?: PlayerId;
  },
): number {
  return resolveTemporaryEffectWindow(currentTurn, duration, options).expiresAtTurn;
}

export function addTemporaryKeyword(
  meta: LorcanaCardMeta,
  keyword: string,
  expiresAtTurn: number,
  value?: number,
  startsAtTurn?: number,
  payload?: TemporaryKeywordPayload,
): LorcanaCardMeta {
  const normalizedKeyword = normalizeTemporaryKey(keyword);
  if (!normalizedKeyword) {
    return meta;
  }

  if (!Number.isFinite(expiresAtTurn) || expiresAtTurn < 1) {
    return meta;
  }

  const normalizedStartsAtTurn =
    typeof startsAtTurn === "number" && Number.isFinite(startsAtTurn) && startsAtTurn >= 1
      ? Math.floor(startsAtTurn)
      : 1;
  const normalizedExpiresAtTurn = Math.floor(expiresAtTurn);
  if (normalizedStartsAtTurn > normalizedExpiresAtTurn) {
    return meta;
  }

  // Each grant keeps its own window and value (CR 8.1.2: "Resist +1" and "Resist +2"
  // stack; each effect ends with its own duration, CR 6.1.13).
  const grant: TemporaryKeywordGrant = {
    startsAtTurn: normalizedStartsAtTurn,
    expiresAtTurn: normalizedExpiresAtTurn,
    ...(typeof value === "number" && Number.isFinite(value) && value > 0 ? { value } : {}),
    ...(payload && typeof payload.type === "string" && payload.type.trim().length > 0
      ? { payload }
      : {}),
  };
  const maps = {
    keywords: normalizeEffectMap(meta.temporaryKeywords),
    starts: normalizeEffectMap(meta.temporaryKeywordStarts),
    values: normalizeValueMap(meta.temporaryKeywordValues),
    payloads: normalizeKeywordPayloadMap(meta.temporaryKeywordPayloads),
    grants: normalizeKeywordGrantMap(meta.temporaryKeywordGrants),
  };
  setKeywordGrants(maps, normalizedKeyword, [...getKeywordGrants(meta, normalizedKeyword), grant]);

  return withKeywordMaps(meta, maps);
}

export function addTemporaryLostKeyword(
  meta: LorcanaCardMeta,
  keyword: string,
  expiresAtTurn: number,
  startsAtTurn?: number,
): LorcanaCardMeta {
  const normalizedKeyword = normalizeTemporaryKey(keyword);
  if (!normalizedKeyword) {
    return meta;
  }

  if (!Number.isFinite(expiresAtTurn) || expiresAtTurn < 1) {
    return meta;
  }

  const normalizedStartsAtTurn =
    typeof startsAtTurn === "number" && Number.isFinite(startsAtTurn) && startsAtTurn >= 1
      ? Math.floor(startsAtTurn)
      : 1;
  const normalizedExpiresAtTurn = Math.floor(expiresAtTurn);
  if (normalizedStartsAtTurn > normalizedExpiresAtTurn) {
    return meta;
  }

  const lostKeywordMap = normalizeEffectMap(meta.temporaryLostKeywords);
  const lostKeywordStarts = normalizeEffectMap(meta.temporaryLostKeywordStarts);
  const later = addTemporaryWindow(
    { ends: lostKeywordMap, starts: lostKeywordStarts },
    normalizeLaterEffects(meta.laterTemporaryEffects),
    "lost-keyword",
    normalizedKeyword,
    { startsAtTurn: normalizedStartsAtTurn, expiresAtTurn: normalizedExpiresAtTurn },
    usePayloadOfLatest,
  );

  return {
    ...meta,
    temporaryLostKeywords: Object.keys(lostKeywordMap).length > 0 ? lostKeywordMap : undefined,
    temporaryLostKeywordStarts:
      Object.keys(lostKeywordStarts).length > 0 ? lostKeywordStarts : undefined,
    laterTemporaryEffects: later.length > 0 ? later : undefined,
  };
}

export function hasTemporaryLostKeyword(
  meta: LorcanaCardMeta | undefined,
  currentTurn: number,
  keyword: string,
): boolean {
  if (!meta) {
    return false;
  }

  const normalizedKeyword = normalizeTemporaryKey(keyword);
  if (!normalizedKeyword) {
    return false;
  }

  const lostKeywordMap = normalizeEffectMap(meta.temporaryLostKeywords);
  const lostKeywordStarts = normalizeEffectMap(meta.temporaryLostKeywordStarts);
  const expiryTurn = lostKeywordMap[normalizedKeyword] ?? 0;
  const startTurn = lostKeywordStarts[normalizedKeyword] ?? 1;
  return currentTurn >= startTurn && currentTurn <= expiryTurn;
}

export function addTemporaryClassification(
  meta: LorcanaCardMeta,
  classification: string,
  expiresAtTurn: number,
  startsAtTurn?: number,
): LorcanaCardMeta {
  const normalizedClassification = classification.trim();
  if (!normalizedClassification) {
    return meta;
  }

  if (!Number.isFinite(expiresAtTurn) || expiresAtTurn < 1) {
    return meta;
  }

  const normalizedStartsAtTurn =
    typeof startsAtTurn === "number" && Number.isFinite(startsAtTurn) && startsAtTurn >= 1
      ? Math.floor(startsAtTurn)
      : 1;
  const normalizedExpiresAtTurn = Math.floor(expiresAtTurn);
  if (normalizedStartsAtTurn > normalizedExpiresAtTurn) {
    return meta;
  }

  const classificationMap = normalizeEffectMap(meta.temporaryClassifications);
  const classificationStarts = normalizeEffectMap(meta.temporaryClassificationStarts);
  const later = addTemporaryWindow(
    { ends: classificationMap, starts: classificationStarts },
    normalizeLaterEffects(meta.laterTemporaryEffects),
    "classification",
    normalizedClassification,
    { startsAtTurn: normalizedStartsAtTurn, expiresAtTurn: normalizedExpiresAtTurn },
    usePayloadOfLatest,
  );

  return {
    ...meta,
    temporaryClassifications:
      Object.keys(classificationMap).length > 0 ? classificationMap : undefined,
    temporaryClassificationStarts:
      Object.keys(classificationStarts).length > 0 ? classificationStarts : undefined,
    laterTemporaryEffects: later.length > 0 ? later : undefined,
  };
}

/** Adds every temporary effect of another card, each with its own window (Duo Shift, CR 8.10.5). */
export function mergeTemporaryEffects(
  meta: LorcanaCardMeta,
  added: LorcanaCardMeta,
): LorcanaCardMeta {
  let merged = meta;
  for (const keyword of Object.keys(normalizeEffectMap(added.temporaryKeywords))) {
    for (const grant of getKeywordGrants(added, keyword)) {
      merged = addTemporaryKeyword(
        merged,
        keyword,
        grant.expiresAtTurn,
        grant.value,
        grant.startsAtTurn,
        grant.payload,
      );
    }
  }

  const later = normalizeLaterEffects(added.laterTemporaryEffects);
  const windowsOf = <Payload>(
    kind: LaterTemporaryEffect["kind"],
    ends: unknown,
    starts: unknown,
    payloads: Record<string, Payload> = {},
  ) => {
    const startMap = normalizeEffectMap(starts);
    return [
      ...Object.entries(normalizeEffectMap(ends)).map(([key, expiresAtTurn]) => ({
        key,
        expiresAtTurn,
        startsAtTurn: startMap[key] ?? 1,
        payload: payloads[key],
      })),
      ...(later.filter((effect) => effect.kind === kind) as {
        key: string;
        expiresAtTurn: number;
        startsAtTurn: number;
        payload?: Payload;
      }[]),
    ];
  };
  for (const { key, expiresAtTurn, startsAtTurn } of windowsOf(
    "lost-keyword",
    added.temporaryLostKeywords,
    added.temporaryLostKeywordStarts,
  )) {
    merged = addTemporaryLostKeyword(merged, key, expiresAtTurn, startsAtTurn);
  }
  for (const { key, expiresAtTurn, startsAtTurn } of windowsOf(
    "classification",
    added.temporaryClassifications,
    added.temporaryClassificationStarts,
  )) {
    merged = addTemporaryClassification(merged, key, expiresAtTurn, startsAtTurn);
  }
  for (const { key, expiresAtTurn, startsAtTurn, payload } of windowsOf(
    "ability",
    added.temporaryAbilities,
    added.temporaryAbilityStarts,
    normalizePayloadMap(added.temporaryAbilityPayloads),
  )) {
    merged = addTemporaryAbility(merged, key, expiresAtTurn, startsAtTurn, payload);
  }
  for (const { key, expiresAtTurn, startsAtTurn, payload } of windowsOf(
    "restriction",
    added.temporaryRestrictions,
    added.temporaryRestrictionStarts,
    normalizeRestrictionPayloadMap(added.temporaryRestrictionPayloads),
  )) {
    merged = addTemporaryRestriction(merged, key, expiresAtTurn, startsAtTurn, payload);
  }
  return merged;
}

export function hasTemporaryKeyword(
  meta: LorcanaCardMeta | undefined,
  currentTurn: number,
  keyword: string,
  options?: {
    isSourceInPlay?: (sourceId: string) => boolean;
  },
): boolean {
  if (!meta) {
    return false;
  }

  const normalizedKeyword = normalizeTemporaryKey(keyword);
  if (!normalizedKeyword) {
    return false;
  }

  const keywordMap = normalizeEffectMap(meta.temporaryKeywords);
  const keywordStarts = normalizeEffectMap(meta.temporaryKeywordStarts);
  const expiryTurn = keywordMap[normalizedKeyword] ?? 0;
  const startTurn = keywordStarts[normalizedKeyword] ?? 1;
  if (!(currentTurn >= startTurn && currentTurn <= expiryTurn)) {
    return false;
  }

  const grants = normalizeKeywordGrantMap(meta.temporaryKeywordGrants)[normalizedKeyword];
  if (grants) {
    return grants.some((grant) => {
      if (!isKeywordGrantInWindow(grant, currentTurn)) {
        return false;
      }
      const grantPayload = grant.payload;
      if (
        grantPayload?.activeWhileSourceInPlay &&
        grantPayload.sourceId &&
        options?.isSourceInPlay
      ) {
        return options.isSourceInPlay(grantPayload.sourceId);
      }
      return true;
    });
  }

  const payload = normalizeKeywordPayloadMap(meta.temporaryKeywordPayloads)[normalizedKeyword];
  if (payload?.activeWhileSourceInPlay && payload.sourceId && options?.isSourceInPlay) {
    return options.isSourceInPlay(payload.sourceId);
  }

  return true;
}

export function getTemporaryKeywordValue(
  meta: LorcanaCardMeta | undefined,
  currentTurn: number,
  keyword: string,
): number {
  if (!hasTemporaryKeyword(meta, currentTurn, keyword)) {
    return 0;
  }

  const normalizedKeyword = normalizeTemporaryKey(keyword);
  if (!meta || !normalizedKeyword) {
    return 0;
  }

  const grants = normalizeKeywordGrantMap(meta.temporaryKeywordGrants)[normalizedKeyword];
  if (grants) {
    return grants
      .filter((grant) => isKeywordGrantInWindow(grant, currentTurn))
      .reduce((sum, grant) => sum + (grant.value ?? 0), 0);
  }

  const values = normalizeValueMap(meta.temporaryKeywordValues);
  const rawValue = values[normalizedKeyword];
  return typeof rawValue === "number" && Number.isFinite(rawValue) ? rawValue : 0;
}

export function addTemporaryAbility(
  meta: LorcanaCardMeta,
  ability: string,
  expiresAtTurn: number,
  startsAtTurn?: number,
  payload?: TemporaryGrantedAbilityPayload,
): LorcanaCardMeta {
  const normalizedAbility = normalizeTemporaryKey(ability);
  if (!normalizedAbility) {
    return meta;
  }

  if (!Number.isFinite(expiresAtTurn) || expiresAtTurn < 1) {
    return meta;
  }

  const normalizedStartsAtTurn =
    typeof startsAtTurn === "number" && Number.isFinite(startsAtTurn) && startsAtTurn >= 1
      ? Math.floor(startsAtTurn)
      : 1;
  const normalizedExpiresAtTurn = Math.floor(expiresAtTurn);
  if (normalizedStartsAtTurn > normalizedExpiresAtTurn) {
    return meta;
  }

  const abilityMap = normalizeEffectMap(meta.temporaryAbilities);
  const abilityStarts = normalizeEffectMap(meta.temporaryAbilityStarts);
  const abilityPayloads = normalizePayloadMap(meta.temporaryAbilityPayloads);
  const later = addTemporaryWindow(
    { ends: abilityMap, starts: abilityStarts, payloads: abilityPayloads },
    normalizeLaterEffects(meta.laterTemporaryEffects),
    "ability",
    normalizedAbility,
    {
      startsAtTurn: normalizedStartsAtTurn,
      expiresAtTurn: normalizedExpiresAtTurn,
      payload: payload?.type?.trim() ? payload : undefined,
    },
    mergeAbilityPayloads,
  );

  return {
    ...meta,
    temporaryAbilities: abilityMap,
    temporaryAbilityStarts: Object.keys(abilityStarts).length > 0 ? abilityStarts : undefined,
    temporaryAbilityPayloads: Object.keys(abilityPayloads).length > 0 ? abilityPayloads : undefined,
    laterTemporaryEffects: later.length > 0 ? later : undefined,
  };
}

export function hasTemporaryAbility(
  meta: LorcanaCardMeta | undefined,
  currentTurn: number,
  ability: string,
): boolean {
  if (!meta) {
    return false;
  }

  const normalizedAbility = normalizeTemporaryKey(ability);
  if (!normalizedAbility) {
    return false;
  }

  const abilityMap = normalizeEffectMap(meta.temporaryAbilities);
  const abilityStarts = normalizeEffectMap(meta.temporaryAbilityStarts);
  const expiryTurn = abilityMap[normalizedAbility] ?? 0;
  const startTurn = abilityStarts[normalizedAbility] ?? 1;
  return currentTurn >= startTurn && currentTurn <= expiryTurn;
}

export function getTemporaryAbilityPayload(
  meta: LorcanaCardMeta | undefined,
  currentTurn: number,
  ability: string,
): TemporaryGrantedAbilityPayload | undefined {
  if (!hasTemporaryAbility(meta, currentTurn, ability)) {
    return undefined;
  }

  const normalizedAbility = normalizeTemporaryKey(ability);
  if (!meta || !normalizedAbility) {
    return undefined;
  }

  return normalizePayloadMap(meta.temporaryAbilityPayloads)[normalizedAbility];
}

export function addTemporaryRestriction(
  meta: LorcanaCardMeta,
  restriction: string,
  expiresAtTurn: number,
  startsAtTurn?: number,
  payload?: TemporaryRestrictionPayload,
): LorcanaCardMeta {
  const normalizedRestriction = normalizeTemporaryKey(restriction);
  if (!normalizedRestriction) {
    return meta;
  }

  if (!Number.isFinite(expiresAtTurn) || expiresAtTurn < 1) {
    return meta;
  }

  const normalizedStartsAtTurn =
    typeof startsAtTurn === "number" && Number.isFinite(startsAtTurn) && startsAtTurn >= 1
      ? Math.floor(startsAtTurn)
      : 1;
  const normalizedExpiresAtTurn = Math.floor(expiresAtTurn);
  if (normalizedStartsAtTurn > normalizedExpiresAtTurn) {
    return meta;
  }

  const restrictionMap = normalizeEffectMap(meta.temporaryRestrictions);
  const restrictionStarts = normalizeEffectMap(meta.temporaryRestrictionStarts);
  const restrictionPayloads = normalizeRestrictionPayloadMap(meta.temporaryRestrictionPayloads);
  const later = addTemporaryWindow(
    { ends: restrictionMap, starts: restrictionStarts, payloads: restrictionPayloads },
    normalizeLaterEffects(meta.laterTemporaryEffects),
    "restriction",
    normalizedRestriction,
    {
      startsAtTurn: normalizedStartsAtTurn,
      expiresAtTurn: normalizedExpiresAtTurn,
      payload: payload?.type?.trim() ? payload : undefined,
    },
    mergeRestrictionPayloads,
  );

  return {
    ...meta,
    temporaryRestrictions: restrictionMap,
    temporaryRestrictionStarts:
      Object.keys(restrictionStarts).length > 0 ? restrictionStarts : undefined,
    temporaryRestrictionPayloads:
      Object.keys(restrictionPayloads).length > 0 ? restrictionPayloads : undefined,
    laterTemporaryEffects: later.length > 0 ? later : undefined,
  };
}

export function hasTemporaryRestriction(
  meta: LorcanaCardMeta | undefined,
  currentTurn: number,
  restriction: string,
  options?: {
    isSourceInPlay?: (sourceId: string) => boolean;
    isCardAtLocation?: boolean;
  },
): boolean {
  if (!meta) {
    return false;
  }

  const normalizedRestriction = normalizeTemporaryKey(restriction);
  if (!normalizedRestriction) {
    return false;
  }

  const restrictionMap = normalizeEffectMap(meta.temporaryRestrictions);
  const restrictionStarts = normalizeEffectMap(meta.temporaryRestrictionStarts);
  const normalizedRestrictionKeys =
    normalizedRestriction === "cant-quest" || normalizedRestriction === "cant-challenge"
      ? [normalizedRestriction, "cant-quest-or-challenge"]
      : [normalizedRestriction];

  const matchedRestriction = normalizedRestrictionKeys.find((candidate) => {
    const expiryTurn = restrictionMap[candidate] ?? 0;
    const startTurn = restrictionStarts[candidate] ?? 1;
    return currentTurn >= startTurn && currentTurn <= expiryTurn;
  });

  if (!matchedRestriction) {
    return false;
  }

  const payload = normalizeRestrictionPayloadMap(meta.temporaryRestrictionPayloads)[
    matchedRestriction
  ];
  if (payload?.activeWhileSourceInPlay && payload.sourceId && options?.isSourceInPlay) {
    return options.isSourceInPlay(payload.sourceId);
  }

  // Evaluate payload condition (e.g., "unless at a location")
  if (payload?.condition && typeof payload.condition === "object") {
    const condition = payload.condition as { type: string; condition?: { type: string } };
    if (condition.type === "not" && condition.condition?.type === "at-location") {
      // Restriction is active only when the card is NOT at a location
      if (options?.isCardAtLocation === true) {
        return false;
      }
    }
  }

  return true;
}

export function pruneExpiredTemporaryEffects(
  meta: LorcanaCardMeta | undefined,
  currentTurn: number,
): LorcanaCardMeta | undefined {
  if (!meta) {
    return meta;
  }

  const temporaryKeywords = normalizeEffectMap(meta.temporaryKeywords);
  const temporaryKeywordStarts = normalizeEffectMap(meta.temporaryKeywordStarts);
  const temporaryKeywordPayloads = normalizeKeywordPayloadMap(meta.temporaryKeywordPayloads);
  const temporaryLostKeywords = normalizeEffectMap(meta.temporaryLostKeywords);
  const temporaryLostKeywordStarts = normalizeEffectMap(meta.temporaryLostKeywordStarts);
  const temporaryClassifications = normalizeEffectMap(meta.temporaryClassifications);
  const temporaryClassificationStarts = normalizeEffectMap(meta.temporaryClassificationStarts);
  const temporaryAbilities = normalizeEffectMap(meta.temporaryAbilities);
  const temporaryAbilityStarts = normalizeEffectMap(meta.temporaryAbilityStarts);
  const temporaryAbilityPayloads = normalizePayloadMap(meta.temporaryAbilityPayloads);
  const temporaryRestrictions = normalizeEffectMap(meta.temporaryRestrictions);
  const temporaryRestrictionStarts = normalizeEffectMap(meta.temporaryRestrictionStarts);
  const temporaryRestrictionPayloads = normalizeRestrictionPayloadMap(
    meta.temporaryRestrictionPayloads,
  );
  const temporaryKeywordValues = normalizeValueMap(meta.temporaryKeywordValues);
  const temporaryKeywordGrants = normalizeKeywordGrantMap(meta.temporaryKeywordGrants);
  const keywordMaps = {
    keywords: temporaryKeywords,
    starts: temporaryKeywordStarts,
    values: temporaryKeywordValues,
    payloads: temporaryKeywordPayloads,
    grants: temporaryKeywordGrants,
  };

  let changed = false;

  // Expire each keyword grant on its own; the aggregate maps follow the grants that remain.
  for (const [keyword, grants] of Object.entries(temporaryKeywordGrants)) {
    if (!(keyword in temporaryKeywords)) {
      delete temporaryKeywordGrants[keyword];
      changed = true;
      continue;
    }
    const remaining = grants.filter((grant) => !isEffectExpired(grant, currentTurn));
    if (remaining.length !== grants.length) {
      setKeywordGrants(keywordMaps, keyword, remaining);
      changed = true;
    }
  }

  for (const [keyword, expiryTurn] of Object.entries(temporaryKeywords)) {
    if (isEffectExpired({ expiresAtTurn: expiryTurn }, currentTurn)) {
      delete temporaryKeywords[keyword];
      changed = true;
    }
  }

  for (const keyword of Object.keys(temporaryKeywordValues)) {
    if (!(keyword in temporaryKeywords)) {
      delete temporaryKeywordValues[keyword];
      changed = true;
    }
  }
  for (const keyword of Object.keys(temporaryKeywordStarts)) {
    if (!(keyword in temporaryKeywords)) {
      delete temporaryKeywordStarts[keyword];
      changed = true;
    }
  }
  for (const keyword of Object.keys(temporaryKeywordPayloads)) {
    if (!(keyword in temporaryKeywords)) {
      delete temporaryKeywordPayloads[keyword];
      changed = true;
    }
  }

  for (const [keyword, expiryTurn] of Object.entries(temporaryLostKeywords)) {
    if (isEffectExpired({ expiresAtTurn: expiryTurn }, currentTurn)) {
      delete temporaryLostKeywords[keyword];
      changed = true;
    }
  }
  for (const keyword of Object.keys(temporaryLostKeywordStarts)) {
    if (!(keyword in temporaryLostKeywords)) {
      delete temporaryLostKeywordStarts[keyword];
      changed = true;
    }
  }

  for (const [classification, expiryTurn] of Object.entries(temporaryClassifications)) {
    if (isEffectExpired({ expiresAtTurn: expiryTurn }, currentTurn)) {
      delete temporaryClassifications[classification];
      changed = true;
    }
  }
  for (const classification of Object.keys(temporaryClassificationStarts)) {
    if (!(classification in temporaryClassifications)) {
      delete temporaryClassificationStarts[classification];
      changed = true;
    }
  }

  for (const [ability, expiryTurn] of Object.entries(temporaryAbilities)) {
    if (isEffectExpired({ expiresAtTurn: expiryTurn }, currentTurn)) {
      delete temporaryAbilities[ability];
      changed = true;
    }
  }
  for (const ability of Object.keys(temporaryAbilityStarts)) {
    if (!(ability in temporaryAbilities)) {
      delete temporaryAbilityStarts[ability];
      changed = true;
    }
  }
  for (const ability of Object.keys(temporaryAbilityPayloads)) {
    if (!(ability in temporaryAbilities)) {
      delete temporaryAbilityPayloads[ability];
      changed = true;
    }
  }

  for (const [restriction, expiryTurn] of Object.entries(temporaryRestrictions)) {
    if (isEffectExpired({ expiresAtTurn: expiryTurn }, currentTurn)) {
      delete temporaryRestrictions[restriction];
      changed = true;
    }
  }
  for (const restriction of Object.keys(temporaryRestrictionStarts)) {
    if (!(restriction in temporaryRestrictions)) {
      delete temporaryRestrictionStarts[restriction];
      changed = true;
    }
  }
  for (const restriction of Object.keys(temporaryRestrictionPayloads)) {
    if (!(restriction in temporaryRestrictions)) {
      delete temporaryRestrictionPayloads[restriction];
      changed = true;
    }
  }

  const laterEffects = normalizeLaterEffects(meta.laterTemporaryEffects);
  const stillLater = promoteLaterEffects(
    {
      "lost-keyword": { ends: temporaryLostKeywords, starts: temporaryLostKeywordStarts },
      classification: { ends: temporaryClassifications, starts: temporaryClassificationStarts },
      ability: {
        ends: temporaryAbilities,
        starts: temporaryAbilityStarts,
        payloads: temporaryAbilityPayloads,
      },
      restriction: {
        ends: temporaryRestrictions,
        starts: temporaryRestrictionStarts,
        payloads: temporaryRestrictionPayloads,
      },
    },
    laterEffects,
    currentTurn,
  );
  if (stillLater.length !== laterEffects.length) {
    changed = true;
  }

  if (!changed) {
    return meta;
  }

  return {
    ...meta,
    temporaryKeywords: Object.keys(temporaryKeywords).length > 0 ? temporaryKeywords : undefined,
    temporaryKeywordStarts:
      Object.keys(temporaryKeywordStarts).length > 0 ? temporaryKeywordStarts : undefined,
    temporaryKeywordValues:
      Object.keys(temporaryKeywordValues).length > 0 ? temporaryKeywordValues : undefined,
    temporaryKeywordPayloads:
      Object.keys(temporaryKeywordPayloads).length > 0 ? temporaryKeywordPayloads : undefined,
    temporaryKeywordGrants:
      Object.keys(temporaryKeywordGrants).length > 0 ? temporaryKeywordGrants : undefined,
    temporaryLostKeywords:
      Object.keys(temporaryLostKeywords).length > 0 ? temporaryLostKeywords : undefined,
    temporaryLostKeywordStarts:
      Object.keys(temporaryLostKeywordStarts).length > 0 ? temporaryLostKeywordStarts : undefined,
    temporaryClassifications:
      Object.keys(temporaryClassifications).length > 0 ? temporaryClassifications : undefined,
    temporaryClassificationStarts:
      Object.keys(temporaryClassificationStarts).length > 0
        ? temporaryClassificationStarts
        : undefined,
    temporaryAbilities: Object.keys(temporaryAbilities).length > 0 ? temporaryAbilities : undefined,
    temporaryAbilityStarts:
      Object.keys(temporaryAbilityStarts).length > 0 ? temporaryAbilityStarts : undefined,
    temporaryAbilityPayloads:
      Object.keys(temporaryAbilityPayloads).length > 0 ? temporaryAbilityPayloads : undefined,
    temporaryRestrictions:
      Object.keys(temporaryRestrictions).length > 0 ? temporaryRestrictions : undefined,
    temporaryRestrictionStarts:
      Object.keys(temporaryRestrictionStarts).length > 0 ? temporaryRestrictionStarts : undefined,
    temporaryRestrictionPayloads:
      Object.keys(temporaryRestrictionPayloads).length > 0
        ? temporaryRestrictionPayloads
        : undefined,
    laterTemporaryEffects: stillLater.length > 0 ? stillLater : undefined,
  };
}

export function pruneTemporaryEffectsByDuration(
  meta: LorcanaCardMeta | undefined,
  duration: string,
): LorcanaCardMeta | undefined {
  if (!meta) {
    return meta;
  }

  const temporaryKeywords = normalizeEffectMap(meta.temporaryKeywords);
  const temporaryKeywordStarts = normalizeEffectMap(meta.temporaryKeywordStarts);
  const temporaryKeywordPayloads = normalizeKeywordPayloadMap(meta.temporaryKeywordPayloads);
  const temporaryKeywordValues = normalizeValueMap(meta.temporaryKeywordValues);
  const temporaryKeywordGrants = normalizeKeywordGrantMap(meta.temporaryKeywordGrants);
  const keywordsWithGrants = new Set(Object.keys(temporaryKeywordGrants));
  let changed = false;

  // Remove only the grants with this duration; other grants of the same keyword stay.
  for (const [keyword, grants] of Object.entries(temporaryKeywordGrants)) {
    const remaining = grants.filter((grant) => grant.payload?.duration !== duration);
    if (remaining.length === grants.length) {
      continue;
    }
    setKeywordGrants(
      {
        keywords: temporaryKeywords,
        starts: temporaryKeywordStarts,
        values: temporaryKeywordValues,
        payloads: temporaryKeywordPayloads,
        grants: temporaryKeywordGrants,
      },
      keyword,
      remaining,
    );
    changed = true;
  }

  for (const [keyword, payload] of Object.entries(temporaryKeywordPayloads)) {
    if (keywordsWithGrants.has(keyword) || payload.duration !== duration) {
      continue;
    }
    delete temporaryKeywords[keyword];
    delete temporaryKeywordStarts[keyword];
    delete temporaryKeywordPayloads[keyword];
    delete temporaryKeywordValues[keyword];
    changed = true;
  }

  if (!changed) {
    return meta;
  }

  return {
    ...meta,
    temporaryKeywords: Object.keys(temporaryKeywords).length > 0 ? temporaryKeywords : undefined,
    temporaryKeywordStarts:
      Object.keys(temporaryKeywordStarts).length > 0 ? temporaryKeywordStarts : undefined,
    temporaryKeywordValues:
      Object.keys(temporaryKeywordValues).length > 0 ? temporaryKeywordValues : undefined,
    temporaryKeywordPayloads:
      Object.keys(temporaryKeywordPayloads).length > 0 ? temporaryKeywordPayloads : undefined,
    temporaryKeywordGrants:
      Object.keys(temporaryKeywordGrants).length > 0 ? temporaryKeywordGrants : undefined,
  };
}

function getPlayerRestrictionMaps(
  state: TemporaryPlayerRestrictionsState,
  playerId: PlayerId,
): {
  restrictions: Record<string, number>;
  starts: Record<string, number>;
  payloads: Record<string, TemporaryPlayerRestrictionPayload>;
} {
  return {
    restrictions: normalizeEffectMap(state.restrictionsByPlayer[playerId]),
    starts: normalizeEffectMap(state.startsByPlayer[playerId]),
    payloads: normalizePlayerRestrictionPayloadMap(state.payloadsByPlayer?.[playerId]),
  };
}

export function addTemporaryPlayerRestriction(
  state: TemporaryPlayerRestrictionsState,
  playerId: PlayerId,
  restriction: string,
  expiresAtTurn: number,
  startsAtTurn?: number,
  payload?: TemporaryPlayerRestrictionPayload,
): TemporaryPlayerRestrictionsState {
  const normalizedRestriction = normalizeTemporaryKey(restriction);
  if (!normalizedRestriction) {
    return state;
  }

  if (!Number.isFinite(expiresAtTurn) || expiresAtTurn < 1) {
    return state;
  }

  const normalizedStartsAtTurn =
    typeof startsAtTurn === "number" && Number.isFinite(startsAtTurn) && startsAtTurn >= 1
      ? Math.floor(startsAtTurn)
      : 1;
  const normalizedExpiresAtTurn = Math.floor(expiresAtTurn);
  if (normalizedStartsAtTurn > normalizedExpiresAtTurn) {
    return state;
  }

  const nextRestrictionsByPlayer = { ...state.restrictionsByPlayer };
  const nextStartsByPlayer = { ...state.startsByPlayer };
  const nextPayloadsByPlayer = { ...state.payloadsByPlayer };
  const { restrictions, starts, payloads } = getPlayerRestrictionMaps(state, playerId);
  const later = addTemporaryWindow(
    { ends: restrictions, starts, payloads },
    normalizeLaterEffects(state.laterByPlayer?.[playerId]),
    "player-restriction",
    normalizedRestriction,
    {
      startsAtTurn: normalizedStartsAtTurn,
      expiresAtTurn: normalizedExpiresAtTurn,
      payload: payload?.type?.trim() ? payload : undefined,
    },
    usePayloadOfLatest,
  );

  nextRestrictionsByPlayer[playerId] = restrictions;
  nextStartsByPlayer[playerId] = starts;
  nextPayloadsByPlayer[playerId] = payloads;
  const { [playerId]: _replaced, ...otherLater } = state.laterByPlayer ?? {};
  const nextLaterByPlayer: TemporaryPlayerRestrictionsState["laterByPlayer"] =
    later.length > 0 ? { ...otherLater, [playerId]: later } : otherLater;

  return {
    restrictionsByPlayer: nextRestrictionsByPlayer,
    startsByPlayer: nextStartsByPlayer,
    payloadsByPlayer: nextPayloadsByPlayer,
    ...(Object.keys(nextLaterByPlayer).length > 0 ? { laterByPlayer: nextLaterByPlayer } : {}),
  };
}

export function hasTemporaryPlayerRestriction(
  state: TemporaryPlayerRestrictionsState | undefined,
  playerId: PlayerId,
  currentTurn: number,
  restriction: string,
): boolean {
  if (!state) {
    return false;
  }

  const normalizedRestriction = normalizeTemporaryKey(restriction);
  if (!normalizedRestriction) {
    return false;
  }

  const { restrictions, starts } = getPlayerRestrictionMaps(state, playerId);
  const expiryTurn = restrictions[normalizedRestriction] ?? 0;
  const startTurn = starts[normalizedRestriction] ?? 1;
  return currentTurn >= startTurn && currentTurn <= expiryTurn;
}

export function pruneExpiredTemporaryPlayerRestrictions(
  state: TemporaryPlayerRestrictionsState | undefined,
  currentTurn: number,
): TemporaryPlayerRestrictionsState | undefined {
  if (!state) {
    return state;
  }

  const restrictionsByPlayer: Record<PlayerId, Record<string, number>> = {};
  const startsByPlayer: Record<PlayerId, Record<string, number>> = {};
  const payloadsByPlayer: Record<PlayerId, Record<string, TemporaryPlayerRestrictionPayload>> = {};
  const laterByPlayer: Record<PlayerId, LaterTemporaryEffect[]> = {};

  for (const playerId of new Set<PlayerId>([
    ...(Object.keys(state.restrictionsByPlayer) as PlayerId[]),
    ...(Object.keys(state.startsByPlayer) as PlayerId[]),
    ...(Object.keys(state.payloadsByPlayer ?? {}) as PlayerId[]),
    ...(Object.keys(state.laterByPlayer ?? {}) as PlayerId[]),
  ])) {
    const { restrictions, starts, payloads } = getPlayerRestrictionMaps(state, playerId);

    for (const [restriction, expiryTurn] of Object.entries(restrictions)) {
      if (isEffectExpired({ expiresAtTurn: expiryTurn }, currentTurn)) {
        delete restrictions[restriction];
      }
    }

    for (const restriction of Object.keys(starts)) {
      if (!(restriction in restrictions)) {
        delete starts[restriction];
      }
    }
    for (const restriction of Object.keys(payloads)) {
      if (!(restriction in restrictions)) {
        delete payloads[restriction];
      }
    }
    const later = promoteLaterEffects(
      { "player-restriction": { ends: restrictions, starts, payloads } },
      normalizeLaterEffects(state.laterByPlayer?.[playerId]),
      currentTurn,
    );
    if (later.length > 0) {
      laterByPlayer[playerId] = later;
    }

    if (Object.keys(restrictions).length > 0) {
      restrictionsByPlayer[playerId] = restrictions;
    }
    if (Object.keys(starts).length > 0) {
      startsByPlayer[playerId] = starts;
    }
    if (Object.keys(payloads).length > 0) {
      payloadsByPlayer[playerId] = payloads;
    }
  }

  return {
    restrictionsByPlayer,
    startsByPlayer,
    payloadsByPlayer,
    ...(Object.keys(laterByPlayer).length > 0 ? { laterByPlayer } : {}),
  };
}
