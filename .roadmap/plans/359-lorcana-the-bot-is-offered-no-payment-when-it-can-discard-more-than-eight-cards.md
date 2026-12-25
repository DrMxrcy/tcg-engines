---
id: 359
title: Lorcana: the bot is offered no payment when it can discard more than eight cards
type: bug
version: 0.8.7
status: planned
created: 2026-12-24
---

# 🐛 Plan 359: Lorcana: the bot is offered no payment when it can discard more than eight cards
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 23, measured: an ability that costs a chosen discard is offered 8 times with 8 cards in hand and never with 9 or more. automation/planner.ts pushSelectionGroup drops the whole group when it is over the limit instead of keeping the first ones.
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

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** The same limit applies to a reveal cost that does not ask for a shared name.
