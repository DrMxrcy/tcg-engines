import { appendFileSync, mkdirSync } from "node:fs";
import { describe, expect, it } from "bun:test";
import { computeAutomatedActionStateFingerprint, createRecordCardCatalog, getLorcanaServerAuthoritativeSnapshot, loadLorcanaServerAuthoritativeState, type LorcanaCard } from "@tcg/lorcana-engine";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import { createFixture } from "../../lib/features/simulator-devtools/fixtures/fixture-factory.js";
import { all001Cards } from "@tcg/lorcana-cards/cards/001";
import { all002Cards } from "@tcg/lorcana-cards/cards/002";
import { all003Cards } from "@tcg/lorcana-cards/cards/003";
import { all004Cards } from "@tcg/lorcana-cards/cards/004";
import { all005Cards } from "@tcg/lorcana-cards/cards/005";
import { all006Cards } from "@tcg/lorcana-cards/cards/006";
import { all007Cards } from "@tcg/lorcana-cards/cards/007";
import { all008Cards } from "@tcg/lorcana-cards/cards/008";
import { all009Cards } from "@tcg/lorcana-cards/cards/009";
import { all010Cards } from "@tcg/lorcana-cards/cards/010";
import { all011Cards } from "@tcg/lorcana-cards/cards/011";
import { all012Cards } from "@tcg/lorcana-cards/cards/012";
import { all013Cards } from "@tcg/lorcana-cards/cards/013";
import { all014Cards } from "@tcg/lorcana-cards/cards/014";

const POOL = [...all001Cards, ...all002Cards, ...all003Cards, ...all004Cards, ...all005Cards, ...all006Cards, ...all007Cards, ...all008Cards, ...all009Cards, ...all010Cards, ...all011Cards, ...all012Cards, ...all013Cards, ...all014Cards]
  .filter((c: any) => c?.name != null && !c.missingImplementation) as LorcanaCard[];
const CATALOG = createRecordCardCatalog("fuzz", Object.fromEntries((POOL as any[]).map((c) => [c.id, c])) as any);
const INKS = ["amber", "amethyst", "emerald", "ruby", "sapphire", "steel"];
const OUT = process.env.FUZZ_OUT ?? "/w/.runs/fuzz";
const START = Number(process.env.FUZZ_START ?? 0);
const COUNT = Number(process.env.FUZZ_COUNT ?? 10);
const ACTION_LIMIT = 2500;
const TURN_LIMIT = 80;

function rng(seed: number) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function buildDeck(r: () => number): { deck: LorcanaCard[]; names: string[]; inks: string[] } {
  const a = INKS[Math.floor(r() * 6)]; let b = a; while (b === a) b = INKS[Math.floor(r() * 6)];
  const byName = new Map<string, LorcanaCard>();
  for (const c of POOL as any[]) { const ink: string[] = c.inkType ?? []; if (ink.length && ink.every((i) => i === a || i === b)) { const k = c.name + (c.version ? " - " + c.version : ""); if (!byName.has(k)) byName.set(k, c); } }
  const keys = [...byName.keys()]; const picked: string[] = [];
  while (picked.length < 15 && keys.length) { const i = Math.floor(r() * keys.length); picked.push(keys.splice(i, 1)[0]!); }
  const deck: LorcanaCard[] = []; for (const k of picked) for (let n = 0; n < 4; n++) deck.push(byName.get(k)!);
  return { deck, names: picked, inks: [a, b] };
}
const ZONES = ["deck", "hand", "play", "discard", "inkwell", "limbo"];
function countCards(engine: LorcanaMultiplayerTestEngine, p: string) {
  let n = 0; for (const z of ZONES) { const ids = engine.getCardInstanceIdsInZone(z, p); n += ids.length; if (z === "play") for (const id of ids) n += engine.getCardsUnder(id as any).length; }
  return n;
}
function norm(v: any): any { if (Array.isArray(v)) return v.map(norm); if (v && typeof v === "object") { const o: any = {}; for (const k of Object.keys(v).sort()) { if (/^(timestamp|time|now|createdAt|updatedAt|startedAt|lastUpdated|gameID|matchID|rulesetHash)$/i.test(k)) continue; o[k] = norm(v[k]); } return o; } return v; }
function normJson(s: any) { return JSON.stringify(norm(s)); }
function diffPaths(a: any, b: any, p = "", out: string[] = []): string[] { if (out.length > 12) return out; if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) { out.push(p + " type"); return out; } if (a && typeof a === "object") { const ks = new Set([...Object.keys(a), ...Object.keys(b ?? {})]); for (const k of ks) diffPaths(a[k], b?.[k], p + "." + k, out); return out; } if (a !== b) out.push(p + " " + JSON.stringify(a)?.slice(0, 60) + " != " + JSON.stringify(b)?.slice(0, 60)); return out; }
function playGame(seedNum: number, captureAll = false) {
  const r = rng(seedNum * 2654435761);
  const d1 = buildDeck(r), d2 = buildDeck(r);
  const fixture = createFixture({ description: "fuzz", id: "fuzz-" + seedNum, name: "fuzz", playerOne: { deck: d1.deck }, playerTwo: { deck: d2.deck }, seed: "fuzz-" + seedNum, skipPreGame: false } as any);
  const engine = LorcanaMultiplayerTestEngine.createWithFixture(fixture.playerOne, fixture.playerTwo, { seed: "fuzz-" + seedNum, skipPreGame: false });
  const rec: any = { seed: seedNum, decks: [d1, d2].map((d) => ({ inks: d.inks, names: d.names })), issues: [] as any[], fallbacks: {}, blocked: {}, failedExec: 0, moves: {} };
  const fps: string[] = []; const snaps: string[] = [];
  let actions = 0; let conservationFlagged = false; let lastFp = ""; let repeat = 0;
  try {
    for (; actions < ACTION_LIMIT; actions++) {
      const server = engine.asServer();
      if (server.getWinner()) { rec.end = "winner"; break; }
      if (server.getTurnNumber() > TURN_LIMIT) { rec.end = "turn-limit"; break; }
      const fp = computeAutomatedActionStateFingerprint(server.getState());
      fps.push(fp); if (captureAll) snaps.push(normJson(server.getState()));
      if (fp === lastFp) { if (++repeat >= 6) { rec.end = "repeated-state"; rec.issues.push({ kind: "repeated-state", turn: server.getTurnNumber(), actions }); break; } } else { repeat = 0; lastFp = fp; }
      if (seedNum % 5 === 0 && (actions === 30 || actions === 70)) {
        try {
          const snap = JSON.parse(JSON.stringify(getLorcanaServerAuthoritativeSnapshot(server as any, engine.getCardsMaps())));
          const loaded: any = loadLorcanaServerAuthoritativeState(snap.state, snap.cardsMaps, CATALOG);
          const d0 = diffPaths(norm(JSON.parse(JSON.stringify(server.getState()))), norm(JSON.parse(JSON.stringify(loaded.getState()))));
          if (d0.length) rec.issues.push({ kind: "snapshot-diff", actions, paths: d0 });
          for (let k = 0; k < 8; k++) {
            if (server.getWinner()) break;
            const ra = server.takeAutomatedActionForCurrentActor({}); const rb = loaded.takeAutomatedActionForCurrentActor({});
            actions++;
            const da = diffPaths(norm(JSON.parse(JSON.stringify(server.getState()))), norm(JSON.parse(JSON.stringify(loaded.getState()))));
            if (da.length) { rec.issues.push({ kind: "snapshot-divergence", actions, step: k, a: ra.selectedCandidate ? JSON.stringify(ra.selectedCandidate).slice(0, 200) : null, b: rb.selectedCandidate ? JSON.stringify(rb.selectedCandidate).slice(0, 200) : null, paths: da }); break; }
          }
        } catch (e: any) { rec.issues.push({ kind: "snapshot-crash", actions, message: String(e?.message ?? e).slice(0, 300), stack: String(e?.stack ?? "").split("\n").slice(0, 6).join(" | ") }); }
        continue;
      }
      const preSnap = JSON.stringify(getLorcanaServerAuthoritativeSnapshot(server as any, engine.getCardsMaps()));
      const res = server.takeAutomatedActionForCurrentActor({});
      if (res.fallbackTaken) rec.fallbacks[res.fallbackTaken] = (rec.fallbacks[res.fallbackTaken] ?? 0) + 1;
      if (res.blocked) { const k = res.blocked.reason + ":" + res.blocked.passTurnErrorCode; rec.blocked[k] = (rec.blocked[k] ?? 0) + 1; }
      if (!res.finalResult.success) { rec.failedExec++; if (rec.failedExec <= 5) rec.issues.push({ kind: "exec-fail", turn: server.getTurnNumber(), error: (res.finalResult as any).error, code: (res.finalResult as any).errorCode, cand: res.selectedCandidate ? JSON.stringify(res.selectedCandidate).slice(0, 400) : undefined }); }
      if (res.fallbackTaken === "concede") { const st: any = server.getState(); const en: any = server.enumerateAutomatedActionsForCurrentActor({}); const board = (pl: string) => engine.getCardInstanceIdsInZone("play", pl).map((id: string) => { const c: any = engine.getCard(id as any); let d: any = {}; try { d = engine.getCardDefinition(id); } catch {} return { id, n: d.name + " - " + (d.version ?? ""), dmg: c?.damage, ex: c?.exerted ?? c?.state, kw: (d.abilities ?? []).filter((a: any) => a.type === "keyword").map((a: any) => a.keyword) }; }); rec.diag0 = { actor: en.actorId, cands: en.candidates.length, diags: JSON.stringify(en.diagnostics).slice(0, 2500), unsupported: JSON.stringify(en.unsupportedSkips).slice(0, 1200), validation: JSON.stringify(en.validationSkips).slice(0, 1500), p1: board("player_one"), p2: board("player_two"), moves: (() => { try { return JSON.stringify((engine.asPlayerTwo() as any).getAvailableMoves?.() ?? null).slice(0, 1500); } catch (e: any) { return "ERR " + e.message; } })() }; rec.diag = { pending: JSON.stringify(st.G.pendingEffects ?? []).slice(0, 3000), bag: JSON.stringify(st.G.triggeredAbilities?.bag?.items ?? []).slice(0, 2000), last: engine.getMoveHistory(4).map((m: any) => { const id = m.input?.args?.cardId; let d = ""; try { d = id ? (engine.getCardDefinition(id) as any).name + " - " + ((engine.getCardDefinition(id) as any).version ?? "") : ""; } catch {} return m.moveId + " " + d + " " + JSON.stringify(m.input?.args ?? {}).slice(0, 200); }) }; appendFileSync(OUT + "/snap-" + seedNum + ".json", preSnap); rec.end = "concede"; rec.issues.push({ kind: "concede", turn: server.getTurnNumber(), blocked: res.blocked, cands: res.orderedCandidates.length }); break; }
      if (!conservationFlagged) for (const p of ["player_one", "player_two"]) { const n = countCards(engine, p); if (n !== 60) { conservationFlagged = true; rec.diag = (() => { const all: any[] = []; for (const z of ZONES) for (const id of engine.getCardInstanceIdsInZone(z, p)) { all.push({ id, z, def: (() => { try { return (engine.getCardDefinition(id) as any).name + " - " + ((engine.getCardDefinition(id) as any).version ?? ""); } catch { return "?"; } })() }); if (z === "play") for (const u of engine.getCardsUnder(id as any)) all.push({ id: u, z: "under:" + id, def: (() => { try { return (engine.getCardDefinition(u) as any).name; } catch { return "?"; } })() }); } const seen: Record<string, number> = {}; for (const a of all) seen[a.id] = (seen[a.id] ?? 0) + 1; const dups = all.filter((a) => seen[a.id] > 1); const lastAct = engine.getMoveHistory(3).map((m: any) => { const id = m.input?.args?.cardId; let d = ""; try { d = id ? (engine.getCardDefinition(id) as any).name + " - " + ((engine.getCardDefinition(id) as any).version ?? "") : ""; } catch {} return m.moveId + " " + d; }); return { dups, lastAct, under: all.filter((a) => a.z.startsWith("under")) }; })(); rec.issues.push({ kind: "card-count", player: p, count: n, turn: server.getTurnNumber(), actions, lastMoves: engine.getMoveHistory(4).map((m: any) => m.moveId + ":" + JSON.stringify(m.args ?? m.input ?? {}).slice(0, 200)) }); } }
      const lore = (server.getState() as any).G.lore ?? {};
      for (const [p, v] of Object.entries(lore)) if ((v as number) < 0) rec.issues.push({ kind: "negative-lore", p, v });
    }
    if (!rec.end) { appendFileSync(OUT + "/snap-" + seedNum + ".json", JSON.stringify(getLorcanaServerAuthoritativeSnapshot(engine.asServer() as any, engine.getCardsMaps()))); rec.end = "action-limit"; rec.issues.push({ kind: "action-limit", turn: engine.asServer().getTurnNumber(), last: engine.getMoveHistory(12).map((m: any) => { const id = m.input?.args?.cardId ?? m.input?.args?.bagId; let d = ""; try { d = m.input?.args?.cardId ? (engine.getCardDefinition(m.input.args.cardId) as any).name + " - " + ((engine.getCardDefinition(m.input.args.cardId) as any).version ?? "") : ""; } catch {} return m.playerId + " " + m.moveId + " " + d + " " + JSON.stringify(m.input?.args ?? {}).slice(0, 160); }), lore: (engine.asServer().getState() as any).G.lore }); }
  } catch (e: any) {
    rec.end = "crash"; rec.issues.push({ kind: "crash", message: String(e?.message ?? e).slice(0, 500), stack: String(e?.stack ?? "").split("\n").slice(0, 8).join(" | "), actions, lastMoves: (() => { try { return engine.getMoveHistory(5).map((m: any) => m.moveId + ":" + JSON.stringify(m.args ?? m.input ?? {}).slice(0, 200)); } catch { return []; } })() });
  }
  rec.exercised = {}; try { for (const m of engine.getMoveHistory() as any[]) { rec.moves[m.moveId] = (rec.moves[m.moveId] ?? 0) + 1; const seen = new Set<string>(); const walk = (v: any) => { if (typeof v === "string") { if (seen.has(v)) return; seen.add(v); try { const d = engine.getCardDefinitionId(v); if (d) rec.exercised[m.moveId + "|" + d] = (rec.exercised[m.moveId + "|" + d] ?? 0) + 1; } catch {} } else if (v && typeof v === "object") for (const x of Object.values(v)) walk(x); }; walk(m.input); } } catch {}
  rec.actions = actions; rec.turns = engine.asServer().getTurnNumber(); rec.winner = engine.asServer().getWinner(); rec.lore = (engine.asServer().getState() as any).G.lore;
  rec.fpHash = fps.length + ":" + fps[fps.length - 1]; if (captureAll) rec.snaps = snaps;
  return rec;
}
describe("audit diag", () => {
  it("plays seeded random games", () => {
    mkdirSync(OUT, { recursive: true });
    const file = OUT + "/games-" + START + ".jsonl";
    const SEEDS = (process.env.FUZZ_SEEDS ?? "").split(",").filter(Boolean).map(Number); for (const s of SEEDS) {
      const t = Date.now(); const rec = playGame(s); rec.ms = Date.now() - t;
      if (s % 20 === 0) { const a = playGame(s, true), b = playGame(s, true); let i = 0; while (i < a.snaps.length && a.snaps[i] === b.snaps[i]) i++; if (i < a.snaps.length || a.snaps.length !== b.snaps.length) rec.issues.push({ kind: "nondeterministic", firstDivergentStep: i, lenA: a.snaps.length, lenB: b.snaps.length, paths: i < a.snaps.length && i < b.snaps.length ? diffPaths(JSON.parse(a.snaps[i]), JSON.parse(b.snaps[i])) : [] }); }
      appendFileSync(file, JSON.stringify(rec) + "\n");
    }
    expect(true).toBe(true);
  }, 0);
});
