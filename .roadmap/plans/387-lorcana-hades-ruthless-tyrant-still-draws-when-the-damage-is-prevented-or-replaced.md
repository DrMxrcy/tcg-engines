---
id: 387
title: Lorcana: Hades - Ruthless Tyrant still draws when the damage is prevented or replaced
type: bug
version: 0.8.11
status: planned
created: 2026-12-25
---

# 🐛 Plan 387: Lorcana: Hades - Ruthless Tyrant still draws when the damage is prevented or replaced
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Found while checking ruling 336 on the official Discord server. "Deal damage to draw" (Hades - Ruthless Tyrant, Scar - Heartless Hunter) and the same pattern on other cards give the second part when the damage can't be dealt (Hercules - Mighty Leader) or is replaced (Rapunzel - Ready for Adventure). CR 6.1.5.1 and 6.5.4: then the second part does not happen. Damage lowered to 0 by Resist still counts as dealt (CR 1.9.5). 048-hades-ruthless-tyrant.test.ts pins the wrong result.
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
