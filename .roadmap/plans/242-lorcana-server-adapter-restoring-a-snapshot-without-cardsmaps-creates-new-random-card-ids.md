---
id: 242
title: Lorcana server adapter: restoring a snapshot without cardsMaps creates new random card IDs
type: bug
version: 0.8.3
status: planned
created: 2026-12-23
---

# 🐛 Plan 242: Lorcana server adapter: restoring a snapshot without cardsMaps creates new random card IDs
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** The new IDs cannot match the saved state. Plausible: no snapshot without cardsMaps was found.
- **Expected:** The restore fails clearly, or the IDs are deterministic.
- **Repro steps:** Restore a snapshot with cardsMaps removed.

## 🩺 Root Cause
- **Culprit:** lorcana-server-adapter/src/lorcana-engine-lifecycle.ts:253 and lorcana-cards/src/utils/fromDeckToCardInstances.ts:26
- **Why:** IDs come from Math.random. The app does not import the adapter.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a normal snapshot no longer restores.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Refuse the restore or seed the IDs.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
