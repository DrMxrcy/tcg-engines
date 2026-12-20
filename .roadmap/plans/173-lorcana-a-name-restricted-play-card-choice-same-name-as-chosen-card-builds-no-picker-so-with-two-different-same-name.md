---
id: 173
title: Lorcana: a name-restricted play-card choice (same name as chosen card) builds no picker, so with two different same-name cards one is picked automatically
type: bug
version: 0.4.0
status: done
created: 2026-12-20
---

# 🐛 Plan 173: Lorcana: a name-restricted play-card choice (same name as chosen card) builds no picker, so with two different same-name cards one is picked automatically
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in BUG-141 lane: selection-context.ts buildPlayCardSelectionContext returns undefined for sameNameAsChosenCard filters.
- **Expected:** Hades - Double Dealer with two different same-name characters in hand lets the player choose which to play.
- **Repro steps:** Banish a Mickey Mouse with Hades; hand holds Mickey Mouse - True Friend and Mickey Mouse - Steamboat Pilot.

## 🩺 Root Cause
- **Culprit:** selection-context.ts buildPlayCardSelectionContext returned undefined for name-restricted filters
- **Why:** the play-card path auto-picked the first match

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 picker lists both Mickeys; the chosen one is played, the other stays
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail, after 5 pass
- **Fails if:** one candidate, copies of one full name, or deck/under-self sources start prompting

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: picker test before: Expected "hand" Received "play" (4 pass 1 fail); ink/app 3733a92e8 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: hasSeveralSameNameAsChosenCardCandidates: picker only when eligible cards differ in full name, hand/discard/inkwell sources; eligibility also checks same-name; lane executor; verifier (sonnet) CONFIRMED (minor: Vine Pod two-name path untested); filter.name follow-up BUG-181 closed as not-a-bug (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app d8d5795a7 (batch: 136,172,141,173,179): engine 1679 pass / 1 fail (baseline; LORCANA_STATIC_REGISTRY_VERIFY=1 also 1679/1); cards 11615 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
