import { readFileSync } from "node:fs";
import { describe, it } from "bun:test";
import { loadLorcanaServerAuthoritativeState, createRecordCardCatalog } from "@tcg/lorcana-engine";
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
const IDS: Record<string,string[]> = {"379":["t000031","t000027","t000028"],"480":["t000007","t000027","t000028"],"541":["t000067","t000102","t000103"],"897":["t000110","t000088","t000087"],"1035":["t000050","t000030","t000029"]};
describe("loc names", () => { for (const [seed, ids] of Object.entries(IDS)) it(seed, () => {
  const dir = ["diag6-0","diag6-1","diag6-2","diag4"].find((d) => { try { readFileSync("/w/.runs/" + d + "/snap-" + seed + ".json"); return true; } catch { return false; } });
  if (!dir) { console.log("LOC", seed, "no snap"); return; }
  const raw = readFileSync("/w/.runs/" + dir + "/snap-" + seed + ".json", "utf8"); let d = 0, e = 0; for (let i = 0; i < raw.length; i++) { if (raw[i] === "{") d++; else if (raw[i] === "}") { d--; if (!d) { e = i + 1; break; } } }
  const snap = JSON.parse(raw.slice(0, e)); const s: any = loadLorcanaServerAuthoritativeState(snap.state, snap.cardsMaps, CATALOG);
  console.log("LOC", seed, JSON.stringify(ids.map((id) => { const c: any = s.getCardDefinitionByInstanceId(id); return c?.name + " - " + (c?.version ?? "") + " (" + c?.set + "/" + c?.cardNumber + ") moveCost " + c?.moveCost; })), "ink", JSON.stringify(snap.state.G.inkDrops));
}); });
