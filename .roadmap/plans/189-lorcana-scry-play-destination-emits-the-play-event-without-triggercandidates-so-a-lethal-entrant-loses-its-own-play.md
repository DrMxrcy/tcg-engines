---
id: 189
title: Lorcana: scry "play" destination emits the play event without triggerCandidates, so a lethal entrant loses its own play trigger (same class as BUG-136)
type: bug
version: 0.5.0
status: planned
created: 2026-12-20
---

# 🐛 Plan 189: Lorcana: scry "play" destination emits the play event without triggerCandidates, so a lethal entrant loses its own play trigger (same class as BUG-136)
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the v0.4.0 review: composed-effect-resolver.ts ~2968 (scry play destination, free play) emits play without triggerCandidates. Reproduce with a real card that can enter with lethal damage this way first.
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
