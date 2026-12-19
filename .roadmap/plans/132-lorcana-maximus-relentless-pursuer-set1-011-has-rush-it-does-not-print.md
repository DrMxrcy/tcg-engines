---
id: 132
title: Lorcana: Maximus - Relentless Pursuer (set1-011) has Rush it does not print
type: bug
version: 0.3.0
status: done
created: 2026-12-19
foundIn: 125
---

# 🐛 Plan 132: Lorcana: Maximus - Relentless Pursuer (set1-011) has Rush it does not print
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** CHORE-125 diff: the card file abilities start with rush; LorcanaJSON and Lorcast list no keyword and the engine's own card text shows only HORSE KICK. It can challenge the turn it is played.
- **Expected:** Maximus - Relentless Pursuer has no keyword ability (only HORSE KICK), so it cannot challenge the turn it is played.
- **Repro steps:** Play Maximus and try to challenge the same turn: today it can (Rush).

## 🩺 Root Cause
- **Culprit:** 001/characters/011-maximus-relentless-pursuer.ts lists rush in abilities.
- **Why:** Data error at import; official text (LorcanaJSON from the Ravensburger app, card image) has no keyword.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 Maximus cannot challenge the turn played; official text HORSE KICK only
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 old 2 fail / fix 5 pass
- **Fails if:** HORSE KICK behaviour changes or another set-1 card changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: old card + new tests: 3 pass 2 fail (no-Rush, cannot challenge the turn played) (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: fa8016696: rush removed; 5 pass 0 fail (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: stack 8a9d358dc (207b5cfe5 + 3 picks): check-types 3 pkgs 0; engine 1587 pass 1 fail, cards 11053 pass 7 fail, 0 new; clean combined: 0 new vs upstream; fuzz 60/60 GATE PASS; Sonnet verifier CONFIRMED (official LorcanaJSON text fetched, CR 6.1.6) (2026-12-19)
