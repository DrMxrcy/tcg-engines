---
id: 391
title: Lorcana: Kristoff's Lute leaves the card on the deck when it cannot be played
type: bug
version: 0.8.11
status: planned
created: 2026-12-25
---

# 🐛 Plan 391: Lorcana: Kristoff's Lute leaves the card on the deck when it cannot be played
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Kristoff's Lute: choosing "play" for a revealed card that needs Shift, a singer, or more ink than is available reports success, but the card stays on top of the deck, neither played nor discarded. "As if it were in your hand" allows Shift and singing (unofficial Winterspell set notes by the lead moderator, https://lorelicense.com/set-notes/unofficial-set-notes-winterspell/), and a card that is not played goes to the discard. The second option is also only labelled "Option 2". Confirmed with a probe on ink/app aedd75d77 (v0.8.10).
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
