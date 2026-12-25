---
id: 363
title: Lorcana: a state sent in compact form loses the cards revealed at that time
type: bug
version: 0.8.7
status: done
created: 2026-12-24
---

# 🐛 Plan 363: Lorcana: a state sent in compact form loses the cards revealed at that time
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 23, reproduced: compactCoreNetworkView keeps one active reveal and normalizeNetworkView returns none (core/runtime/network-state.ts). Both are exported, but nothing in the engine, the simulator or the app calls normalizeNetworkView, so no game is affected today.
- **Expected:** A compact view that is read back has the reveals of the view.
- **Repro steps:** compactCoreNetworkView of a view with an active reveal, then normalizeNetworkView: no reveals.

## 🩺 Root Cause
- **Culprit:** core/runtime/network-state.ts, normalizeNetworkView.
- **Why:** The zones were rebuilt from the defaults, public and private parts only. No caller today.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 network-state.test.ts: active reveals equal after a round trip
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 fails on 564125575, passes on the fix
- **Fails if:** a view without reveals shows earlier ones

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: fails on 564125575, passes on the fix (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: network-state.test.ts: active reveals equal after a round trip (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem, e24512b44: engine 2084 pass, cards 12308, server-adapter 60, interaction 61, types 78, simulator 1623 (one process per file), 0 fail; types 0 errors on every commit; fuzz 180 games all with a winner, 0 issues, 0 refused moves; independent review by a verifier (sonnet), plus self-review (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Release review: the reveals came back with sequence number 0, which could give a used reveal id again. Fixed in 6361704c6; the round trip test now covers it and fails before it.
