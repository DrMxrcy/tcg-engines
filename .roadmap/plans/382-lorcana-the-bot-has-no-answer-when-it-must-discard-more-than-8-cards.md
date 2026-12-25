---
id: 382
title: Lorcana: the bot has no answer when it must discard more than 8 cards
type: bug
version: 0.8.10
status: planned
created: 2026-12-25
---

# 🐛 Plan 382: Lorcana: the bot has no answer when it must discard more than 8 cards
> Type: bug · Target: v0.8.10

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.9, random games: Goliath - Clan Leader (010/173) asks for 10 of 12 or 12 of 14 cards and Prince John's Mirror (005/98) for 10 of 13, and the planner lists nothing. Older than v0.8.9's last commits. Probable cause, not confirmed: the target pool is cut to 8 cards, fewer than the prompt needs.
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
