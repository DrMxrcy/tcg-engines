---
id: 191
title: Lorcana: characters played through a scry "play" destination skip enters-with-damage (printed, and from other cards such as Lady Tremaine - Scornful Snob HARSH CRITIQUE)
type: bug
version: 0.5.0
status: done
created: 2026-12-20
---

# 🐛 Plan 191: Lorcana: characters played through a scry "play" destination skip enters-with-damage (printed, and from other cards such as Lady Tremaine - Scornful Snob HARSH CRITIQUE)
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the BUG-189 lane: scry-effect.ts play case (~587-645) moves the card and sets exerted/drying but never calls getEntersWithDamageAmount / getObservingEntersWithDamage, unlike play-card.ts:2951, execute-shift-play.ts:43, play-card-effect.ts:789. Probe on fivem: Lady Tremaine - Scornful Snob in play, Let's Get Dangerous reveals Héctor Rivera - Street Musician (Singer): he entered with 0 damage. BUG-189 depends on this.
- **Expected:** A character played from a scry "play" destination enters with its printed and observed entry damage (e.g. HARSH CRITIQUE) and is banished if that is lethal (CR 1.8.1.4).
- **Repro steps:** Lady Tremaine - Scornful Snob in play; Let's Get Dangerous reveals and plays an opposing Singer (Héctor Rivera, 1 willpower).

## 🩺 Root Cause
- **Culprit:** scry-effect.ts play case never applied enters-with-damage; no lethal check after scry plays
- **Why:** the scry play path bypassed the helpers play-card.ts uses

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 Singer enters with 1 damage, Mulan with printed 2, lethal Héctor goes to discard
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 3 fail, after 45 pass (Tremaine + Let's Get Dangerous)
- **Fails if:** non-character scry plays or other scry destinations change

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 3 tests before: Expected 1 Received 0; Expected 2 Received 0; Expected "discard" Received "play"; ink/app de111f48d (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: getEntersWithDamageAmount + getObservingEntersWithDamage in the scry play case; sweepLethalDamageInPlay after scry play events; lane executor; verifier (sonnet) CONFIRMED (low: per-step sweep timing defensible, put-into-play paths filed as BUG-192 and closed as unreachable) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app f87826669 (batch: 190,191,189): engine 1692 pass / 1 fail (baseline); cards 11630 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
