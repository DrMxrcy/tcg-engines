---
id: 260
title: Lorcana: facedown cards under a character can be identified by every viewer (Boost)
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 260: Lorcana: facedown cards under a character can be identified by every viewer (Boost)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the plan 249 review, .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md. B5, reproduced. limbo is a public faceup zone in runtime-zone-config.ts:102, so filterMatchView keeps the ids of cards with underFacedown, and cardsMaps names them. CR 8.4.2: nobody may look at them. The app scrubs them.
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
