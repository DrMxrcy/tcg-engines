---
id: 400
title: Bot match runner: paired games between two bots with a win rate, its error and an early stop
type: chore
version: 0.9.0
status: planned
created: 2026-12-30
---

# Plan 400: Bot match runner: paired games between two bots with a win rate, its error and an early stop
> Type: chore · Target: v0.9.0

## 🎯 Target Scope & Boundaries
- **Core objective:** one command that plays two bots against each other on the same decks and seeds, from both seats, and prints the win rate, its standard error and the time per game. Every other bot item in v0.9.0 is accepted or refused with it. Starts from the probe used for the [research note](../notes/2026-12-30-bot-improvement-research-and-handoff.md).
- **In scope:** seat swap per seed; bots given by strategy id or strategy object; the 14 tournament lists of December 2026 (one per ink pair, `.roadmap/notes/bot-research/decks.json`) as the main set, generated curve decks as the second; several processes; one JSON line per pair so a broken run can continue; an early stop once the result is clear; counts per game of moves by family.
- **Out of scope:** changing any bot; browser use; tuning weights automatically.

## 🏗️ Architectural Blueprint
- **Files to create:** harness beside `audit-suite/harness/fuzz.test.ts` on `ink/audit-suite` (it must not reach fix branches or upstream PRs)
- **Files to modify:** the audit-suite README
- **Schema/interface changes:** none; uses `createLorcanaMatchTemplate` and `fastRollout` with a custom policy
- **Downstream impact:** none for the app

## ✅ Acceptance
- **Passes when:** a bot against itself scores exactly 0.500 with standard error 0
- **Passes when:** it reproduces the ink-order result of the research note (0.66, within 3 standard errors) with the same variant and decks
- **Passes when:** the early stop is checked by simulation: at most 5% false winners when both bots are equal
- **Fails if:** a game without a winner is dropped silently, or only one seat is played

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Move the probe into the audit suite with the self-play check -> target: audit-suite/harness
- [ ] Step 2: Deck set, processes, resume and early stop -> target: audit-suite/harness
- [ ] Step 3: Reproduce the ink-order result and record the baseline table of all fair strategies -> target: this plan
