---
id: 136
title: Lorcana: a lethal Shift through a play-card effect loses its own play trigger, and damaged/exerted play observers miss a lethal entrant
type: bug
version: 0.4.0
status: done
created: 2026-12-19
foundIn: 115
---

# 🐛 Plan 136: Lorcana: a lethal Shift through a play-card effect loses its own play trigger, and damaged/exerted play observers miss a lethal entrant
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** From the BUG-115 review: (1) play-card-effect.ts shift route emits the play event without triggerCandidates, so a lethal effect-shift (Metamorphosis-style) drops the shifted card's own "when you play this character" trigger; board observers still fire. (2) Play observers with a damaged/exerted filter read live meta at flush, after the lethal entrant is banished, so they never fire (pre-existing, normal play too).
- **Expected:** A Shift play made through a play-card effect that is lethal records its play event before the game state check, so its own "when you play" trigger still fires (CR 4.3.3, 6.7.9), like the playCard move after BUG-115.
- **Repro steps:** Play a character by Shift through a play-card effect onto a base with lethal damage; its own play trigger is lost.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/resolution/action-effects/play-card-effect.ts effect-shift route.
- **Why:** BUG-115 fixed only the playCard move path.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 lethal Shift via Metamorphosis fires the own play trigger
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail, after 12 pass; enters-play-state + play-card-either 10 pass
- **Fails if:** BUG-115 tests or non-lethal shifts change.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lethal Shift test before: Expected 1 Received 0 (9 pass 1 fail); ink/app e4a3b593d (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: triggerCandidates snapshot on the effect shift route (+4 lines), same as the standard route and the playCard move; lane executor; verifier (sonnet) PARTIAL: symptom 2 split to BUG-180; low: effect-shift still omits the base card's own triggers (pre-existing, no card found) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app d8d5795a7 (batch: 136,172,141,173,179): engine 1679 pass / 1 fail (baseline; LORCANA_STATIC_REGISTRY_VERIFY=1 also 1679/1); cards 11615 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
