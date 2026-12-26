---
id: 394
title: Lorcana: Merida - Wisp Conjurer draws from The Horned King when declined
type: bug
version: 0.8.11
status: planned
created: 2026-12-25
---

# 🐛 Plan 394: Lorcana: Merida - Wisp Conjurer draws from The Horned King when declined
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Merida - Wisp Conjurer is played from the discard through an exerted The Horned King - Merciless Master. The engine draws a card whether the player accepts or declines Focused Energy, because it only looks at whether she entered exerted. RAV_Kyle, 2026-07-22 (https://discord.com/channels/1144046303437930636/1529587279436189706): the card's own "enters" choice comes first. Yes: she enters exerted and the player draws. No: she still enters exerted because of The Horned King, and no card is drawn. Confirmed with a probe on ink/app aedd75d77 (v0.8.10).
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
