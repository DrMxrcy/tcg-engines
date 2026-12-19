---
id: 136
title: Lorcana: a lethal Shift through a play-card effect loses its own play trigger, and damaged/exerted play observers miss a lethal entrant
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
foundIn: 115
---

# 🐛 Plan 136: Lorcana: a lethal Shift through a play-card effect loses its own play trigger, and damaged/exerted play observers miss a lethal entrant
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** From the BUG-115 review: (1) play-card-effect.ts shift route emits the play event without triggerCandidates, so a lethal effect-shift (Metamorphosis-style) drops the shifted card's own "when you play this character" trigger; board observers still fire. (2) Play observers with a damaged/exerted filter read live meta at flush, after the lethal entrant is banished, so they never fire (pre-existing, normal play too).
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
