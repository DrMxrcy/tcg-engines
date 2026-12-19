---
id: 133
title: Lorcana: five printed-Alert cards have no Alert keyword ability (set10-142, set11-142, set11-180, set12-143, set12-178)
type: bug
version: 0.3.0
status: done
created: 2026-12-19
foundIn: 125
---

# 🐛 Plan 133: Lorcana: five printed-Alert cards have no Alert keyword ability (set10-142, set11-142, set11-180, set12-143, set12-178)
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** CHORE-125 diff: Alert in printed text/sources but no keyword ability; all five carry missingImplementation: true (GwP, KYV, 1j8, ib4, NsD).
- **Expected:** GwP, KYV, 1j8, ib4 and NsD carry the printed Alert keyword ability and no missingImplementation flag.
- **Repro steps:** Read each card definition: abilities empty, missingImplementation true, though the printed text is Alert.

## 🩺 Root Cause
- **Culprit:** Card files for set10-142, set11-142, set11-180, set12-143, set12-178.
- **Why:** Cards imported before Alert was modelled; play already worked through the text-title fallback.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 five cards define Alert and are fully implemented (Alert is their only printed ability)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 old 5 fail / fix 28 pass (definition assertions)
- **Fails if:** Alert behaviour on these or other cards changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: old cards + new tests: 23 pass 5 fail (keyword ability / missingImplementation assertions; behaviour already worked via text fallback) (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: 3b76075e6: abilities [alert] on 5 cards, missingImplementation cleared; 28 pass 0 fail (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: stack 8a9d358dc (207b5cfe5 + 3 picks): check-types 3 pkgs 0; engine 1587 pass 1 fail, cards 11053 pass 7 fail, 0 new; clean combined: 0 new vs upstream; fuzz 60/60 GATE PASS; Sonnet verifier CONFIRMED (official LorcanaJSON text fetched, CR 6.1.6) (2026-12-19)
