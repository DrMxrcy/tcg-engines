// CHORE-38 gate harness: seeded random bot games over all 14 sets (copy of the 2026-12-10 zz-audit-fuzz3).
// Env: FUZZ_START, FUZZ_COUNT or FUZZ_SEEDS, FUZZ_OUT, FUZZ_EXERCISED (deck bias list for seed % 4 === 2; keep it fixed so decks match the baseline).
// FUZZ_SEATS (2, 3 or 4; default 2): seats 3 and 4 join as additional fixture players (player_three, player_four) with their own
// random decks drawn after the first two, so a 2-seat game is unchanged. Multi-seat games scale the action and turn limits by seats.
// FUZZ_PRESET (optional; needs FUZZ_SEATS 3 or 4): "pod" (plan 151) opens each game with the engine's seeded random starting player
// (pickLorcanaPodStartingPlayer, seed "fuzz-<seed>") instead of the bots' first-player choice; decks, rules and 20 lore are unchanged.
// "coconut" (plan 159): the same start, 25 lore, and a Coconut per seat. Coconuts are dealt round-robin by seed and seat, so 31 games
// cover each of them once per seat; a deck gets 4 copies of up to 3 cards named after its Coconut in place of its last picks.
import { appendFileSync, mkdirSync } from "node:fs";
import { describe, expect, it } from "bun:test";
import { computeAutomatedActionStateFingerprint, createRecordCardCatalog, getLorcanaServerAuthoritativeSnapshot, loadLorcanaServerAuthoritativeState, type LorcanaCard } from "@tcg/lorcana-engine";
import * as LorcanaEngine from "@tcg/lorcana-engine";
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
// A variable path: checkouts from before the Coconut cards have no such export, and only the coconut preset needs it.
const COCONUT_MODULE = "@tcg/lorcana-cards/cards/coconut";
const COCO: any = process.env.FUZZ_PRESET === "coconut" ? await import(COCONUT_MODULE) : null;

const POOL = [...all001Cards, ...all002Cards, ...all003Cards, ...all004Cards, ...all005Cards, ...all006Cards, ...all007Cards, ...all008Cards, ...all009Cards, ...all010Cards, ...all011Cards, ...all012Cards, ...all013Cards, ...all014Cards]
  .filter((c: any) => c?.name != null && !c.missingImplementation) as LorcanaCard[];
const CATALOG = createRecordCardCatalog("fuzz", Object.fromEntries([...(POOL as any[]), ...((COCO?.allCoconuts ?? []) as any[]).map((c) => COCO.coconutEngineCard(c))].map((c) => [c.id, c])) as any);
const INKS = ["amber", "amethyst", "emerald", "ruby", "sapphire", "steel"];
const OUT = process.env.FUZZ_OUT ?? "/w/.runs/fuzz";
const START = Number(process.env.FUZZ_START ?? 0);
const COUNT = Number(process.env.FUZZ_COUNT ?? 10);
const SEATS = Number(process.env.FUZZ_SEATS ?? 2);
if (![2, 3, 4].includes(SEATS)) throw new Error("FUZZ_SEATS must be 2, 3 or 4, got " + process.env.FUZZ_SEATS);
const MULTI = SEATS > 2;
const EXTRA_IDS = ["player_three", "player_four"].slice(0, SEATS - 2);
const PLAYERS = ["player_one", "player_two", ...EXTRA_IDS];
const ACTION_LIMIT = MULTI ? 1250 * SEATS : 2500;
const PRESET = process.env.FUZZ_PRESET ?? "";
if (!["", "pod", "coconut"].includes(PRESET)) throw new Error("FUZZ_PRESET must be pod or coconut, got " + PRESET);
if (PRESET !== "" && !MULTI) throw new Error("FUZZ_PRESET=" + PRESET + " needs FUZZ_SEATS 3 or 4");
import { readFileSync as __rf } from "node:fs";
const EXERCISED = new Set<string>((() => { try { return JSON.parse(__rf(process.env.FUZZ_EXERCISED ?? "/suite/harness/exercised.json", "utf8")); } catch { return []; } })());
const SETS = [all001Cards, all002Cards, all003Cards, all004Cards, all005Cards, all006Cards, all007Cards, all008Cards, all009Cards, all010Cards, all011Cards, all012Cards, all013Cards, all014Cards].map((s) => new Set((s as any[]).map((c) => c?.id)));
const TURN_LIMIT = MULTI ? 40 * SEATS : 80;

function rng(seed: number) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function buildDeck(r: () => number, mode: number): { deck: LorcanaCard[]; names: string[]; inks: string[] } {
  const a = INKS[Math.floor(r() * 6)]; let b = a; while (b === a) b = INKS[Math.floor(r() * 6)];
  if (mode === 1) b = a;
  const setIdx = mode === 3 ? 9 + Math.floor(r() * 5) : -1;
  const byName = new Map<string, LorcanaCard>();
  for (const c of POOL as any[]) { const ink: string[] = c.inkType ?? []; if (setIdx >= 0 && !SETS[setIdx]!.has(c.id)) continue; if (ink.length && ink.every((i) => i === a || i === b)) { const k = c.name + (c.version ? " - " + c.version : ""); if (!byName.has(k)) byName.set(k, c); } }
  const keys = [...byName.keys()]; const picked: string[] = [];
  if (mode === 2) { const fresh = keys.filter((k) => !EXERCISED.has((byName.get(k) as any).id)); while (picked.length < 10 && fresh.length) { const i = Math.floor(r() * fresh.length); const k = fresh.splice(i, 1)[0]!; picked.push(k); keys.splice(keys.indexOf(k), 1); } }
  while (picked.length < 15 && keys.length) { const i = Math.floor(r() * keys.length); picked.push(keys.splice(i, 1)[0]!); }
  const deck: LorcanaCard[] = []; for (const k of picked) for (let n = 0; n < 4; n++) deck.push(byName.get(k)!);
  return { deck, names: picked, inks: [a, b] };
}
const ZONES = ["deck", "hand", "play", "discard", "inkwell", "limbo"];
type SeatDeck = ReturnType<typeof buildDeck> & { coconut?: any };
function giveCoconut(d: SeatDeck, index: number): SeatDeck {
  const coconut = COCO.allCoconuts[index % COCO.allCoconuts.length];
  const names = String(coconut.name).split(" & ");
  const own = [...new Map((POOL as any[]).filter((c) => names.some((n) => c.name === n || c.name.startsWith(n + " &"))).map((c) => [c.name + " - " + c.version, c])).entries()].slice(0, 3);
  const deck = [...d.deck]; const picked = [...d.names];
  own.forEach(([name, card], i) => { const at = picked.length - 1 - i; picked[at] = name; for (let n = 0; n < 4; n++) deck[at * 4 + n] = card; });
  return { ...d, deck, names: picked, coconut };
}
/** Fixture fields of a seat beyond its deck: the Coconut and the cards it brings from outside the game. */
function coconutSeat(d: SeatDeck) { return d.coconut ? { coconut: COCO.coconutEngineCard(d.coconut), collection: d.coconut.collection ?? [] } : {}; }
function countCards(engine: LorcanaMultiplayerTestEngine, p: string, outside: Set<string>) {
  const s = new Set<string>(); for (const z of ZONES) { const ids = engine.getCardInstanceIdsInZone(z, p); for (const id of ids) s.add(id); if (z === "play") for (const id of ids) for (const u of engine.getCardsUnder(id as any)) s.add(u); }
  for (const id of outside) s.delete(id);
  return s.size;
}
function norm(v: any): any { if (Array.isArray(v)) return v.map(norm); if (v && typeof v === "object") { const o: any = {}; for (const k of Object.keys(v).sort()) { if (/^(timestamp|time|now|createdAt|updatedAt|startedAt|lastUpdated|gameID|matchID|rulesetHash)$/i.test(k)) continue; o[k] = norm(v[k]); } return o; } return v; }
function normJson(s: any) { return JSON.stringify(norm(s)); }
function diffPaths(a: any, b: any, p = "", out: string[] = []): string[] { if (out.length > 12) return out; if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) { out.push(p + " type"); return out; } if (a && typeof a === "object") { const ks = new Set([...Object.keys(a), ...Object.keys(b ?? {})]); for (const k of ks) diffPaths(a[k], b?.[k], p + "." + k, out); return out; } if (a !== b) out.push(p + " " + JSON.stringify(a)?.slice(0, 60) + " != " + JSON.stringify(b)?.slice(0, 60)); return out; }
function playGame(seedNum: number, captureAll = false) {
  const r = rng(seedNum * 2654435761);
  const mode = seedNum % 4; let d1: SeatDeck = buildDeck(r, mode), d2: SeatDeck = buildDeck(r, mode); let dx: SeatDeck[] = EXTRA_IDS.map(() => buildDeck(r, mode));
  if (PRESET === "coconut") { d1 = giveCoconut(d1, seedNum); d2 = giveCoconut(d2, seedNum + 8); dx = dx.map((d, i) => giveCoconut(d, seedNum + 16 + 8 * i)); }
  const fixture = createFixture({ description: "fuzz", id: "fuzz-" + seedNum, name: "fuzz", playerOne: { deck: d1.deck }, playerTwo: { deck: d2.deck }, seed: "fuzz-" + seedNum, skipPreGame: false } as any);
  const engine = LorcanaMultiplayerTestEngine.createWithFixture({ ...fixture.playerOne, ...coconutSeat(d1) }, { ...fixture.playerTwo, ...coconutSeat(d2) }, MULTI ? { ...(PRESET === "coconut" ? { matchRules: { loreToWin: 25 } } : {}), seed: "fuzz-" + seedNum, skipPreGame: false, additionalPlayers: Object.fromEntries(EXTRA_IDS.map((id, i) => [id, { deck: dx[i]!.deck, ...coconutSeat(dx[i]!) }])) } : { seed: "fuzz-" + seedNum, skipPreGame: false });
  const rec: any = { mode, seed: seedNum, decks: [d1, d2, ...dx].map((d) => ({ inks: d.inks, names: d.names, ...((d as SeatDeck).coconut ? { coconut: (d as SeatDeck).coconut.id } : {}) })), issues: [] as any[], fallbacks: {}, blocked: {}, failedExec: 0, moves: {} };
  const outside = new Set<string>(PLAYERS.flatMap((p) => ["collection", "command"].flatMap((z) => ((engine.asServer().getState() as any).ctx.zones.private.zoneCards[z + ":" + p] ?? []) as string[]))); // not part of the 60, also once they left with their player
  const fps: string[] = []; const snaps: string[] = [];
  let actions = 0; let conservationFlagged = false; let lastFp = ""; let repeat = 0;
  try {
    if (PRESET !== "") {
      const pick = (LorcanaEngine as any)[PRESET === "pod" ? "pickLorcanaPodStartingPlayer" : "pickLorcanaCoconutStartingPlayer"] as ((seed: string, seats: readonly string[]) => string) | undefined;
      if (!pick) throw new Error("FUZZ_PRESET=" + PRESET + ": this engine has no seeded starting player for it (plans 151, 159)");
      const server = engine.asServer(); const first = pick("fuzz-" + seedNum, PLAYERS);
      const chooser = (server.getState() as any).ctx.status.choosingFirstPlayer;
      const chosen = server.chooseFirstPlayer(chooser, first);
      if (!chosen.success) throw new Error("FUZZ_PRESET=" + PRESET + ": starting player refused: " + (chosen as any).error);
      rec.preset = PRESET; rec.startingPlayer = first;
    }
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
            if (da.length) { rec.issues.push({ kind: "snapshot-divergence", fa: ra.fallbackTaken, fb: rb.fallbackTaken, ca: ra.orderedCandidates?.length, cb: rb.orderedCandidates?.length, actor: (ra as any).actorId, sa: ra.finalResult?.success, sb: rb.finalResult?.success, ea: (ra.finalResult as any)?.error, eb: (rb.finalResult as any)?.error, actions, step: k, a: ra.selectedCandidate ? JSON.stringify(ra.selectedCandidate).slice(0, 200) : null, b: rb.selectedCandidate ? JSON.stringify(rb.selectedCandidate).slice(0, 200) : null, paths: da }); break; }
          }
        } catch (e: any) { rec.issues.push({ kind: "snapshot-crash", actions, message: String(e?.message ?? e).slice(0, 300), stack: String(e?.stack ?? "").split("\n").slice(0, 6).join(" | ") }); }
        continue;
      }
      const __pre = process.env.DIAG ? JSON.stringify(getLorcanaServerAuthoritativeSnapshot(server as any, engine.getCardsMaps())) : "";
      const res = server.takeAutomatedActionForCurrentActor({});
      if (process.env.DIAG && res.fallbackTaken === "concede") appendFileSync(OUT + "/snap-" + seedNum + ".json", __pre);
      if (res.fallbackTaken) rec.fallbacks[res.fallbackTaken] = (rec.fallbacks[res.fallbackTaken] ?? 0) + 1;
      if (res.blocked) { const k = res.blocked.reason + ":" + res.blocked.passTurnErrorCode; rec.blocked[k] = (rec.blocked[k] ?? 0) + 1; }
      if (!res.finalResult.success) { rec.failedExec++; if (rec.failedExec <= 5) rec.issues.push({ kind: "exec-fail", turn: server.getTurnNumber(), error: (res.finalResult as any).error, code: (res.finalResult as any).errorCode, cand: res.selectedCandidate ? JSON.stringify(res.selectedCandidate).slice(0, 400) : undefined }); }
      if (res.fallbackTaken === "concede") { let human: any = null; try { human = MULTI ? { ...Object.fromEntries(PLAYERS.map((p) => [p, (engine.asLorcanaPlayer(p) as any).enumerateMoves().filter((m: string) => !m.startsWith("manual") && m !== "concede")])), actor: (res as any).actorId } : { p1: (engine.asPlayerOne() as any).enumerateMoves().filter((m: string) => !m.startsWith("manual") && m !== "concede"), p2: (engine.asPlayerTwo() as any).enumerateMoves().filter((m: string) => !m.startsWith("manual") && m !== "concede"), actor: (res as any).actorId }; } catch (e: any) { human = "err " + String(e?.message).slice(0, 80); } rec.end = "concede"; rec.issues.push({ kind: "concede", turn: server.getTurnNumber(), blocked: res.blocked, cands: res.orderedCandidates.length, human }); break; }
      if (res.selectedCandidate && res.finalResult.success) { const fam = (res.selectedCandidate as any).family; rec.families = rec.families ?? {}; rec.families[fam] = (rec.families[fam] ?? 0) + 1; }
      {
        const S: any = server.getState(); const G = S.G; const bagN = G.triggeredAbilities?.bag?.items?.length ?? 0; const penN = G.pendingEffects?.length ?? 0;
        if (bagN === 0 && penN === 0 && !server.getWinner()) {
          const removed: string[] = G.removedPlayers ?? [];
          for (const p of PLAYERS) {
            if (removed.includes(p)) continue; // CR 9.2.3: a player who left has all their cards in limbo
            const under = new Set<string>(); for (const id of engine.getCardInstanceIdsInZone("play", p)) for (const u of engine.getCardsUnder(id as any)) under.add(u);
            const lim = engine.getCardInstanceIdsInZone("limbo", p).filter((id: string) => !under.has(id));
            if (lim.length && !rec.limboFlag) { rec.limboFlag = true; rec.issues.push({ kind: "limbo-stuck", p, ids: lim.slice(0, 4), names: lim.slice(0, 4).map((id: string) => { try { return (engine.getCardDefinition(id as any) as any).name; } catch { return "?"; } }), turn: server.getTurnNumber(), last: engine.getMoveHistory(3).map((m: any) => m.moveId) }); }
            for (const id of engine.getCardInstanceIdsInZone("play", p)) {
              let def: any; try { def = engine.getCardDefinition(id as any); } catch { continue; }
              if (def?.cardType !== "character" && def?.cardType !== "location") continue;
              const dmg = (server as any).getDamage?.(id) ?? 0; const wp = (server as any).getDerivedWillpowerForCard?.(id);
              if (typeof wp === "number" && wp > 0 && dmg >= wp && !rec.lethalFlag) { rec.lethalFlag = true; rec.issues.push({ kind: "lethal-not-banished", p, id, name: def.name + " - " + (def.version ?? ""), dmg, wp, printedWp: def.willpower, turn: server.getTurnNumber(), last: engine.getMoveHistory(3).map((m: any) => m.moveId + " " + JSON.stringify(m.input?.args ?? {}).slice(0, 120)) }); }
            }
          }
        }
      }
      if (!conservationFlagged) for (const p of PLAYERS) { const n = countCards(engine, p, outside); if (n !== 60) { conservationFlagged = true; rec.issues.push({ kind: "card-count", player: p, count: n, turn: server.getTurnNumber(), actions, lastMoves: engine.getMoveHistory(4).map((m: any) => m.moveId + ":" + JSON.stringify(m.args ?? m.input ?? {}).slice(0, 200)) }); } }
      const lore = (server.getState() as any).G.lore ?? {};
      for (const [p, v] of Object.entries(lore)) if ((v as number) < 0) rec.issues.push({ kind: "negative-lore", p, v });
    }
    if (!rec.end) { if (process.env.DIAG) appendFileSync(OUT + "/snap-" + seedNum + ".json", JSON.stringify(getLorcanaServerAuthoritativeSnapshot(engine.asServer() as any, engine.getCardsMaps()))); rec.end = "action-limit"; rec.issues.push({ kind: "action-limit", turn: engine.asServer().getTurnNumber() }); }
  } catch (e: any) {
    rec.end = "crash"; rec.issues.push({ kind: "crash", message: String(e?.message ?? e).slice(0, 500), stack: String(e?.stack ?? "").split("\n").slice(0, 8).join(" | "), actions, lastMoves: (() => { try { return engine.getMoveHistory(5).map((m: any) => m.moveId + ":" + JSON.stringify(m.args ?? m.input ?? {}).slice(0, 200)); } catch { return []; } })() });
  }
  rec.exercised = {}; try { for (const m of engine.getMoveHistory() as any[]) { rec.moves[m.moveId] = (rec.moves[m.moveId] ?? 0) + 1; const seen = new Set<string>(); const walk = (v: any) => { if (typeof v === "string") { if (seen.has(v)) return; seen.add(v); try { const d = engine.getCardDefinitionId(v); if (d) rec.exercised[m.moveId + "|" + d] = (rec.exercised[m.moveId + "|" + d] ?? 0) + 1; } catch {} } else if (v && typeof v === "object") for (const x of Object.values(v)) walk(x); }; walk(m.input); } } catch {}
  rec.actions = actions; rec.turns = engine.asServer().getTurnNumber(); rec.winner = engine.asServer().getWinner(); rec.lore = (engine.asServer().getState() as any).G.lore;
  rec.stateHash = String(Bun.hash(normJson(engine.asServer().getState()))); // final state without ids, times and rulesetHash (which changes with the zone table)
  rec.fpHash = fps.length + ":" + fps[fps.length - 1]; if (captureAll) rec.snaps = snaps;
  if (MULTI) { rec.seats = SEATS; rec.removed = (engine.asServer().getState() as any).G.removedPlayers ?? []; }
  return rec;
}
describe("audit fuzz", () => {
  it("plays seeded random games", () => {
    mkdirSync(OUT, { recursive: true });
    const file = OUT + "/games-" + START + ".jsonl";
    for (const s of (process.env.FUZZ_SEEDS ? process.env.FUZZ_SEEDS.split(",").map(Number) : Array.from({ length: COUNT }, (_, k) => START + k))) {
      const t = Date.now(); const rec = playGame(s); rec.ms = Date.now() - t;
      if (s % 20 === 0) { const a = playGame(s, true), b = playGame(s, true); let i = 0; while (i < a.snaps.length && a.snaps[i] === b.snaps[i]) i++; if (i < a.snaps.length || a.snaps.length !== b.snaps.length) rec.issues.push({ kind: "nondeterministic", firstDivergentStep: i, lenA: a.snaps.length, lenB: b.snaps.length, paths: i < a.snaps.length && i < b.snaps.length ? diffPaths(JSON.parse(a.snaps[i]), JSON.parse(b.snaps[i])) : [] }); }
      appendFileSync(file, JSON.stringify(rec) + "\n");
    }
    expect(true).toBe(true);
  }, 0);
});
