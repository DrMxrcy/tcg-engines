---
id: 418
title: Lorcana: a combatant gets credit for a banish in a challenge when Beast dies to redirected damage
type: bug
version: 0.9.0
status: planned
created: 2026-12-31
foundIn: 411
---

# 🐛 Plan 418: Lorcana: a combatant gets credit for a banish in a challenge when Beast dies to redirected damage
> Type: bug · Target: v0.9.0

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.12, by reading, not reproduced and not checked against the rules: challenge.ts gives the opposing combatant the banish-in-challenge event and the gain 2 lore bonus when Beast - Selfless Protector is banished by redirected damage, though he was not in the challenge. Older than v0.8.12.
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
