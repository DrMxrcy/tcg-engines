---
id: 130
title: Lorcana: verify the most-played current-format cards with unverified abilities, top 25 then next 25, in play-rate order
type: chore
version: 0.4.0
status: done
created: 2026-12-19
follow_ups: 184
---

# Plan 130: Lorcana: verify the most-played current-format cards with unverified abilities, top 25 then next 25, in play-rate order
> Type: chore · Target: v0.4.0

## 🎯 Target Scope & Boundaries
- **Core objective:** verify, through the engine, the abilities of the most-played current-format cards that the app's coverage manifest marks unverified or unmodelled, in play-rate order: the top 25 first, then the next 25. Each card gets a verdict: **verified** (a card test exercises every ability and passes), **inconclusive** (the rules question is unsettled; recorded as a question) or **no model** (the engine does not implement it; a bug is filed). App handoff 2 ask 3. #37's audit is done, but it did not order the work by play rate. Top 25 received 2026-12-19: `.roadmap/notes/2026-12-19-play-rate-top-25.md`. The app found most gaps are boards its checks do not build (734), not engine bugs; each card test here builds the board, target and trigger, so the report gives the test path for the app to reuse as a fixture. Verdicts are per ability (cards 17, 21 and 25 have two each).
- **Out of scope:** ranking cards ourselves (the app sends the ranked list); cards outside the list; app-side manifest changes.

## 🏗️ Architectural Blueprint
- **Files to create:** `.roadmap/notes/<date>-play-rate-coverage-report.json` (card id, name, rank, verdict, test path, filed bug id) plus a short Markdown summary next to it; new card tests in `lorcana-cards` next to each card file.
- **Files to modify:** card files only where a fix is filed and built under its own bug item.
- **Downstream impact:** the app updates its coverage manifest from the JSON report.

## ✅ Acceptance
- **Passes when:** every report row carries the manifest's card id and ability name, the verdict (verified / inconclusive / no model), the test path, and any bug or ruling id.
- **Passes when:** every ability of every card in the top 50 of the app's list has a verdict in the JSON report, with a test path for verified and a bug id or question for the others.
- **Passes when:** every fix is its own `roadmap.py bug --found-in 130` item and ships with a card test that fails before and passes after.
- **Passes when:** the card and engine suites show no new failure against the baseline.
- **Fails if:** a verdict is given without a test or a cited rule.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Receive the app's ranked list of the most-played current-format cards with unverified abilities -> target: .roadmap/notes/
  > evidence: Top 25 received in app handoff 2 follow-up; saved to .roadmap/notes/2026-12-19-play-rate-top-25.md (2026-12-19)
- ↪ Moved to follow-up #184 (v0.7.0): Step 2: Verify the top 25: a card test per card, a verdict per card, bugs filed -> target: lorcana-cards tests, report JSON
- ↪ Moved to follow-up #184 (v0.7.0): Step 3: Verify the next 25 the same way -> target: lorcana-cards tests, report JSON
- ↪ Moved to follow-up #184 (v0.7.0): Step 4: Hand the report and any fix SHAs to the app -> target: .roadmap/notes/

## 📚 Sources
- App handoff 2 (2026-12-19): /Users/jp/Desktop/Dev/handoff-2026-12-12-v115/ai-audit-2026-12-19/engine-handoff-2.md, ask 3.
