---
id: 190
title: Lorcana: filterMatchView (core/runtime/view-filter.ts, used by playerView) returns G unfiltered, including the bag, pending effects and hidden card data, for every role
type: bug
version: 0.5.0
status: done
created: 2026-12-20
---

# 🐛 Plan 190: Lorcana: filterMatchView (core/runtime/view-filter.ts, used by playerView) returns G unfiltered, including the bag, pending effects and hidden card data, for every role
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the BUG-185 lane (pre-existing, upstream code): runtime-game/definition.ts playerView uses filterMatchView, which passes G through unchanged. Check first whether the app reads playerView state at all; projectLorcanaBoardView is the filtered path.
- **Expected:** playerView / getFilteredView never give a player or spectator hidden card data through G; the judge sees G unchanged; a chooser keeps only the cards its choice shows.
- **Repro steps:** Opponent scry suspended for P2; read playerView G for P1 and a spectator (and a draw trigger bag, a hand-zone trigger registration, usage-ledger keys).

## 🩺 Root Cause
- **Culprit:** runtime-game/definition.ts playerView used filterMatchView, which returned state.G unfiltered
- **Why:** no Lorcana-specific redaction was applied to G

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 player and spectator G hold no looked-at, drawn or hand-source ids; owner and judge keep them
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 2 fail (+3 rework), after 50 runtime-game pass
- **Fails if:** judge view changes or the board projection (projectLorcanaBoardView) changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: playerView tests before: Expected to not contain "t000001" / "t000007"; rework tests before: "t000004" / "t000008" (3 fail); ink/app 45b61ac21 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: filterLorcanaGForViewer: strips engine bookkeeping, redacts hidden ids incl. composite keys, drops hidden-source trigger registrations, chooser keeps only its selectionContext cards; app does not read playerView (checked read-only); lane executor; verifier (sonnet) PARTIAL -> rework c087ef525 -> parent self-review (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app f87826669 (batch: 190,191,189): engine 1692 pass / 1 fail (baseline); cards 11630 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
