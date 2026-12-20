// CHORE-38 audit-suite report. Run with bun (see run.sh).
//   bun report.ts repro <junit.xml> <known-failures.json>   exit 1 on REGRESSION
//   bun report.ts fuzz <out-dir> <baseline.jsonl>            exit 1 on a new hard issue
//   bun report.ts seats <out-dir>                            multi-seat games (FUZZ_SEATS 3|4): exit 1 unless every game has a winner and no hard issue
//   bun report.ts reduce <games-*.jsonl ...>                 print the reduced baseline lines
//   bun report.ts known <junit.xml> <item-map.json>          print a known-failures.json for the current failures
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

type Case = { key: string; failed: boolean };

function decode(s: string): string {
  return s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#10;/g, "\n").replace(/&amp;/g, "&");
}

/** Bun junit: <testcase name classname file ...> optionally containing <failure>. Key: domain/file > describe > test. */
function readJunit(path: string): Case[] {
  const xml = readFileSync(path, "utf8");
  const cases: Case[] = [];
  const re = /<testcase\s+name="([^"]*)"\s+classname="([^"]*)"[^>]*?file="([^"]*)"[^>]*?(\/>|>([\s\S]*?)<\/testcase>)/g;
  for (const m of xml.matchAll(re)) {
    const file = decode(m[3]!).replace(/^.*zz-audit-suite\//, "");
    const body = m[5] ?? "";
    cases.push({ key: `${file} > ${decode(m[2]!)} > ${decode(m[1]!)}`, failed: /<failure|<error/.test(body) });
  }
  return cases;
}

type Known = Record<string, string>; // test key -> roadmap item

function repro(junit: string, knownPath: string): number {
  const cases = readJunit(junit);
  const manifest = JSON.parse(readFileSync(knownPath, "utf8"));
  const known: Known = manifest.knownFailures;
  const ignored: Record<string, string> = manifest.ignored ?? {};
  const rows = { pass: 0, known: [] as string[], fixed: [] as string[], regression: [] as string[], ignored: [] as string[] };
  const seen = new Set<string>();
  for (const c of cases) {
    seen.add(c.key);
    if (ignored[c.key]) { rows.ignored.push(`IGNORED ${c.failed ? "fail" : "pass"}  ${c.key}  (${ignored[c.key]})`); continue; }
    const item = known[c.key];
    if (c.failed && item) rows.known.push(`KNOWN-FAIL ${item}  ${c.key}`);
    else if (c.failed) rows.regression.push(`REGRESSION  ${c.key}`);
    else if (item) rows.fixed.push(`FIXED ${item}  ${c.key}`);
    else rows.pass++;
  }
  const missing = Object.keys(known).filter((k) => !seen.has(k));
  const byItem = new Map<string, { known: number; fixed: number }>();
  for (const [k, item] of Object.entries(known)) {
    if (!seen.has(k)) continue;
    const e = byItem.get(item) ?? { known: 0, fixed: 0 };
    if (cases.find((c) => c.key === k)?.failed) e.known++; else e.fixed++;
    byItem.set(item, e);
  }
  console.log(`repro: ${cases.length} tests, ${rows.pass} pass, ${rows.known.length} known-fail, ${rows.fixed.length} fixed, ${rows.regression.length} regression, ${rows.ignored.length} ignored`);
  console.log("\nper item (known-fail / now passing):");
  for (const [item, e] of [...byItem].sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true }))) {
    console.log(`  ${item.padEnd(9)} ${e.known} / ${e.fixed}${e.known === 0 ? "  <- all repros pass: fixed on this pin" : ""}`);
  }
  for (const list of [rows.regression, rows.fixed, rows.ignored]) if (list.length) console.log("\n" + list.join("\n"));
  if (missing.length) console.log(`\n${missing.length} known-failure keys not found (renamed or deleted tests):\n  ${missing.join("\n  ")}`);
  return rows.regression.length ? 1 : 0;
}

/**
 * A snapshot divergence whose only difference is G.staticEffectsVersion (a cache counter that the
 * restored game bumps one or two fewer times) is the known CHORE-75 issue, seen at every pin since
 * 78dab91a0 at the same rate. It is reported as "snapshot-version-only" and does not fail the gate;
 * a divergence on any other path is still the hard kind "snapshot-divergence".
 */
function issueKind(i: any): string {
  if (i.kind === "snapshot-divergence" && Array.isArray(i.paths) && i.paths.length > 0 && i.paths.every((p: string) => /^\.G\.staticEffectsVersion /.test(p))) return "snapshot-version-only";
  return i.kind;
}

/** Hard issue kinds: any new occurrence fails the gate. Concessions and action limits are known bot bugs (BUG-72/73/76/77). */
const HARD = new Set(["crash", "card-count", "limbo-stuck", "lethal-not-banished", "negative-lore", "nondeterministic", "snapshot-crash", "snapshot-divergence"]);

type Reduced = { seed: number; end: string; winner?: string; turns: number; actions: number; fp: string; issues: string[] };
function reduce(rec: any): Reduced {
  return { seed: rec.seed, end: rec.end, winner: rec.winner, turns: rec.turns, actions: rec.actions, fp: rec.fpHash, issues: [...new Set<string>((rec.issues ?? []).map(issueKind))].sort() };
}
function readJsonl(path: string): any[] {
  return readFileSync(path, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
}

function fuzz(dir: string, baselinePath: string): number {
  const games = readdirSync(dir).filter((f) => /^games-.*\.jsonl$/.test(f)).flatMap((f) => readJsonl(`${dir}/${f}`)).map(reduce);
  const base = new Map(readJsonl(baselinePath).map((r: Reduced) => [r.seed, r]));
  const count = (rs: Reduced[], f: (r: Reduced) => boolean) => rs.filter(f).length;
  const ends: Record<string, number> = {};
  const kinds: Record<string, number> = {};
  for (const g of games) { ends[g.end] = (ends[g.end] ?? 0) + 1; for (const k of g.issues) kinds[k] = (kinds[k] ?? 0) + 1; }
  const inBase = games.filter((g) => base.has(g.seed));
  // The state fingerprint embeds the match id (a timestamp), so compare the game's course instead.
  const sameGame = (a: Reduced, b: Reduced) =>
    a.end === b.end && a.winner === b.winner && a.turns === b.turns && a.actions === b.actions && a.fp.split(":")[0] === b.fp.split(":")[0];
  const same = count(inBase, (g) => sameGame(base.get(g.seed)!, g));
  const baseOfRun = inBase.map((g) => base.get(g.seed)!);
  const baseEnds: Record<string, number> = {};
  for (const b of baseOfRun) baseEnds[b.end] = (baseEnds[b.end] ?? 0) + 1;
  console.log(`fuzz: ${games.length} games (${inBase.length} with a baseline at 78dab91a0)`);
  console.log("ends:     " + JSON.stringify(ends) + "   baseline, same seeds: " + JSON.stringify(baseEnds));
  console.log("issues:   " + JSON.stringify(kinds));
  console.log(`same game as baseline (end, winner, turns, actions): ${same} / ${inBase.length}`);
  const lines: string[] = [];
  let hard = 0;
  for (const g of games.sort((a, b) => a.seed - b.seed)) {
    const b = base.get(g.seed);
    const newHard = g.issues.filter((k) => HARD.has(k) && !(b?.issues ?? []).includes(k));
    if (newHard.length) { hard++; lines.push(`REGRESSION seed ${g.seed}: new ${newHard.join(", ")} (end ${g.end})`); }
    if (b && b.end !== g.end) lines.push(`changed   seed ${g.seed}: ${b.end} -> ${g.end}`);
    else if (b && !sameGame(b, g)) lines.push(`diverged  seed ${g.seed}: same end (${g.end}), turns ${b.turns} -> ${g.turns}, actions ${b.actions} -> ${g.actions}`);
  }
  if (lines.length) console.log("\n" + lines.join("\n"));
  const bad = (e: string) => games.filter((g) => g.end === e).map((g) => g.seed);
  for (const e of ["concede", "action-limit", "crash", "repeated-state", "turn-limit"]) if (bad(e).length) console.log(`${e} seeds: ${bad(e).join(",")}`);
  console.log(hard ? `\nGATE: FAIL (${hard} games with a new hard issue)` : "\nGATE: PASS (no new hard issue)");
  return hard ? 1 : 0;
}

/**
 * Multi-seat fuzz (CHORE-148). No baseline: the gate is absolute. Every game must end with a winner,
 * with no action limit, no stall and no hard issue. A stall is a game with no legal progress: the
 * repeated-state guard fired, or the bot fell back to conceding. One line per game goes to summary.txt.
 */
function seats(dir: string): number {
  const recs = readdirSync(dir).filter((f) => /^games-.*\.jsonl$/.test(f)).flatMap((f) => readJsonl(`${dir}/${f}`)).sort((a, b) => a.seed - b.seed);
  const stall = (r: any) => r.end === "repeated-state" || r.end === "concede";
  const row = (r: any) => {
    const kinds = [...new Set<string>((r.issues ?? []).map(issueKind))].sort();
    return `seed ${r.seed} seats ${r.seats ?? "?"} end ${r.end} winner ${r.winner ?? "-"} turns ${r.turns} actions ${r.actions} action-limit ${r.end === "action-limit" ? "yes" : "no"} stall ${stall(r) ? "yes" : "no"} removed ${(r.removed ?? []).join("|") || "-"} issues ${kinds.join(",") || "-"}`;
  };
  writeFileSync(`${dir}/summary.txt`, recs.map(row).join("\n") + "\n");
  const kinds: Record<string, number> = {};
  for (const r of recs) for (const k of new Set<string>((r.issues ?? []).map(issueKind))) kinds[k] = (kinds[k] ?? 0) + 1;
  const hardGames = recs.filter((r) => (r.issues ?? []).some((i: any) => HARD.has(issueKind(i))));
  const noWinner = recs.filter((r) => !r.winner || r.end !== "winner");
  const seatSet = [...new Set(recs.map((r) => r.seats))].join(",");
  console.log(`fuzz-seats: ${recs.length} games, seats ${seatSet}: winner ${recs.filter((r) => r.end === "winner" && r.winner).length}, action-limit ${recs.filter((r) => r.end === "action-limit").length}, stalls ${recs.filter(stall).length}, turn-limit ${recs.filter((r) => r.end === "turn-limit").length}, crash ${recs.filter((r) => r.end === "crash").length}, games with a hard issue ${hardGames.length}`);
  console.log("issues:   " + JSON.stringify(kinds));
  const bad = [...new Set([...noWinner, ...hardGames])].sort((a, b) => a.seed - b.seed);
  if (bad.length) console.log("\n" + bad.map(row).join("\n"));
  console.log(bad.length ? `\nGATE: FAIL (${bad.length} games without a winner or with a hard issue)` : "\nGATE: PASS (every game has a winner, no hard issue)");
  return bad.length ? 1 : 0;
}

const [mode, ...args] = process.argv.slice(2);
if (mode === "repro") process.exit(repro(args[0]!, args[1]!));
if (mode === "fuzz") process.exit(fuzz(args[0]!, args[1]!));
if (mode === "seats") process.exit(seats(args[0]!));
if (mode === "reduce") { for (const p of args) for (const r of readJsonl(p)) console.log(JSON.stringify(reduce(r))); process.exit(0); }
if (mode === "known") {
  const map: { byFile: Record<string, string>; byDescribe: Record<string, string> } = JSON.parse(readFileSync(args[1]!, "utf8"));
  const out: Known = {};
  const unmapped: string[] = [];
  for (const c of readJunit(args[0]!).filter((c) => c.failed)) {
    const [file, describe] = c.key.split(" > ");
    const code = Object.keys(map.byDescribe)
      .filter((p) => describe!.startsWith(p + " ") || describe === p)
      .sort((a, b) => b.length - a.length)[0];
    const item = (code && map.byDescribe[code]) || map.byFile[file!];
    if (item) out[c.key] = item; else unmapped.push(c.key);
  }
  console.log(JSON.stringify({ knownFailures: out, unmapped }, null, 2));
  process.exit(0);
}
console.error("usage: report.ts repro|fuzz|seats|reduce|known ...");
process.exit(2);
