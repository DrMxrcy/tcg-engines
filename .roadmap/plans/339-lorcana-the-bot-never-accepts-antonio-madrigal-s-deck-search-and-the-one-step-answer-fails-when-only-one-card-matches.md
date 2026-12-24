---
id: 339
title: Lorcana: the bot never accepts Antonio Madrigal's deck search, and the one-step answer fails when only one card matches
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
foundIn: 334
---

# 🐛 Plan 339: Lorcana: the bot never accepts Antonio Madrigal's deck search, and the one-step answer fails when only one card matches
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Found by the last v0.8.4 release check, older than v0.8.4. Antonio Madrigal - Friend to All: enumerateAutomatedActions offers only the decline, because the song that triggered him is used as the target of the accept (INVALID_ACTION_TARGET). Alma, Christopher Robin, Yzma, Antonio and Minnie: resolveBag with resolveOptional true and the only matching card as the target is refused, while a plain yes works (resolve-bag.ts near 796-815). A single find is also taken without asking, although CR 7.1.4 allows finding nothing. An action of the shape optional(conditional(search)), which no card has, opens its prompt twice when nothing is chosen, refuses a pick at the first prompt, and the bot takes nothing there.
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
