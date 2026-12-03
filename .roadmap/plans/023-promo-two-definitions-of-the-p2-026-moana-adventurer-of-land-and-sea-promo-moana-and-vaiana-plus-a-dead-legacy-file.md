---
id: 23
title: Promo: two definitions of the P2-026 Moana - Adventurer of Land and Sea promo (Moana and Vaiana) plus a dead legacy file
type: bug
version: 0.1.0
status: planned
created: 2026-12-03
---

# 🐛 Plan 23: Promo: two definitions of the P2-026 Moana - Adventurer of Land and Sea promo (Moana and Vaiana) plus a dead legacy file
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** the P2 #26 promo exists twice in `007/characters`: `p2-026-moana-adventurer-of-land-and-sea-promo.ts` (id sUn, printing set7-p2-026-promo) and `p2-026-vaiana-adventurer-of-land-and-sea-promo.ts` (id HtH, printing set7-p2-026-promo-2, name "Vaiana", the European name). Both export from the set index. `007/characters/moanaAdventurerOfLandAndSea.ts` is a fully commented-out legacy block ("FOR REFERENCE ONLY. AFTER MIGRATION REMOVE THIS!") that is still exported.
- **Expected:** one definition of the promo, named as the English card is (Moana).
- **Repro steps:** list `allCards` by Name - Version: "Vaiana - Adventurer of Land and Sea" exists in the engine but on no English catalogue row.

## 🩺 Root Cause
- **Culprit:** the card generator emitted a second promo from a localized source (Vaiana) and kept a legacy placeholder. Not yet reproduced beyond the file listing.
- **Why:** unknown; check `scripts/generate-cards-all.ts` and `generators/printings-generator.ts` for why a localized name produced a separate card.

## ✅ Acceptance
- **Passes when:** the repro above gives the printed-card outcome on a fix branch cut from upstream main (6de59de1 or newer)
- **Passes when:** the new regression test fails on unfixed code and passes on the fix
- **Passes when:** Lorcana card suite and engine suite (bun) show no new failure beyond the 29 card and 2 engine failures already named in the app's RULES.md (#750 exception)
- **Fails if:** a previously green card test or engine test goes red, or the change touches more than the one rule
- **Passes when:** only one P2-026 definition remains, its `printings` keep both artwork ids if both exist, and the dead legacy file is gone
- **Fails if:** another promo with a localized name is found and left unlisted

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Promo work there: plan #1083 (promo rows get an engine definition), #1022 (EPCOT/promo audit), note `.roadmap/notes/2026-09-17-promo-card-rows-get-no-engine-definition.md`, `scripts/discover-promos.ts`, `scripts/audit-promo-coverage.ts`, `.roadmap/engine-ability-ledger.json`.
- Method of the audit behind this item (2026-12-03): engine promo files read from `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/*/*/{p1..p4,c1,c2,cc1,d23,pd1}-*.ts` (182 files); promo universe from `data/inputs/lorcast-input.json` (3326 cards; P1 41, P2 39, P3 56, P4 10, PD1 8, CC1 6, C2 14, cp 9, D23 16, DIS 3, Coconut 18); Quest rows from the app's local dev database, read-only. Name matching is on lower-cased Name - Version. Counts are for this snapshot, re-measure in step 1.

## 🛠️ Checklist
- [ ] Step 1: Confirm which printing ids the app and Lorcast use for P2-026 and whether other localized-name duplicates exist (scan all promo files) -> target: scratch scan, record in plan
- [ ] Step 2: Remove the duplicate and the dead legacy export; fix the generator if it re-creates them -> target: 007/characters, scripts/generate-cards-all.ts
- [ ] Step 3: Verify: catalog-integrity.test.ts and suites show no new failure
