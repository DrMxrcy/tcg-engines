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
describe("snapshot replay softlock", () => {
  for (const seed of [23, 10]) it("seed " + seed, () => {
    const snap = JSON.parse(readFileSync("/w/.runs/diag3/snap-" + seed + ".json", "utf8"));
    const s: any = loadLorcanaServerAuthoritativeState(snap.state, snap.cardsMaps, CATALOG);
    const item = snap.state.G.triggeredAbilities.bag.items[0];
    const def: any = s.getCardDefinitionByInstanceId?.(item.sourceId);
    console.log(seed, "source", def?.name, def?.version, def?.id, JSON.stringify(def?.abilities?.[0]?.effect ?? def?.abilities?.[0]).slice(0, 400));
    const en = s.enumerateAutomatedActionsForCurrentActor({});
    console.log(seed, "actor", en.actorId, "cands", en.candidates.length);
    // human path: decline the optional through the normal move
    const moves = s.enumerateMovesForPlayerViaEngine?.(en.actorId);
    console.log(seed, "moves", JSON.stringify(moves)?.slice(0, 300));
    const dec = s.executeMoveInputForPlayer?.("resolveBag", en.actorId, { args: { bagId: item.id, resolveOptional: false } });
    console.log(seed, "decline via resolveBag", JSON.stringify(dec)?.slice(0, 400));
    expect(en.candidates.length).toBeGreaterThan(0);
  });
});
