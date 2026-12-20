---
id: 179
title: Lorcana: static-effect registry Pass 1 stat and count logic does not see classifications granted by Pass 1.9 (Hades - King of Olympus misses Villains from The Thunderquack)
type: bug
version: 0.4.0
status: done
created: 2026-12-20
---

# 🐛 Plan 179: Lorcana: static-effect registry Pass 1 stat and count logic does not see classifications granted by Pass 1.9 (Hades - King of Olympus misses Villains from The Thunderquack)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the BUG-177 verifier (unreproduced): Pass 1 (static-effect-registry.ts ~306-540) and Pass 1.5 (~544-665) read base definitions; classification grants are applied in Pass 1.9 (~722). Hades - King of Olympus SINISTER PLOT counts classification-character-count Villain via definition.classifications (static-ability-utils.ts ~1247), so characters that are Villains only through The Thunderquack would not count. Reproduce with real cards before fixing.
- **Expected:** Hades - King of Olympus SINISTER PLOT counts characters that are Villains only through The Thunderquack.
- **Repro steps:** P1: Hades - King of Olympus and a Hero; P2: The Thunderquack. Hades' lore should be +1.

## 🩺 Root Cause
- **Culprit:** static-effect-registry.ts: Pass 1 counted printed classifications; Pass 2a.5 skipped modifiers already added and never recounted after Pass 1.9 grants
- **Why:** classification grants are applied after the stat pass

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 Hades gets +1 lore from the granted Villain and quests for 2; no Thunderquack, no count
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail, after 54 nearby pass (normal and VERIFY=1)
- **Fails if:** FEAT-90 cache equivalence breaks or modifiers recount when no classification is granted

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Hades test before: Expected 2 Received 1 (2 pass 1 fail); ink/app d8d5795a7 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: Pass 2a.5 recounts existing variable modifiers with the classification-aware getter when Pass 1.9 granted any classification; lane executor; verifier (sonnet) CONFIRMED (low: keyword-count gap and no removal on a failed re-match, both pre-existing); VERIFY=1 suites clean (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app d8d5795a7 (batch: 136,172,141,173,179): engine 1679 pass / 1 fail (baseline; LORCANA_STATIC_REGISTRY_VERIFY=1 also 1679/1); cards 11615 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
