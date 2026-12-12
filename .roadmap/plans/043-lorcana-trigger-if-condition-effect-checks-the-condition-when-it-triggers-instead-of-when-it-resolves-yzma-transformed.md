---
id: 43
title: Lorcana: "[trigger], if [condition], [effect]" checks the condition when it triggers instead of when it resolves (Yzma - Transformed Kitten and ~120 abilities)
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 43: Lorcana: "[trigger], if [condition], [effect]" checks the condition when it triggers instead of when it resolves (Yzma - Transformed Kitten and ~120 abilities)
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** Triggered abilities written "[trigger], if [condition], [effect]" check the condition when they trigger (Yzma - Transformed Kitten), so a condition that becomes true before resolution never queues.
- **Expected:** CR 6.2.4: the secondary condition is checked only when the effect resolves; if false the ability resolves with no effect.
- **Repro steps:** Audit `repro/triggers/t5.test.ts`; `059-yzma-transformed-kitten.test.ts` (false then true, true then false).

## 🩺 Root Cause
- **Culprit:** `triggered-abilities/index.ts` triggerMatchesEvent (~1721-1738); Yzma data on trigger.condition.
- **Why:** Every board-state condition type was evaluated at trigger time; only played-card-name was deferred.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-43 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-43: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (44ca321ae)
- **Fails if:** a trigger-defining filter (during/while/named) starts queuing when it should not, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Yzma tests on 6de59de1: 2 fail (bag Expected 2 Received 1; Expected discard Received hand) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-secondary-if-condition-at-resolution f5b12ad83: 58 affected abilities 329 pass 0 fail; engine triggered/resolution 260 pass 0 fail; tsc 0/0; verifier PARTIAL (fix correct; residual mixed-type scope -> ruling + follow-up item) (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10539 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** CR 6.2.4: a secondary condition is checked only on resolution. triggerMatchesEvent evaluates ability.condition at trigger time, so a condition false then and true at resolution never enqueues. The data mixes trigger-defining filters (must stay at trigger time, e.g. Elsa - Ice Surfer "named Anna") with true "if" clauses: needs a census and a model split.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `triggered-abilities/index.ts:1559-1581, 1730-1747`, `runtime-moves/resolution/resolve-bag.ts:1281-1310` (high-risk: every triggered ability) (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/triggers/t5.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** census of the ~120 abilities tagged trigger-filter vs secondary-if from printed text, recorded as a ruling
- **Passes when:** Yzma's ability enqueues and resolves when the hand comparison becomes true before it resolves
- **Passes when:** trigger-defining filters keep their current behavior (existing tests green)
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-secondary-if-condition-at-resolution` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: t5 KNOWN-FAIL BUG-43 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11 + census .roadmap/notes/2026-12-11-bug-43-secondary-if-census.md: 203 conditioned triggered abilities, 58 fixed, trigger filters unchanged, mixed-type "if" known-open (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-secondary-if-condition-at-resolution`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-secondary-if-condition-at-resolution f5b12ad83: 58 affected abilities 329 pass 0 fail; engine triggered/resolution 260 pass 0 fail; tsc 0/0; verifier PARTIAL (fix correct; residual mixed-type scope -> ruling + follow-up item) (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10539 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 44ca321ae (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: triggerMatchesEvent checked every board-state ability.condition at trigger time; CR 6.2.4 checks a secondary "if" at resolution (resolve-bag.ts already re-checks). Fix: condition types used only as secondary "if" are deferred to resolution (58 abilities, census .roadmap/notes/2026-12-11-bug-43-secondary-if-census.md); Yzma data moved to ability.condition. Known-open: printed "if" abilities on mixed types (target-query, at-location, is-exerted, turn-metric, used-shift, trigger.condition) still check at trigger time, listed in the census; follow-up item to move them into effect conditionals per card. Behaviour change listed: a false secondary "if" now enters the bag (auto-drains when alone).
