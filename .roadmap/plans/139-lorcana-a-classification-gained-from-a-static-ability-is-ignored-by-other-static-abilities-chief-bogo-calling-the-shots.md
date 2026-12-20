---
id: 139
title: Lorcana: a classification gained from a static ability is ignored by other static abilities (Chief Bogo - Calling the Shots DEPUTIZE + Judy Hopps - Lead Detective)
type: bug
version: 0.4.0
status: done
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
  > accepted: 2026-12-20 Bogo+Judy ally has Alert and Resist 2 (1 damage); Thunderquack+exerted Diablo blocks the challenge; planner proposes none
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 tests fail on 05a599c4b engine, pass after (verifier rerun)
- **Fails if:** FEAT-90 cache equivalence breaks; static fuzz differs outside classification cases. High risk: shared static layer.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Bogo/Judy test before: Expected true Received false (6 pass 1 fail); Thunderquack/Diablo before 11 pass 1 fail; planner validation-reject before; ink/app e349da910 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: Pass 1.9 classification grants before the keyword pass; 2b restriction getters; challenge-rules and planner use withGrantedClassifications (new additive export); lane executor; verifier (sonnet) PARTIAL -> fixed -> second pass PARTIAL (low only: BUG-177 filed); reverting the engine fails all new tests; LORCANA_STATIC_REGISTRY_VERIFY=1 suites clean; strategy fuzz 16 games identical before/after (md5 5659661e) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app f4939124f (batch: 139,167,171): engine 1678 pass / 1 fail (baseline); cards 11581 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
