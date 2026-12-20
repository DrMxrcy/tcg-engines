---
id: 139
title: Lorcana: a classification gained from a static ability is ignored by other static abilities (Chief Bogo - Calling the Shots DEPUTIZE + Judy Hopps - Lead Detective)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 139: Lorcana: a classification gained from a static ability is ignored by other static abilities (Chief Bogo - Calling the Shots DEPUTIZE + Judy Hopps - Lead Detective)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by CHORE-75 card-test batch A on ink/app ea0f368fc; test .roadmap/notes/chore-75-findings-a/185-chief-bogo-calling-the-shots.deputize-judy.test.ts. With Bogo in play an ally projects classifications ["Detective","Storyborn"], but Judy's static gain-keyword (filter has-classification Detective, "During your turn, your Detective characters gain Alert and Resist +2") skips it: getKeywordValue(ally,"Resist") null, challenge damage stays 3 (expected 1). A printed Detective gets Resist 2 + Alert. Likely static-layer evaluation order (shared static-effect registry, high risk). Targeted effects (Flash - Records Specialist) do see the gained classification.
- **Expected:** A classification gained from a static ability (Chief Bogo DEPUTIZE) counts for other static abilities that filter on it (Judy Hopps: Detectives gain Alert and Resist +2).
- **Repro steps:** Test in .roadmap/notes/chore-75-findings-a/185-chief-bogo-calling-the-shots.deputize-judy.test.ts: ally projects Detective but gets no Resist.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/ static-effect registry evaluation order (layering of classification-granting statics before filters).
- **Why:** statics evaluated in one pass against printed classifications.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** FEAT-90 cache equivalence breaks; static fuzz differs outside classification cases. High risk: shared static layer.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
