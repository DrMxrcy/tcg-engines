---
id: 360
title: Lorcana: a manual move accepts amounts that are not whole numbers
type: bug
version: 0.8.7
status: done
created: 2026-12-24
---

# 🐛 Plan 360: Lorcana: a manual move accepts amounts that are not whole numbers
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 26, reproduced: manualSetDamage, manualSetLore and manualSetInkDrops take NaN, Infinity and 1.5; only negative numbers are refused (runtime-moves/debug/manual-moves.ts). Only trusted calls in the same process can send them.
- **Expected:** Damage, lore and ink drops set by hand are whole numbers, 0 or more.
- **Repro steps:** dispatch manualSetLore with NaN, Infinity or 1.5: accepted.

## 🩺 Root Cause
- **Culprit:** runtime-moves/debug/manual-moves.ts, the three validate functions.
- **Why:** They only checked `< 0`, which is false for NaN and says nothing about fractions.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 manual-moves.server-only.test.ts: NaN, Infinity, 1.5, -1 and "2" refused for all three moves
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 NaN, Infinity, 1.5 and "2" fail on 564125575 (-1 was refused before too); all pass on the fix
- **Fails if:** a whole number, 0 included, is refused

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: NaN, Infinity, 1.5 and "2" fail on 564125575 (-1 was refused before too); all pass on the fix (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: manual-moves.server-only.test.ts: NaN, Infinity, 1.5, -1 and "2" refused for all three moves (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem, e24512b44: engine 2084 pass, cards 12308, server-adapter 60, interaction 61, types 78, simulator 1623 (one process per file), 0 fail; types 0 errors on every commit; fuzz 180 games all with a winner, 0 issues, 0 refused moves; independent review by a verifier (sonnet), plus self-review (2026-12-24)
