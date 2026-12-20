---
id: 179
title: Lorcana: static-effect registry Pass 1 stat and count logic does not see classifications granted by Pass 1.9 (Hades - King of Olympus misses Villains from The Thunderquack)
type: bug
version: 0.4.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 179: Lorcana: static-effect registry Pass 1 stat and count logic does not see classifications granted by Pass 1.9 (Hades - King of Olympus misses Villains from The Thunderquack)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the BUG-177 verifier (unreproduced): Pass 1 (static-effect-registry.ts ~306-540) and Pass 1.5 (~544-665) read base definitions; classification grants are applied in Pass 1.9 (~722). Hades - King of Olympus SINISTER PLOT counts classification-character-count Villain via definition.classifications (static-ability-utils.ts ~1247), so characters that are Villains only through The Thunderquack would not count. Reproduce with real cards before fixing.
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
