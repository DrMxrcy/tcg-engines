---
id: 362
title: Lorcana: the bot never considers banishing the card itself in a "do this or banish" choice
type: bug
version: 0.8.7
status: planned
created: 2026-12-24
---

# 🐛 Plan 362: Lorcana: the bot never considers banishing the card itself in a "do this or banish" choice
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 23, reproduced: with Megara - Captivating Cynic and two cards in hand the bot is offered only the discard mode. isProjectedOrOptionLegal in automation/planner.ts knows only the target "SELF", not the self selector (Megara) or "THIS_ITEM" (Containment Unit, read in the code).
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
