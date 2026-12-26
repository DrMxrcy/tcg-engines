---
id: 392
title: Lorcana: "Do You Want to Build a Snowman?" refuses NO! with no characters
type: bug
version: 0.8.11
status: planned
created: 2026-12-25
---

# 🐛 Plan 392: Lorcana: "Do You Want to Build a Snowman?" refuses NO! with no characters
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** The opponent has no characters in play and answers NO!. The engine marks that option illegal and returns INVALID_RESOLVE_EFFECT_CHOICE_INDEX, so the opponent is forced to say YES!. Moderators say NO! is always allowed (https://discord.com/channels/1144046303437930636/1144376277164367952/1477779903423185037 and 1463457589529415792 in the same channel; also in the unofficial Winterspell set notes). Confirmed with a probe on ink/app aedd75d77 (v0.8.10).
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
