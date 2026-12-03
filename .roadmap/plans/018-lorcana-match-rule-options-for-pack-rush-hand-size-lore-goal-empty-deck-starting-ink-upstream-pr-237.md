---
id: 18
title: Lorcana: match rule options for Pack Rush: hand size, lore goal, empty deck, starting ink (upstream PR #237)
type: feature
version: 0.1.0
status: done
created: 2026-12-03
---

# Plan 18: Lorcana: match rule options for Pack Rush: hand size, lore goal, empty deck, starting ink (upstream PR #237)
> Type: feature · Target: v0.1.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Match rule options the app needs for Pack Rush (#565 there): opening hand size, lore to win, reshuffling the discard on an empty deck, a starting inkwell. Each off by default, so a match created without them is today's match. Fork commit 1cb776887, upstream PR TheCardGoat/tcg-engines#237 (OPEN, stacked on #236).
- **Out of scope:** Any card script change; the app side of Pack Rush.

## 🏗️ Architectural Blueprint
- **Files:** 23 files, all under `lorcana-engine/src`; `match-rules.test.ts` adds 19 passing engine tests (engine suite 1371 to 1390 pass, 272 to 273 files).
- **Downstream impact:** card suite identical to the c0fe333c baseline.

## ✅ Acceptance
- **Passes when:** a match created without the options plays as before (card suite same 31 named failures)
  > accepted: 2026-12-03 per app RULES.md recorded exception (#565): fork commit 1cb776887, 23 files under lorcana-engine/src; engine suite files 272 to 273, tests 1425 to 1444, pass 1371 to 1390; card suite identical; not re-run in this setup
- **Passes when:** each option changes only its own rule (match-rules.test.ts, 19 tests)
  > accepted: 2026-12-03 per app RULES.md recorded exception (#565): fork commit 1cb776887, 23 files under lorcana-engine/src; engine suite files 272 to 273, tests 1425 to 1444, pass 1371 to 1390; card suite identical; not re-run in this setup

## 🚶 Step-by-Step Checklist
- [x] Step 1: Add the four options with defaults off -> target: lorcana-engine/src (23 files)
  > evidence: per app RULES.md recorded exception (#565): fork commit 1cb776887, 23 files under lorcana-engine/src; engine suite files 272 to 273, tests 1425 to 1444, pass 1371 to 1390; card suite identical; not re-run in this setup (2026-12-03)
- [x] Step 2: Add match-rules.test.ts -> target: lorcana-engine/src
  > evidence: per app RULES.md recorded exception (#565): fork commit 1cb776887, 23 files under lorcana-engine/src; engine suite files 272 to 273, tests 1425 to 1444, pass 1371 to 1390; card suite identical; not re-run in this setup (2026-12-03)
- [x] Step 3: Run card and engine suites, same named failures only -> target: suites
  > evidence: per app RULES.md recorded exception (#565): fork commit 1cb776887, 23 files under lorcana-engine/src; engine suite files 272 to 273, tests 1425 to 1444, pass 1371 to 1390; card suite identical; not re-run in this setup (2026-12-03)

## Status upstream
- Not yet upstream: upstream has not merged PR #237; item 15 tracks it.

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.
