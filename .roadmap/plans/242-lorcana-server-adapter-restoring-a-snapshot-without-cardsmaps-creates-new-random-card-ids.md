---
id: 242
title: Lorcana server adapter: restoring a snapshot without cardsMaps creates new random card IDs
type: bug
version: 0.8.3
status: done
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
  > accepted: 2026-12-24 restoring a snapshot without cardsMaps is refused instead of inventing card IDs.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the lifecycle test fails on the old adapter and passes on b339323fa.
- **Fails if:** a normal snapshot no longer restores.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduction test seen failing on the old code: the lifecycle test fails on the old adapter and passes on b339323fa. (2026-12-24)
- [x] Step 2: Refuse the restore or seed the IDs.
  > evidence: Normal snapshots restore as before. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app b339323fa on fivem 2026-12-24: engine 1902 pass / 0 fail, cards 12051 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)
