---
id: 189
title: Lorcana: scry "play" destination emits the play event without triggerCandidates, so a lethal entrant loses its own play trigger (same class as BUG-136)
type: bug
version: 0.5.0
status: done
created: 2026-12-20
---

# 🐛 Plan 189: Lorcana: scry "play" destination emits the play event without triggerCandidates, so a lethal entrant loses its own play trigger (same class as BUG-136)
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the v0.4.0 review: composed-effect-resolver.ts ~2968 (scry play destination, free play) emits play without triggerCandidates. Reproduce with a real card that can enter with lethal damage this way first.
- **Expected:** A character played from a scry play destination that is banished by lethal entry damage still gets its own play trigger (CR 1.8, 6.2.3; as BUG-136/180).
- **Repro steps:** BUG-191 setup: Héctor Rivera played by Let's Get Dangerous into HARSH CRITIQUE.

## 🩺 Root Cause
- **Culprit:** composed-effect-resolver.ts scry play event emitted without triggerCandidates
- **Why:** the sweep banished the card before the trigger flush read the live board

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 Héctor banished and Strike a Chord resolves
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail, after 17 pass
- **Fails if:** non-lethal scry plays fire triggers twice

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Héctor test before: Expected 2 Received 1 (Strike a Chord missing); ink/app f87826669 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: snapshotBoardTriggerCandidates on the scry play event; depends on BUG-191; lane executor; verifier (sonnet) CONFIRMED (dedup by trigger key, no double fire) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app f87826669 (batch: 190,191,189): engine 1692 pass / 1 fail (baseline); cards 11630 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
