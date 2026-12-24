---
id: 262
title: Lorcana: Charles Muntz - Obsessive Explorer shows the looked-at card to every player
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 262: Lorcana: Charles Muntz - Obsessive Explorer shows the looked-at card to every player
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the plan 249 review, .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md. reveal-and-route-effect.ts opens a reveal to all; the card says to look at the top card. Read, not run.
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
