---
id: 364
title: Lorcana: reading compact states keeps memory for every match
type: bug
version: 0.8.7
status: done
created: 2026-12-24
---

# 🐛 Plan 364: Lorcana: reading compact states keeps memory for every match
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 23, measured: 2,000 matches leave 17 MB in normalizationBaselineCache (core/runtime/network-state.ts), about 9 KB per match, and nothing removes them. No caller exists today, see the plan on lost reveals.
- **Expected:** The memory of the defaults does not grow with the number of matches.
- **Repro steps:** Read a compact view of several matches: one entry of about 9 KB each, never removed.

## 🩺 Root Cause
- **Culprit:** core/runtime/network-state.ts, normalizationBaselineCache.
- **Why:** The cache was keyed by match and viewer and never cleared. Now only the last match and viewer of a config is kept.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 network-state.test.ts: an earlier match is built again, one match only once
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 fails on 564125575, passes on the fix
- **Fails if:** the defaults are built again for each message of one match

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: fails on 564125575, passes on the fix (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: network-state.test.ts: an earlier match is built again, one match only once (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem, e24512b44: engine 2084 pass, cards 12308, server-adapter 60, interaction 61, types 78, simulator 1623 (one process per file), 0 fail; types 0 errors on every commit; fuzz 180 games all with a winner, 0 issues, 0 refused moves; independent review by a verifier (sonnet), plus self-review (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Release review: a process that reads one match for two viewers in turn builds the defaults again each time. Accepted: nothing calls this today, and a client reads one view.
