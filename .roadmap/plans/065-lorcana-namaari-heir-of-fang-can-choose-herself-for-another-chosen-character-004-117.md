---
id: 65
title: Lorcana: Namaari - Heir of Fang can choose herself for "another chosen character" (004-117)
type: bug
version: 0.1.2
status: planned
created: 2026-12-09
---

# 🐛 Plan 65: Lorcana: Namaari - Heir of Fang can choose herself for "another chosen character" (004-117)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:**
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
- [ ] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
- **Core objective:** The target uses excludeChallenger, a key the engine never reads. Use the supported exclude-self filter. Also check the other unread keys found: Beast - Selfless Protector redirectTo, Fantastical and Magical counter.thisTurn.
- **Also covers:** Shere Khan - Fearsome Tiger (010/088) ON THE HUNT "put 1 damage counter on another chosen character" lets Shere Khan choose himself (target has no exclude-self; repro `.roadmap/notes/audit-2026-12-09/repro/extra/x10-card-lint.test.ts` X10-1). A 2026-12-10 lint of "another chosen" text found no other model without an exclusion (Twin Fire uses requireDifferentTargets; Mickey Mouse - Bob Cratchit is already banished when it chooses).
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** card 004/117 (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/cards/k11k14.test.ts (K14)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** Namaari is not among the candidates
- **Passes when:** unread-key check of Beast and Fantastical and Magical recorded
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-namaari-heir-another-chosen` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-namaari-heir-another-chosen`; move the repro into the card's or engine's own test file -> target: engine/card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
