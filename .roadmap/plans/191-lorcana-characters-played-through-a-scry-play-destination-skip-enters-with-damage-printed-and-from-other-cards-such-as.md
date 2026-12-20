---
id: 191
title: Lorcana: characters played through a scry "play" destination skip enters-with-damage (printed, and from other cards such as Lady Tremaine - Scornful Snob HARSH CRITIQUE)
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 191: Lorcana: characters played through a scry "play" destination skip enters-with-damage (printed, and from other cards such as Lady Tremaine - Scornful Snob HARSH CRITIQUE)
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the BUG-189 lane: scry-effect.ts play case (~587-645) moves the card and sets exerted/drying but never calls getEntersWithDamageAmount / getObservingEntersWithDamage, unlike play-card.ts:2951, execute-shift-play.ts:43, play-card-effect.ts:789. Probe on fivem: Lady Tremaine - Scornful Snob in play, Let's Get Dangerous reveals Héctor Rivera - Street Musician (Singer): he entered with 0 damage. BUG-189 depends on this.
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
