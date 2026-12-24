---
id: 239
title: Lorcana: the bot's repeated-state counter survives undo and could make it concede
type: bug
version: 0.8.3
status: done
created: 2026-12-23
---

# 🐛 Plan 239: Lorcana: the bot's repeated-state counter survives undo and could make it concede
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** Blocked counts carry over an undo because the state ID is ignored. Plausible, not reproduced.
- **Expected:** An undo or a successful move resets the counter.
- **Repro steps:** First find a decision the bot cannot answer, then undo and redo it. Close this item if none exists.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/lorcana-server.ts:127, :696
- **Why:** The tracker is cleared only when a state is loaded.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 a blocked count no longer survives a successful move or an undo.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the automated-actions.test.ts case fails on the old engine and passes on deb799d10.
- **Fails if:** a real endless bot loop is no longer stopped.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduction test seen failing on the old code: the automated-actions.test.ts case fails on the old engine and passes on deb799d10. (2026-12-24)
- [x] Step 2: Clear the tracker on restore and after a successful move.
  > evidence: The tracker is cleared after a successful move or undo; the endless-loop tests still pass. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app b339323fa on fivem 2026-12-24: engine 1902 pass / 0 fail, cards 12051 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** v0.8.3 release review: the count was cleared only for direct server calls, not for a connected player's move or undo. It now restarts on every recorded move and undo. Fixed in ink/app 781820abf, test in d7105382a, which fails on 890e74980 (the first test, in 781820abf, did not prove it and was replaced).
