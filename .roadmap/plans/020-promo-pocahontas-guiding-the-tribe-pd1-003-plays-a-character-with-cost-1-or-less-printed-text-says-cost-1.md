---
id: 20
title: Promo: Pocahontas - Guiding the Tribe (PD1-003) plays a character with cost 1 or less, printed text says cost 1
type: bug
version: 0.1.0
status: active
created: 2026-12-03
---

# 🐛 Plan 20: Promo: Pocahontas - Guiding the Tribe (PD1-003) plays a character with cost 1 or less, printed text says cost 1
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** Pocahontas - Guiding the Tribe, promo PD1-003 (`013/characters/pd1-003-pocahontas-guiding-the-tribe-promo.ts`): STAY CLOSE "When you play this character, you may play a character with cost 1 for free." The promo's effect filters `maxCost: 1` (cost 1 or less, so cost-0 characters qualify). Its base card (`013/characters/012-pocahontas-guiding-the-tribe.ts`) uses `costRestriction { comparison: "equal", value: 1 }`.
- **Expected:** both printings behave the same: exactly cost 1 (printed text "a character with cost 1").
- **Repro steps:** put a cost-0 character in hand and a cost-1 character; play the promo and the base; the promo offers the cost-0 character, the base does not.

## 🩺 Root Cause
- **Culprit:** the promo script's filter. Found by the 2026-12-03 promo equivalence scan (every promo vs its same-name base); not yet reproduced in a running engine.
- **Why:** the promo was written separately from the base instead of copied from it. Only item 28's equivalence test prevents the next one.

## ✅ Acceptance
- **Passes when:** the repro above gives the printed-card outcome on a fix branch cut from upstream main (6de59de1 or newer)
- **Passes when:** the new regression test fails on unfixed code and passes on the fix
- **Passes when:** Lorcana card suite and engine suite (bun) show no new failure beyond the 29 card and 2 engine failures already named in the app's RULES.md (#750 exception)
- **Fails if:** a previously green card test or engine test goes red, or the change touches more than the one rule
- **Passes when:** the promo and the base resolve identically for cost 0, 1 and 2 characters (parameterized test)

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Promo work there: plan #1083 (promo rows get an engine definition), #1022 (EPCOT/promo audit), note `.roadmap/notes/2026-09-17-promo-card-rows-get-no-engine-definition.md`, `scripts/discover-promos.ts`, `scripts/audit-promo-coverage.ts`, `.roadmap/engine-ability-ledger.json`.
- Method of the audit behind this item (2026-12-03): engine promo files read from `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/*/*/{p1..p4,c1,c2,cc1,d23,pd1}-*.ts` (182 files); promo universe from `data/inputs/lorcast-input.json` (3326 cards; P1 41, P2 39, P3 56, P4 10, PD1 8, CC1 6, C2 14, cp 9, D23 16, DIS 3, Coconut 18); Quest rows from the app's local dev database, read-only. Name matching is on lower-cased Name - Version. Counts are for this snapshot, re-measure in step 1.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test -> target: 013/characters/pd1-003-pocahontas-guiding-the-tribe-promo.test.ts (exists; extend)
  > evidence: fix/lorcana-pocahontas-pd1-cost-exactly-one e7faa1583: parameterized test (promo + base x cost 0/1/2) fails on 6de59de1c: PD1 promo plays a cost 0 character (6 pass 1 fail, hp bun) (2026-12-03)
- [ ] Step 2: Apply the fix on a branch cut from upstream main -> target: 013/characters/pd1-003-pocahontas-guiding-the-tribe-promo.ts
- [ ] Step 3: Verify: Lorcana card suite and engine suite (bun) show no failure beyond the 29 + 2 already named
