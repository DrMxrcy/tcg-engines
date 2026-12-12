---
id: 85
title: Lorcana: Ursula's Lair - Eye of the Storm returns characters banished here by any means, not only in a challenge
type: bug
version: 0.1.2
status: planned
created: 2026-12-11
---

# 🐛 Plan 85: Lorcana: Ursula's Lair - Eye of the Storm returns characters banished here by any means, not only in a challenge
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** SLIPPERY HALLS trigger is {event:"banish", on:"CHARACTERS_HERE"} with no challenge condition (Scar uses banish-in-challenge). Printed: "Whenever a character is banished in a challenge while here, you may return them to your hand." Probe: chore-37-probes/slice-4/p2.test.ts (not triggered when banished by an effect): resident banished by an action returned to hand.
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
