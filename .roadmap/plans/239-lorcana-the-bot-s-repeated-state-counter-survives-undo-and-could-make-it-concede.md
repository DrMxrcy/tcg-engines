---
id: 239
title: Lorcana: the bot's repeated-state counter survives undo and could make it concede
type: bug
version: 0.8.3
status: planned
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a real endless bot loop is no longer stopped.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Clear the tracker on restore and after a successful move.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
