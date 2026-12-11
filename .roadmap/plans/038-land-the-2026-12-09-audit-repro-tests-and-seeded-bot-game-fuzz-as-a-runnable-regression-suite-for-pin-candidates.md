---
id: 38
title: Land the 2026-12-09 audit repro tests and seeded bot-game fuzz as a runnable regression suite for pin candidates
type: chore
version: 0.1.1
status: done
created: 2026-12-09
---

# Plan 38: Land the 2026-12-09 audit repro tests and seeded bot-game fuzz as a runnable regression suite for pin candidates
> Type: chore · Target: v0.1.1

## 🎯 Target Scope & Boundaries
- **Core objective:** Make the audit evidence permanent: the 60+ repro tests (each asserts the correct rule and currently fails) and the seeded random bot-game fuzz harness become a suite any pin candidate runs. Failing repros are marked as known failures tied to their roadmap item, so a fix flips one to passing and a regression is visible.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `.roadmap/notes/audit-2026-12-09/repro/` (moves, triggers, resolver, cards, bot), `.roadmap/notes/audit-2026-12-09/harness/zz-audit-fuzz.test.ts`, `zz-audit-diag.test.ts`, `zz-audit-snapreplay.test.ts` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** each repro test runs on hp from a documented one-line command and reports pass/known-fail per roadmap item
  > accepted: 2026-12-11 hp: bash ~/ink-audit-suite/audit-suite/run.sh repro ~/ink-engine-audit -> per-item KNOWN-FAIL/FIXED table, 42 items, exit 0; self-test with a removed key -> REGRESSION exit 1
- **Passes when:** the fuzz run takes a seed range and reports concessions, action-limit hits, snapshot divergence and non-determinism; 1,200 games run on a pin candidate
  > accepted: 2026-12-11 hp: run.sh fuzz ~/ink-engine-audit 2000 1200 4 on pin candidate 7c66366eb: 1,200 games; report lists concessions (52), action-limit (6), snapshot-divergence (23), nondeterministic check every 20th seed (0); GATE PASS
- **Passes when:** the suite lives on the stack/app branch only, never in a clean upstream fix branch
  > accepted: 2026-12-11 suite only on branch ink/audit-suite (54f5bf4b5+), overlaid and removed by run.sh; no fix branch or pin contains it (ruling 2026-12-11)
- **Fails if:** anything in the app repo or its worktrees is edited

## 🚶 Step-by-Step Checklist
- [x] Step 1: Decide where the suite lives (stack branch test dir vs a separate package) and how known failures map to item ids -> target: see scope
  > evidence: ruling 2026-12-11: suite on branch ink/audit-suite as top-level audit-suite/, overlaid on any pin checkout by run.sh; known-failures.json maps failing tests to items (2026-12-11)
- [x] Step 2: Port the repro files and fuzz harness; record the baseline (which tests fail on 78dab91a0) -> target: see scope
  > evidence: hp run.sh repro on 78dab91a0: 240 tests, 144 pass, 93 known-fail (42 items), 0 regression, 3 ignored; same on candidate 7c66366eb; self-test with one key removed -> 1 REGRESSION, exit 1; fuzz baseline = 1,800 reduced games from the 2026-12-10 run (2026-12-11)
- [x] Step 3: Write the run command and the pin-candidate gate into the app handoff template -> target: see scope
  > evidence: run.sh documented in audit-suite/README.md and .roadmap/notes/pin-candidate-handoff-template.md; on hp via the documented path: repro on 7c66366eb 240 tests / 93 known-fail / 0 regression; fuzz 1,200 games (2000-3199) on 7c66366eb: 1200/1200 same game as 78dab91a0 baseline, GATE PASS (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Suite lives on its own branch ink/audit-suite, cut from the app stack 78dab91a, as one top-level audit-suite/ directory (repro/, harness/, known-failures.json, run.sh, report.ts, README.md). It is never inside a package or a fix branch. run.sh copies the files into the packages of whatever pin checkout it runs in, runs them, reports and removes the copies, so pin SHAs and the card/engine suites stay clean. Known failures: known-failures.json maps each failing test (domain/file > describe > test) to its roadmap item. The report says PASS, KNOWN-FAIL <item>, FIXED <item> (expected fail now passes) or REGRESSION (unexpected failure, exit 1).
