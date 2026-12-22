---
id: 217
title: Lorcana: skipping an impossible free play tells opponents what is not in the hand
type: bug
version: 0.8.0
status: planned
created: 2026-12-22
foundIn: 209
---

# 🐛 Plan 217: Lorcana: skipping an impossible free play tells opponents what is not in the hand
> Type: bug · Target: v0.8.0

## 🔍 Symptom & Reproduction
- **Observed:** Needs an owner decision. When no card in hand can be played, the engine skips the question without a log line, while a real decline is logged publicly. v0.7.0 widened this from card type and cost to the full filter (Vine Pod, Syndrome, Ursula - Voice Stealer, Right Behind You, Widow Tweed, Just in Time, When You Need Help). Option: write the same public decline line for a skip. Traced by the Fable review.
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
