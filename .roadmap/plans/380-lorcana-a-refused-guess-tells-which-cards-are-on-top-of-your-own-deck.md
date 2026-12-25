---
id: 380
title: Lorcana: a refused guess tells which cards are on top of your own deck
type: bug
version: 0.8.10
status: planned
created: 2026-12-25
---

# 🐛 Plan 380: Lorcana: a refused guess tells which cards are on top of your own deck
> Type: bug · Target: v0.8.10

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.9: with Develop Your Brain a destinations answer sent while playing the card is accepted for the top two cards and refused for others, so a player with sentByPlayer or a connection can test ids for free. Same on 2c87370d2.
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
