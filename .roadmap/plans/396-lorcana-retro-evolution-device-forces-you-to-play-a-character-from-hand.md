---
id: 396
title: Lorcana: Retro Evolution Device forces you to play a character from hand
type: bug
version: 0.8.11
status: planned
created: 2026-12-25
---

# 🐛 Plan 396: Lorcana: Retro Evolution Device forces you to play a character from hand
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** With a character in hand that could be played, activating Retro Evolution Device without naming one is refused (EFFECT_SELECTIONS_INVALID). Moderators say the player may play nothing, because the hand is a private zone (https://discord.com/channels/1144046303437930636/1530034200747442397, 2026-07-24). Bibbidi Bobbidi Boo already works that way in the engine. The refusal also tells the client that a playable card exists. The staff has the general "fail to find in hand" rule under review (https://discord.com/channels/1144046303437930636/1549528072020168887), so keep both cards the same. Confirmed with a probe on ink/app aedd75d77 (v0.8.10).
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
