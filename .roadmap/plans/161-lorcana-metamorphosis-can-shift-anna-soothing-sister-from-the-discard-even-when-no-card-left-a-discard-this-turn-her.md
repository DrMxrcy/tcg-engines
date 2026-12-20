---
id: 161
title: Lorcana: Metamorphosis can shift Anna - Soothing Sister from the discard even when no card left a discard this turn (her Shift 0 condition is skipped)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 161: Lorcana: Metamorphosis can shift Anna - Soothing Sister from the discard even when no card left a discard this turn (her Shift 0 condition is skipped)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** App handoff 3 item 9 probe on ink/app 655d331b8: test .roadmap/notes/app-handoff-3/findings/031-metamorphosis-anna-soothing-sister-no-shift.finding.test.ts. With no card having left a discard this turn, Metamorphosis ("Shift a character from your discard for free") still shifts Anna (Expected discard, Received play). From hand the condition is enforced. Anna has no printed Shift; she gains Shift 0 only if a card left a player's discard this turn. The has-keyword Shift filter in 012/actions/031-metamorphosis.ts appears to read her conditional Shift as always on. Open data point: print #50 says "this card gains Shift 0", #227 says "this character gains Shift 0".
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 Anna - Soothing Sister stays in discard without a card leaving a discard; the Hei Hei case still shifts
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail, after 19 pass
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
