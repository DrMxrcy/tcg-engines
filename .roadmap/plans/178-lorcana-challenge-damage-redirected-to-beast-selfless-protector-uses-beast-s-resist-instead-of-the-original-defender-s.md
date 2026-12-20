---
id: 178
title: Lorcana: challenge damage redirected to Beast - Selfless Protector uses Beast's Resist instead of the original defender's
type: bug
version: 0.4.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 178: Lorcana: challenge damage redirected to Beast - Selfless Protector uses Beast's Resist instead of the original defender's
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in BUG-168 lane: challenge.ts:180-236 and the preview in challenge-rules.ts:1233-1288 apply Resist from the final target (Beast) after the redirect, not the original one. Effect damage was fixed in BUG-168 (redirectedDamage reduced by the original target's Resist; counters put on Beast ignore Beast's Resist, CR 8.8.3).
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
