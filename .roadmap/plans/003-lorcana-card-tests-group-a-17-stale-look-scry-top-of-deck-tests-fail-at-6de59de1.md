---
id: 3
title: Lorcana card tests, group A: 17 stale look/scry/top-of-deck tests fail at 6de59de1
type: bug
version: 0.1.0
status: done
created: 2026-12-03
---

# 🐛 Plan 3: Lorcana card tests, group A: 17 stale look/scry/top-of-deck tests fail at 6de59de1
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** 17 card tests fail at 6de59de1 (app RULES.md #750 exception, group A): `001/actions/164` and `009/actions/165` One Jump Ahead; `009/items/168` Heart of Te Fiti; `009/items/167` Aurelian Gyrosensor (2); `009/characters/143` Cruella De Vil - Style Icon; `001/items/034` and `009/items/033` Ursula's Shell Necklace (4); `001/actions/025` and `009/actions/031` Be Our Guest (2); `009/actions/163` Develop Your Brain; `010/actions/163` Might Solve a Mystery (4).
- **Expected:** the tests agree with the engine: "put the top card of your deck into your inkwell" takes the real top card, and a look answer may only name cards the look revealed.
- **Repro steps:** run the Lorcana card suite under bun on 6de59de1; the 17 files above fail. Checked at both e3200bad and 6de59de1.

## 🩺 Root Cause
- **Culprit:** stale tests, not the engine. Engine side: `runtime-moves/resolution/action-effects/put-into-inkwell-effect.ts:248-254` (`.slice(-1)`, the old pin took the wrong end) and `scry-effect.ts:339` "Selected scry cards must come from the looked-at cards." (the old pin accepted it and did nothing).
- **Why:** the engine now follows the zone layout (index 0 = bottom). Tests written against the old, wrong end still name the bottom cards. Source: app note `.roadmap/notes/tcg-engines-upstream-findings.md`, "#750 pin move". Not re-verified in this clone; step 1 re-measures.

## ✅ Acceptance
- **Passes when:** the 17 tests are rewritten to name the top of the deck / the revealed cards and pass
  > accepted: 2026-12-03 ceef59765: all 17 rewritten to the real top card / looked-at cards; 21 pass 0 fail
- **Passes when:** no test is deleted or skipped, and the engine files above are untouched
  > accepted: 2026-12-03 diff is test files only (11 *.test.ts), no .skip/.todo, no test removed; engine untouched
- **Fails if:** any other Lorcana card test or engine test changes result
- **Note:** test-only change; upstream owns these tests, so the branch goes upstream only with owner OK.
  > accepted: 2026-12-03 branch local only, not pushed or posted

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [x] Step 1: Re-run the Lorcana card suite under bun at upstream main and list the failing files -> target: submodules/lorcana/packages/lorcana/lorcana-cards
  > evidence: hp bun 6de59de1c: the 17 group-A tests fail (agent run: 18 files 24 pass / 25 fail for groups A+B+D); baseline list .runs/bs-cards. (2026-12-03)
- [x] Step 2: Update the 17 tests to the top-of-deck and revealed-card behaviour -> target: the 17 card test files named above
  > evidence: fix/lorcana-stale-top-of-deck-tests ceef59765 (executor agent, parent-reviewed diff): fixtures reordered bottom-first; Might Solve a Mystery limit tests now assert the over-limit rejection then the legal selection with the original outcomes. 11 files: 21 pass 0 fail; types 0; lint/fmt clean. (2026-12-03)
- [x] Step 3: Verify: card suite fail count drops by 17, engine suite unchanged
  > evidence: hp bun, branches 3+4+6 applied together on 6de59de1c: cards 10562 pass / 11 fail (baseline 36; 24 unique names gone = 25 tests, One Jump Ahead named twice), 0 new; engine 1371 / 2 unchanged (2026-12-03)
