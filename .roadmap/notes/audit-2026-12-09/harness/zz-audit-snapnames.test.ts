import { readFileSync } from "node:fs";
import { describe, expect, it } from "bun:test";
import { createRecordCardCatalog, loadLorcanaServerAuthoritativeState } from "@tcg/lorcana-engine";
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
const POOL = [...all001Cards, ...all002Cards, ...all003Cards, ...all004Cards, ...all005Cards, ...all006Cards, ...all007Cards, ...all008Cards, ...all009Cards, ...all010Cards, ...all011Cards, ...all012Cards, ...all013Cards, ...all014Cards].filter((c: any) => c?.name != null);
const CATALOG = createRecordCardCatalog("fuzz", Object.fromEntries((POOL as any[]).map((c) => [c.id, c])) as any);
import { readdirSync } from "node:fs";
const DIRS = (process.env.SNAP_DIRS ?? "").split(",");
const FILES = DIRS.flatMap((d) => readdirSync(d).filter((f) => f.startsWith("snap-")).map((f) => d + "/" + f));
describe("snapshot names", () => {
  for (const fp of FILES) it(fp, () => {
    const seed = fp; const raw = readFileSync(fp, "utf8"); let depth = 0, end = 0; for (let i = 0; i < raw.length; i++) { if (raw[i] === "{") depth++; else if (raw[i] === "}") { depth--; if (depth === 0) { end = i + 1; break; } } }
    const snap = JSON.parse(raw.slice(0, end));
    const s: any = loadLorcanaServerAuthoritativeState(snap.state, snap.cardsMaps, CATALOG);
    const item = snap.state.G.triggeredAbilities.bag.items[0] ?? snap.state.G.pendingEffects?.[0];
    const def: any = s.getCardDefinitionByInstanceId?.(item.sourceId);
    console.log(seed, "source", def?.name, def?.version, def?.id, JSON.stringify(def?.abilities?.[0]?.effect ?? def?.abilities?.[0]).slice(0, 400));
    const en = s.enumerateAutomatedActionsForCurrentActor({});
    console.log(seed, "actor", en.actorId, "cands", en.candidates.length);
    // human path: decline the optional through the normal move
    const locs = Object.values(snap.cardsMaps?.playerCards ?? {}).length; console.log(seed, "pendingSrc", JSON.stringify(snap.state.G.pendingEffects?.map((p: any) => [p.kind, p.sourceId, (s.getCardDefinitionByInstanceId?.(p.sourceId) as any)?.name + " - " + (s.getCardDefinitionByInstanceId?.(p.sourceId) as any)?.version])));
  });
});
