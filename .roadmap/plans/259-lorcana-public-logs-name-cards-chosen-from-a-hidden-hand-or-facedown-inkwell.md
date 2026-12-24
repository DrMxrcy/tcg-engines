---
id: 259
title: Lorcana: public logs name cards chosen from a hidden hand or facedown inkwell
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 259: Lorcana: public logs name cards chosen from a hidden hand or facedown inkwell
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the plan 249 review, .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md. B1-B4, reproduced. move-log-factory.ts:1396 lists cards put on the bottom from a hand (Genie - Wonderful Trickster, King Candy - Sweet Abomination); resolve-effect.ts:353 names the two cards Hypnotic Deduction puts on top; buildResolveEffectMoveLog keeps the targets of a card inked facedown (Fishbone Quill); resolve-bag.ts:255 names the ink card Minnie Mouse - Urban Visionary returns when targets come in one move. The app masks these ids, so check its card-id-mask.ts before changing the message shape.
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
