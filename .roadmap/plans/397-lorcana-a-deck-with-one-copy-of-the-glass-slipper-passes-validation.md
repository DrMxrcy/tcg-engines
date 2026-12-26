---
id: 397
title: Lorcana: a deck with one copy of The Glass Slipper passes validation
type: bug
version: 0.8.11
status: planned
created: 2026-12-25
---

# 🐛 Plan 397: Lorcana: a deck with one copy of The Glass Slipper passes validation
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Deck validation only knows a maximum of 2 for The Glass Slipper. RAV_Kyle ruled (https://discord.com/channels/1144046303437930636/1541090979040329910, August 2026) that a deck that plays it must have exactly 2 copies, in Core, Infinity, Limited and Coconut. One copy is only fine in Pack Rush. Found by reading validate-deck.ts (resolveMaxCopies has no minimum), not by a probe.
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
